/**
 * Redesign migration: create the 15 advisor documents.
 *
 * Every value is computed from the sources, not typed in:
 *   - repo lib/advisors.ts: slug, name, title, specialty, bio, credentials, rating, clients,
 *     quote, email, phone, whatsapp and the photo file (public/advisors/<file>)
 *   - kit Source/data.js team records (matched by key): headline (the kit's `title`) and story
 *   - kit Source/app.js: roster order (firstSix + data.js order), accentHue (the --hue list,
 *     indexed by roster position), question (indexed by data.js position) and shortName
 *     (the firstName() overrides; only those advisors get a stored shortName)
 *
 * Idempotent: documents are created with createIfNotExists and fixed ids `advisor-<key>`
 * (key = slug without "assuredby"). Advisors that already exist are skipped entirely: no
 * upload and no changes, so editors' changes are never overwritten.
 *
 * Run from studio-spartans-advisors/studio:
 *   Dry run (default, read-only):
 *     npx sanity exec migrations/redesign/advisors.mjs --with-user-token
 *   Apply (uploads 15 photos, creates 15 documents in one transaction):
 *     npx sanity exec migrations/redesign/advisors.mjs --with-user-token -- --apply
 *
 * Options (after `--`): --kit=<path to SPARTANS-Designer-Kit/Source> (default: the kit next
 * to the repo, or $SPARTANS_KIT_SOURCE), --json (also print the planned documents as JSON).
 */
import console from 'node:console'
import {readFileSync} from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import {pathToFileURL} from 'node:url'

import {
  CONTENT_TYPES,
  banner,
  getClients,
  imageSize,
  loadKitContent,
  loadKitTeamRules,
  parseArgs,
  printTable,
  resolvePaths,
  truncate,
} from './shared.mjs'

const SLUG_PREFIX = 'assuredby'

async function loadRepoAdvisors(repoRoot) {
  const mod = await import(pathToFileURL(path.join(repoRoot, 'lib', 'advisors.ts')).href)
  if (!Array.isArray(mod.advisors)) throw new Error('lib/advisors.ts does not export `advisors`')
  return mod.advisors
}

function buildPlan({repoAdvisors, kitContent, rules, repoRoot}) {
  const kitTeam = kitContent.team
  const notes = []

  // app.js:12, exactly: [...firstSix.map(find).filter(Boolean), ...rest in data.js order]
  const roster = [
    ...rules.firstSix.map((slug) => kitTeam.find((a) => a.slug === slug)).filter(Boolean),
    ...kitTeam.filter((a) => !rules.firstSix.includes(a.slug)),
  ]
  if (roster.length !== kitTeam.length) throw new Error('Roster and data.js team differ in length')
  if (rules.hues.length < roster.length) throw new Error('Fewer --hue values than advisors')
  if (rules.questions.length < kitTeam.length) throw new Error('Fewer questions than advisors')

  const repoBySlug = new Map(repoAdvisors.map((a) => [a.slug, a]))
  const kitKeys = new Set(roster.map((a) => a.slug))
  for (const repo of repoAdvisors) {
    const key = repo.slug.startsWith(SLUG_PREFIX) ? repo.slug.slice(SLUG_PREFIX.length) : repo.slug
    if (!kitKeys.has(key)) throw new Error(`${repo.slug} in lib/advisors.ts has no kit team record`)
  }

  const advisors = roster.map((kit, rosterIndex) => {
    const key = kit.slug
    const slug = SLUG_PREFIX + key
    const repo = repoBySlug.get(slug)
    if (!repo) throw new Error(`Kit advisor "${key}" has no ${slug} in lib/advisors.ts`)

    const questionIndex = kitTeam.indexOf(kit)
    const photoFile = path.join(repoRoot, 'public', repo.image.replace(/^\//, ''))
    if (!repo.image.startsWith('/advisors/')) throw new Error(`Unexpected image path ${repo.image}`)
    const photoBytes = readFileSync(photoFile)
    const contentType = CONTENT_TYPES[path.extname(photoFile).toLowerCase()]
    if (!contentType) throw new Error(`Unsupported photo type: ${photoFile}`)

    // Differences between the kit's copy and the repo (repo values are the ones stored).
    if (kit.name !== repo.name) notes.push(`${key}: kit name "${kit.name}" vs repo "${repo.name}"`)
    if (kit.role !== repo.title) notes.push(`${key}: kit role "${kit.role}" vs repo title "${repo.title}"`)
    if (kit.focus !== repo.specialty) {
      notes.push(`${key}: kit focus "${kit.focus}" vs repo specialty "${repo.specialty}"`)
    }
    if (!String(kit.url || '').endsWith(`/advisor/${slug}`)) {
      notes.push(`${key}: kit profile url ${kit.url} does not end in /advisor/${slug}`)
    }

    const doc = {
      _id: `advisor-${key}`,
      _type: 'advisor',
      name: repo.name,
      ...(rules.shortNames[key] ? {shortName: rules.shortNames[key]} : {}),
      slug: {_type: 'slug', current: slug},
      title: repo.title,
      specialty: repo.specialty,
      order: rosterIndex + 1,
      headline: kit.title,
      story: kit.story,
      question: rules.questions[questionIndex],
      accentHue: rules.hues[rosterIndex],
      bio: repo.bio,
      quote: repo.quote,
      credentials: repo.credentials,
      ...(repo.email ? {email: repo.email} : {}),
      ...(repo.phone ? {phone: repo.phone} : {}),
      ...(repo.whatsapp ? {whatsapp: repo.whatsapp} : {}),
      rating: repo.rating,
      clients: repo.clients,
    }
    for (const field of ['name', 'title', 'specialty', 'headline', 'story', 'question', 'bio']) {
      if (!doc[field]) throw new Error(`${key}: ${field} is empty`)
    }

    return {
      key,
      doc,
      questionIndex,
      photo: {
        file: photoFile,
        relative: path.relative(repoRoot, photoFile),
        bytes: photoBytes.length,
        size: imageSize(photoBytes),
        contentType,
        alt: repo.name,
      },
    }
  })

  return {advisors, notes}
}

async function checkDataset(reader, plan) {
  const ids = plan.advisors.map((a) => a.doc._id)
  const allIds = [...ids, ...ids.map((id) => `drafts.${id}`)]
  const slugs = plan.advisors.map((a) => a.doc.slug.current)
  const result = await reader.fetch(
    `{
      "existing": *[_id in $allIds]{_id, "slug": slug.current, "hasPhoto": defined(photo.asset)},
      "slugClashes": *[_type == "advisor" && slug.current in $slugs && !(_id in $allIds)]{_id, "slug": slug.current},
      "advisorCount": count(*[_type == "advisor" && !(_id in path("drafts.**"))]),
      "draftCount": count(*[_type == "advisor" && _id in path("drafts.**")])
    }`,
    {allIds, slugs},
  )
  const existing = new Map(result.existing.map((d) => [d._id, d]))
  for (const advisor of plan.advisors) {
    const published = existing.get(advisor.doc._id)
    const draft = existing.get(`drafts.${advisor.doc._id}`)
    advisor.status = published ? 'skip (exists)' : 'create'
    advisor.warnings = []
    if (published && !published.hasPhoto) advisor.warnings.push('exists without a photo')
    if (draft) advisor.warnings.push('a draft exists and is left as it is')
  }
  return result
}

function printPlan(plan, dataset, args) {
  console.log(
    `Dataset now: ${dataset.advisorCount} published advisor(s), ${dataset.draftCount} draft(s).\n`,
  )
  printTable(
    plan.advisors.map((a) => ({
      order: a.doc.order,
      id: a.doc._id,
      slug: a.doc.slug.current,
      name: a.doc.name,
      short: a.doc.shortName ?? '(first word)',
      hue: a.doc.accentHue,
      q: `Q${a.questionIndex}`,
      photo: `${a.photo.relative} ${Math.round(a.photo.bytes / 1024)} KB${
        a.photo.size ? ` ${a.photo.size.width}x${a.photo.size.height}` : ''
      }`,
      status: a.status,
    })),
    [
      ['order', 'order'],
      ['id', '_id'],
      ['slug', 'slug'],
      ['name', 'name'],
      ['short', 'shortName'],
      ['hue', 'accentHue'],
      ['q', 'question'],
      ['photo', 'photo upload (alt = name)'],
      ['status', 'status'],
    ],
  )

  console.log('\nTeam-page copy per advisor (kit data.js and app.js):')
  for (const a of plan.advisors) {
    const d = a.doc
    console.log(`\n${String(d.order).padStart(2)}. ${d._id}  (${d.name})`)
    console.log(`    headline:    ${d.headline}`)
    console.log(`    story:       ${d.story}`)
    console.log(`    question:    Q${a.questionIndex} ${d.question}`)
    console.log(`    title:       ${d.title}`)
    console.log(`    specialty:   ${d.specialty}`)
    console.log(`    quote:       ${d.quote}`)
    console.log(`    credentials: ${d.credentials.join(' | ')}`)
    console.log(
      `    contact:     email ${d.email ?? '-'} · phone ${d.phone ?? '-'} · whatsapp ${d.whatsapp ?? '-'}`,
    )
    console.log(`    rating ${d.rating} · clients ${d.clients} · bio ${d.bio.length} chars: ${truncate(d.bio, 70)}`)
    for (const warning of a.warnings) console.log(`    WARNING: ${warning}`)
  }

  if (dataset.slugClashes.length) {
    console.log('\nWARNING: other advisor documents already use these slugs:')
    for (const clash of dataset.slugClashes) console.log(`  ${clash._id} (${clash.slug})`)
  }
  if (plan.notes.length) {
    console.log('\nKit vs repo differences (the repo values are stored):')
    for (const note of plan.notes) console.log(`  ${note}`)
  } else {
    console.log('\nKit vs repo: names, roles/titles, focus/specialty and profile URLs all match.')
  }

  const toCreate = plan.advisors.filter((a) => a.status === 'create')
  console.log(
    `\nPlan: create ${toCreate.length} document(s) and upload ${toCreate.length} photo(s); skip ${
      plan.advisors.length - toCreate.length
    } existing.`,
  )
  if (args.json) {
    console.log('\nPlanned documents (photo asset reference is added after upload):')
    console.log(JSON.stringify(plan.advisors.map((a) => ({...a.doc, photo: {alt: a.photo.alt, file: a.photo.relative}})), null, 2))
  }
}

async function applyPlan(client, plan) {
  const toCreate = plan.advisors.filter((a) => a.status === 'create')
  if (!toCreate.length) {
    console.log('Nothing to create.')
    return
  }
  const tx = client.transaction()
  for (const a of toCreate) {
    const asset = await client.assets.upload('image', readFileSync(a.photo.file), {
      filename: path.basename(a.photo.file),
      contentType: a.photo.contentType,
    })
    console.log(`Uploaded ${a.photo.relative} -> ${asset._id}`)
    tx.createIfNotExists({
      ...a.doc,
      photo: {_type: 'image', alt: a.photo.alt, asset: {_type: 'reference', _ref: asset._id}},
    })
  }
  const result = await tx.commit()
  console.log(`Committed transaction ${result.transactionId}: ${result.results.length} mutation(s).`)
}

async function main() {
  const args = parseArgs()
  banner(args.apply)
  const {repoRoot, kitDir} = resolvePaths(args.kit)
  console.log(`Repo: ${repoRoot}\nKit:  ${kitDir}`)

  const plan = buildPlan({
    repoAdvisors: await loadRepoAdvisors(repoRoot),
    kitContent: loadKitContent(kitDir),
    rules: loadKitTeamRules(kitDir),
    repoRoot,
  })

  const {reader, writer} = await getClients(args.apply)
  const dataset = await checkDataset(reader, plan)
  printPlan(plan, dataset, args)

  if (!args.apply) {
    console.log('\nDRY RUN complete. Nothing was written.')
    return
  }
  await applyPlan(writer, plan)
  const after = await reader.fetch('count(*[_type == "advisor" && !(_id in path("drafts.**"))])')
  console.log(`Done. The dataset now has ${after} published advisor(s).`)
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
})
