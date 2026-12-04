/**
 * Captures d'écran de contrôle (preuves visuelles avant / après une refonte).
 * Usage : node scripts/captures.mjs <dossier> [url_de_base]
 * Utilise Microsoft Edge installé sur la machine (pas de navigateur à télécharger).
 */
import { chromium } from 'playwright-core'
import { mkdirSync } from 'node:fs'

const out = process.argv[2] ?? 'audit/captures'
const base = process.argv[3] ?? 'http://localhost:3000'
const pages = [
  ['accueil', '/'],
  ['produits', '/produits'],
  ['fiche-chaussettes', '/produits/chaussettes'],
  ['fiche-velo', '/produits/velo'],
]
const widths = [1440, 375]

/** Défile lentement (apparitions au scroll, images en lazy) puis attend les images (5 s max). */
async function prepare(page) {
  await page.evaluate(async () => {
    const wait = (ms) => new Promise((r) => setTimeout(r, ms))
    for (let y = 0; y < document.documentElement.scrollHeight; y += 350) {
      window.scrollTo({ top: y, behavior: 'instant' })
      await wait(220)
    }
    const pending = [...document.images].filter((img) => !img.complete)
    await Promise.race([wait(5000), Promise.all(pending.map((img) => new Promise((r) => { img.onload = img.onerror = r })))])
    window.scrollTo({ top: 0, behavior: 'instant' })
  })
  await page.waitForTimeout(1200)
}

mkdirSync(out, { recursive: true })
const browser = await chromium.launch({ channel: 'msedge' })
for (const width of widths) {
  const context = await browser.newContext({ viewport: { width, height: 900 }, deviceScaleFactor: 1 })
  const page = await context.newPage()
  for (const [name, path] of pages) {
    await page.goto(base + path, { waitUntil: 'networkidle' })
    await prepare(page)
    await page.screenshot({ path: `${out}/${name}-${width}.png`, fullPage: true })
    console.log('ok', `${out}/${name}-${width}.png`)
  }
  await context.close()
}
await browser.close()
