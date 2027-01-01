// Adds the new AI crawler names of the ai.robots.txt project to src/lib/ai-bots.json.
// Run it with `pnpm bots:update`. The names in the file keep their reviewed kind. A new name
// gets the kind of its category in ai.robots.txt. Review the kind of each new name.

import fs from "node:fs"

const SOURCE = "https://raw.githubusercontent.com/ai-robots-txt/ai.robots.txt/main/robots.json"
const OUTPUT = new URL("../src/lib/ai-bots.json", import.meta.url)

/** The kind of each category of ai.robots.txt. Other categories get "other". */
const KINDS = {
  "AI Data Scrapers": "training",
  "AI Assistants": "agents",
  "AI Agents": "agents",
  "AI Coding Agents": "agents",
  "AI Search Crawlers": "search",
}

/** A valid crawler name: letters, "_" and "-". */
const VALID_NAME = /^[A-Za-z_-]+$/

const response = await fetch(SOURCE)
if (!response.ok) throw new Error(`${SOURCE} answered ${response.status}`)
const bots = await response.json()

const reviewed = JSON.parse(fs.readFileSync(OUTPUT, "utf-8"))
const known = new Set(
  Object.keys(reviewed).map((name) => {
    return name.toLowerCase()
  })
)

const added = []
const skipped = []
for (const [name, entry] of Object.entries(bots)) {
  const isUsageSignal = name.startsWith("__")
  if (isUsageSignal || known.has(name.toLowerCase())) continue
  if (!VALID_NAME.test(name)) {
    skipped.push(name)
    continue
  }
  known.add(name.toLowerCase())
  added.push([name, KINDS[entry.function] ?? "other"])
}

const all = [...Object.entries(reviewed), ...added].toSorted(([first], [second]) => {
  return first.localeCompare(second, "en")
})
fs.writeFileSync(OUTPUT, `${JSON.stringify(Object.fromEntries(all), null, 2)}\n`)

console.log(`Added ${added.length} AI crawler names to src/lib/ai-bots.json.`)
for (const [name, kind] of added) console.log(`- ${name}: ${kind}`)
if (skipped.length > 0) {
  console.log(`Skipped ${skipped.length} names that are not valid crawler names:`)
  for (const name of skipped) console.log(`- ${name}`)
}
