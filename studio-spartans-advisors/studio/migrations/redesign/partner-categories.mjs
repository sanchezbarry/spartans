/**
 * Redesign migration: give each partner the `category` the designer kit assigns it.
 *
 * Categories come from the kit's Source/data.js partners, matched to Sanity partner documents
 * by name (case- and whitespace-insensitive). Published documents and their drafts are both
 * patched, so publishing a draft later keeps the category.
 *
 * Idempotent: each patch is setIfMissing, so a category an editor has already chosen is never
 * changed. Partners that do not match a kit partner are reported and left alone.
 *
 * Run from studio-spartans-advisors/studio:
 *   Dry run (default, read-only):
 *     npx sanity exec migrations/redesign/partner-categories.mjs --with-user-token
 *   Apply (one transaction):
 *     npx sanity exec migrations/redesign/partner-categories.mjs --with-user-token -- --apply
 *
 * Options (after `--`): --kit=<path to SPARTANS-Designer-Kit/Source> (default: the kit next
 * to the repo, or $SPARTANS_KIT_SOURCE).
 */
import console from 'node:console'
import process from 'node:process'

import {banner, getClients, loadKitContent, parseArgs, printTable, resolvePaths} from './shared.mjs'

const CATEGORIES = ['Health', 'F&B', 'Services']
const normalise = (name) => String(name ?? '').toLowerCase().replace(/\s+/g, '')

async function main() {
  const args = parseArgs()
  banner(args.apply)
  const {kitDir} = resolvePaths(args.kit)
  console.log(`Kit: ${kitDir}`)

  const kitPartners = loadKitContent(kitDir).partners
  const kitByName = new Map()
  for (const partner of kitPartners) {
    if (!CATEGORIES.includes(partner.category)) {
      throw new Error(`Kit partner "${partner.name}" has an unknown category "${partner.category}"`)
    }
    kitByName.set(normalise(partner.name), partner)
  }

  const {reader, writer} = await getClients(args.apply)
  const docs = await reader.fetch(
    '*[_type == "partner"] | order(order asc, _id asc) {_id, name, category}',
  )

  const matchedKitNames = new Set()
  const rows = docs.map((doc) => {
    const kit = kitByName.get(normalise(doc.name))
    if (kit) matchedKitNames.add(normalise(kit.name))
    let action
    if (!kit) action = 'UNMATCHED: left alone'
    else if (doc.category === kit.category) action = 'skip (already set)'
    else if (doc.category) action = `skip (editor chose ${doc.category})`
    else action = `setIfMissing category = ${kit.category}`
    return {
      id: doc._id,
      name: doc.name,
      current: doc.category ?? '(none)',
      kit: kit ? `${kit.name} -> ${kit.category}` : '(no kit match)',
      action,
      patch: kit && !doc.category ? kit.category : null,
    }
  })

  console.log(`\n${docs.length} partner document(s) in the dataset (published and drafts):\n`)
  printTable(rows, [
    ['id', '_id'],
    ['name', 'name'],
    ['current', 'category now'],
    ['kit', 'kit match'],
    ['action', 'action'],
  ])

  const unmatched = rows.filter((row) => row.action.startsWith('UNMATCHED'))
  const missingInSanity = kitPartners.filter((p) => !matchedKitNames.has(normalise(p.name)))
  console.log(
    `\nUnmatched Sanity partners: ${unmatched.length ? unmatched.map((r) => `${r.id} (${r.name})`).join(', ') : 'none'}`,
  )
  console.log(
    `Kit partners with no Sanity document: ${missingInSanity.length ? missingInSanity.map((p) => p.name).join(', ') : 'none'}`,
  )

  const patches = rows.filter((row) => row.patch)
  console.log(`\nPlan: ${patches.length} setIfMissing patch(es).`)
  if (!args.apply) {
    console.log('\nDRY RUN complete. Nothing was written.')
    return
  }
  if (!patches.length) {
    console.log('Nothing to patch.')
    return
  }
  const tx = writer.transaction()
  for (const row of patches) tx.patch(row.id, (p) => p.setIfMissing({category: row.patch}))
  const result = await tx.commit()
  console.log(`Committed transaction ${result.transactionId}: ${result.results.length} mutation(s).`)
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
})
