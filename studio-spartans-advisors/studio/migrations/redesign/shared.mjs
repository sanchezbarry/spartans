/**
 * Shared helpers for the redesign migration scripts in this folder.
 *
 * These scripts are run with `npx sanity exec` (see each script's header), not with
 * `sanity migrations run`. This folder has no index file, so `sanity migrations list`
 * ignores it.
 */
import console from 'node:console'
import {existsSync, readFileSync} from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import {fileURLToPath} from 'node:url'

export const API_VERSION = '2025-05-14'

/** Parses `--apply`, `--json` and `--kit=<path>` (or `--kit <path>`). */
export function parseArgs(argv = process.argv.slice(2)) {
  const args = {apply: false, json: false, kit: process.env.SPARTANS_KIT_SOURCE || ''}
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (arg === '--apply') args.apply = true
    else if (arg === '--json') args.json = true
    else if (arg === '--kit') args.kit = argv[++i] || ''
    else if (arg.startsWith('--kit=')) args.kit = arg.slice('--kit='.length)
    else if (arg === '--dry-run') args.apply = false
    else throw new Error(`Unknown argument: ${arg}`)
  }
  return args
}

/** Repo and kit locations, derived from this file's location. */
export function resolvePaths(kitArg) {
  const here = path.dirname(fileURLToPath(import.meta.url))
  const studioDir = path.resolve(here, '../..')
  const repoRoot = path.resolve(studioDir, '../..')
  const kitDir = path.resolve(kitArg || path.join(repoRoot, '..', 'SPARTANS-Designer-Kit', 'Source'))
  for (const file of ['data.js', 'app.js']) {
    if (!existsSync(path.join(kitDir, file))) {
      throw new Error(
        `Cannot find the designer kit's ${file} in ${kitDir}. Pass --kit=<path to SPARTANS-Designer-Kit/Source>.`,
      )
    }
  }
  return {studioDir, repoRoot, kitDir}
}

/** The kit's `content` object from Source/data.js (it is JSON after `const content=`). */
export function loadKitContent(kitDir) {
  const source = readFileSync(path.join(kitDir, 'data.js'), 'utf8').trim()
  const prefix = 'const content='
  if (!source.startsWith(prefix) || !source.endsWith(';')) {
    throw new Error('Source/data.js no longer has the shape `const content={...};`')
  }
  return JSON.parse(source.slice(prefix.length, -1))
}

/** Parses a JS array literal made only of single-quoted strings, e.g. ['a','b']. */
function parseQuotedList(listSource, label) {
  const items = []
  const rest = listSource
    .replace(/'((?:[^'\\]|\\.)*)'/g, (_, body) => {
      items.push(body.replace(/\\(.)/g, '$1'))
      return ''
    })
    .replace(/[\s,]/g, '')
  if (rest) throw new Error(`Unexpected content in ${label}: ${rest.slice(0, 40)}`)
  return items
}

function mustMatch(source, regex, label) {
  const match = source.match(regex)
  if (!match) throw new Error(`Could not find ${label} in Source/app.js. Has the kit changed?`)
  return match
}

function mustInclude(source, snippet, label) {
  if (!source.includes(snippet)) {
    throw new Error(`Source/app.js no longer contains ${label}:\n  ${snippet}`)
  }
}

/**
 * Reads the team-page values that app.js computes rather than stores in data.js.
 * Each one is checked against the exact expression that uses it, so a change in the kit
 * stops the script instead of silently producing different values.
 */
export function loadKitTeamRules(kitDir) {
  const app = readFileSync(path.join(kitDir, 'app.js'), 'utf8')

  // app.js:11-12, roster order: the first six in a fixed order, then the rest in data.js order.
  const firstSix = parseQuotedList(
    mustMatch(app, /const firstSix=\[([^\]]*)\];/, 'firstSix')[1],
    'firstSix',
  )
  mustInclude(
    app,
    'const team=[...firstSix.map(slug=>content.team.find(a=>a.slug===slug)).filter(Boolean),...content.team.filter(a=>!firstSix.includes(a.slug))];',
    'the roster (team) expression',
  )

  // app.js:93, --hue is indexed by roster position i.
  mustInclude(
    app,
    'function people(slug){let i=Math.max(0,team.findIndex(a=>a.slug===slug)),a=team[i];',
    'the people() roster index',
  )
  const hues = JSON.parse(
    `[${mustMatch(app, /style="--hue:\$\{\[([\d,\s]+)\]\[i\]\}"/, 'the --hue list')[1]}]`,
  )

  // app.js:145 + 152, the question is indexed by the advisor's position in data.js.
  const questions = parseQuotedList(
    mustMatch(app, /const questions=\[([^\]]*)\];/, 'questions')[1],
    'questions',
  )
  mustInclude(app, 'questions[content.team.indexOf(a)]', 'the question lookup')

  // app.js:144, firstName(): a few fixed short names, else the first word of the name.
  const firstNameSource = mustMatch(
    app,
    /const firstName=a=>\(\{([^}]*)\}\[a\.slug\]\|\|a\.name\.split\(' '\)\[0\]\);/,
    'firstName()',
  )[1]
  const shortNames = {}
  const leftover = firstNameSource
    .replace(/(\w+):'([^']*)'/g, (_, key, value) => {
      shortNames[key] = value
      return ''
    })
    .replace(/[\s,]/g, '')
  if (leftover) throw new Error(`Unexpected content in firstName(): ${leftover}`)

  return {firstSix, hues, questions, shortNames}
}

/** Width and height from a JPEG, PNG or WebP header (for the dry-run report only). */
export function imageSize(buffer) {
  try {
    if (buffer.readUInt32BE(0) === 0x89504e47) {
      return {width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20)}
    }
    if (buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP') {
      const chunk = buffer.toString('ascii', 12, 16)
      if (chunk === 'VP8X') {
        return {width: 1 + buffer.readUIntLE(24, 3), height: 1 + buffer.readUIntLE(27, 3)}
      }
      if (chunk === 'VP8L') {
        const bits = buffer.readUInt32LE(21)
        return {width: 1 + (bits & 0x3fff), height: 1 + ((bits >> 14) & 0x3fff)}
      }
      if (chunk === 'VP8 ') {
        return {width: buffer.readUInt16LE(26) & 0x3fff, height: buffer.readUInt16LE(28) & 0x3fff}
      }
    }
    if (buffer[0] === 0xff && buffer[1] === 0xd8) {
      let offset = 2
      while (offset < buffer.length) {
        if (buffer[offset] !== 0xff) return null
        const marker = buffer[offset + 1]
        const length = buffer.readUInt16BE(offset + 2)
        if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
          return {width: buffer.readUInt16BE(offset + 7), height: buffer.readUInt16BE(offset + 5)}
        }
        offset += 2 + length
      }
    }
  } catch {
    // fall through
  }
  return null
}

export const CONTENT_TYPES = {'.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp'}

/** Prints rows as a fixed-width table. */
export function printTable(rows, columns) {
  const widths = columns.map(([key, title]) =>
    Math.max(title.length, ...rows.map((row) => String(row[key] ?? '').length)),
  )
  const line = (cells) => cells.map((cell, i) => String(cell).padEnd(widths[i])).join('  ').trimEnd()
  console.log(line(columns.map(([, title]) => title)))
  console.log(line(widths.map((w) => '-'.repeat(w))))
  for (const row of rows) console.log(line(columns.map(([key]) => row[key] ?? '')))
}

export function truncate(text, length) {
  const value = String(text ?? '')
  return value.length > length ? `${value.slice(0, length - 1)}…` : value
}

/**
 * Sanity clients. In a dry run only a `fetch` function is handed out, so nothing can write.
 * `sanity exec --with-user-token` puts the CLI user's token in SANITY_AUTH_TOKEN, which
 * getCliClient() picks up. Reads use the raw perspective so drafts are visible too.
 */
export async function getClients(apply) {
  const {getCliClient} = await import('sanity/cli')
  const client = getCliClient({apiVersion: API_VERSION})
  const {projectId, dataset, token} = client.config()
  console.log(
    `Sanity project ${projectId}, dataset ${dataset}, API ${API_VERSION}, ${
      token ? 'with the CLI user token' : 'WITHOUT a token (published documents only)'
    }`,
  )
  if (apply && !token) {
    throw new Error('--apply needs a token: run it with `npx sanity exec <script> --with-user-token -- --apply`.')
  }
  const reader = {
    fetch: (query, params = {}) => client.fetch(query, params, {perspective: 'raw'}),
  }
  return {reader, writer: apply ? client : null}
}

export function banner(apply) {
  console.log(
    apply
      ? '\n=== APPLY: this run writes to the dataset ===\n'
      : '\n=== DRY RUN: nothing is written. Add `-- --apply` to write. ===\n',
  )
}
