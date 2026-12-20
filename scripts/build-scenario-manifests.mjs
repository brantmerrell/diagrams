// Writes a scenarios.json manifest into each multi-board d2 output directory
// (e.g. tech/hi/seq_frontend/), mirroring the /api/tech/scenarios response
// shape from server.js. Static deployments (GitHub Pages) have no API, so the
// frontend falls back to fetching this manifest to discover layer/scenario SVGs.
// Run after compiling .d2 files, before copying diagram sources into dist/.
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { walkD2Files } from './lib/tags.mjs'
import { sortBoardFiles } from './lib/boardOrder.mjs'

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const content = path.join(root, 'content')

let count = 0
for (const d2File of walkD2Files(content)) {
  const scenarioDir = d2File.replace(/\.d2$/, '')
  if (!fs.existsSync(scenarioDir) || !fs.statSync(scenarioDir).isDirectory()) continue

  // Declaration order, not alphabetical: steps build on the one declared
  // before them (see lib/boardOrder.mjs).
  const svgFiles = sortBoardFiles(
    fs.readdirSync(scenarioDir).filter(f => f.endsWith('.svg')),
    fs.readFileSync(d2File, 'utf-8'),
  )

  if (svgFiles.length === 0) continue

  const basePath = '/' + path.relative(content, scenarioDir).replace(/\\/g, '/')
  const manifest = {
    scenarios: svgFiles.map(f => ({
      name: f === 'index.svg' ? 'base' : f.replace('.svg', ''),
      path: `${basePath}/${f}`,
    })),
  }

  fs.writeFileSync(path.join(scenarioDir, 'scenarios.json'), JSON.stringify(manifest, null, 2) + '\n')
  console.log(`wrote ${path.relative(content, scenarioDir)}/scenarios.json (${svgFiles.length} scenarios)`)
  count++
}

console.log(count ? `${count} manifest(s) written` : 'no scenario directories found')
