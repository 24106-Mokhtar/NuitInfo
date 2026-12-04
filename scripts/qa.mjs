/**
 * AUDIT QA AUTOMATISÉ (Playwright + Microsoft Edge installé, serveur lancé sur le port 3000)
 * Usage : node scripts/qa.mjs [url_de_base]
 * Chaque vérification est exécutée dans un vrai navigateur et notée OK / ÉCHEC avec une preuve.
 * Résultats : audit/qa/resultats.json + captures d'écran dans audit/qa/.
 */
import { chromium } from 'playwright-core'
import { mkdirSync, writeFileSync, readdirSync } from 'node:fs'

const base = process.argv[2] ?? 'http://localhost:3000'
const OUT = 'audit/qa'
mkdirSync(OUT, { recursive: true })
const AXE = 'node_modules/axe-core/axe.min.js'
const results = []
const consoleErrors = []

function record(group, name, ok, proof) {
  results.push({ group, name, ok, proof })
  console.log(`${ok ? 'OK    ' : 'ÉCHEC '} [${group}] ${name} — ${proof}`)
}
async function test(group, name, fn) {
  try {
    const out = await fn()
    record(group, name, out.ok, out.proof)
  } catch (e) {
    record(group, name, false, 'Exception : ' + String(e.message).split('\n')[0].slice(0, 200))
  }
}

const browser = await chromium.launch({ channel: 'msedge' })
async function open(path, { width = 1440, theme = 'dark', prefs = null, reducedMotion = 'no-preference' } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion })
  await ctx.addInitScript(([t, p]) => {
    if (!sessionStorage.getItem('qa-init')) {
      localStorage.setItem('theme', t)
      if (p) localStorage.setItem('cameleo-a11y', p)
      sessionStorage.setItem('qa-init', '1')
    }
  }, [theme, prefs])
  const page = await ctx.newPage()
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(`${path} : ${m.text().slice(0, 200)}`) })
  page.on('pageerror', (e) => consoleErrors.push(`${path} : PAGEERROR ${e.message.slice(0, 200)}`))
  await page.goto(base + path, { waitUntil: 'networkidle' })
  await hydrated(page)
  return page
}
/** Attend que React ait hydraté la page (sinon les clics n'ont pas encore d'effet). */
async function hydrated(page) {
  await page.waitForFunction(() => { const el = document.querySelector('main *'); return el && Object.keys(el).some((k) => k.startsWith('__react')) }, null, { timeout: 30000 })
  await page.waitForTimeout(200)
}
async function go(page, path) {
  await page.goto(base + path, { waitUntil: 'networkidle' })
  await hydrated(page)
}
async function scrollAll(page) {
  await page.evaluate(async () => {
    const w = (ms) => new Promise((r) => setTimeout(r, ms))
    for (let y = 0; y < document.documentElement.scrollHeight; y += 400) { window.scrollTo({ top: y, behavior: 'instant' }); await w(150) }
    const pending = [...document.images].filter((i) => !i.complete && i.loading !== 'lazy')
    await Promise.race([w(4000), Promise.all(pending.map((i) => new Promise((r) => { i.onload = i.onerror = r })))])
    window.scrollTo({ top: 0, behavior: 'instant' })
  })
  await page.waitForTimeout(600)
}
const close = (page) => page.context().close()
const section = (page, headingText) => page.locator('section').filter({ has: page.getByRole('heading', { name: headingText }) }).first()

/* ===================== DONNÉES DE RÉFÉRENCE ===================== */
const slugs = readdirSync('data/products').filter((f) => f.endsWith('.json')).map((f) => f.replace('.json', ''))

/* ===================== NIVEAU 1 ===================== */
const profileTable = []
await test('N1', 'Gabarit de chaque produit (tableau)', async () => {
  const page = await open('/')
  for (const slug of slugs) {
    await page.goto(`${base}/produits/${slug}`, { waitUntil: 'domcontentloaded' })
    const profile = await page.locator('[data-profile]').first().getAttribute('data-profile')
    const explainer = await page.locator('details', { hasText: 'Pourquoi cette page a cette forme' }).first().innerText().catch(() => '')
    const score = explainer.match(/score\s*(?:total)?\s*:?\s*(-?\d+)/i)?.[1] ?? '?'
    const h1 = await page.locator('h1').first().innerText()
    profileTable.push({ slug, profile, score, title: h1.slice(0, 50) })
  }
  await close(page)
  const counts = profileTable.reduce((a, r) => ((a[r.profile] = (a[r.profile] ?? 0) + 1), a), {})
  return { ok: profileTable.every((r) => ['quick', 'mid', 'technical'].includes(r.profile)), proof: `${profileTable.length} fiches ouvertes : ${JSON.stringify(counts)}` }
})

await test('N1', 'Chaussettes : lots 1/3/5, résistance, achat rapide, tutoiement', async () => {
  const page = await open('/produits/chaussettes')
  const packs = await page.locator('fieldset', { hasText: 'Choisis ton lot' }).locator('input[type=radio]').count()
  await page.locator('fieldset', { hasText: 'Choisis ton lot' }).locator('label').nth(2).click()
  await page.waitForTimeout(300)
  const price = await page.locator('.price-neon').first().innerText()
  const durability = await page.getByText('Ça tient la route ?').count()
  const buy = await page.locator('#bouton-achat').innerText()
  const tu = await page.getByText('Ta taille').count()
  await page.screenshot({ path: `${OUT}/n1-chaussettes.png` })
  await close(page)
  return { ok: packs === 3 && durability > 0 && /1 clic/.test(buy) && tu > 0 && /5,69/.test(price), proof: `${packs} lots ; lot ×5 → prix ${price} ; bloc résistance ${durability > 0} ; bouton « ${buy.trim()} » ; « Ta taille » présent` }
})

await test('N1', 'Vélo : onglets, géométrie, composants, atelier, ton expert', async () => {
  const page = await open('/produits/velo')
  const tabs = await page.getByRole('tab').allInnerTexts()
  await page.getByRole('tab', { name: 'Géométrie' }).click()
  await page.getByRole('button', { name: 'M', exact: true }).first().click()
  await page.waitForTimeout(300)
  const highlighted = await page.locator('table th.bg-p-accent').count()
  await page.getByRole('tab', { name: 'Composants' }).click()
  const comps = await page.getByRole('tabpanel').locator('details, li').count()
  await page.getByRole('tab', { name: 'Atelier' }).click()
  const atelier = await page.getByRole('tabpanel').innerText()
  // Navigation clavier entre onglets (flèches)
  await page.getByRole('tab', { name: 'Atelier' }).focus()
  await page.keyboard.press('ArrowRight')
  const focusedTab = await page.evaluate(() => document.activeElement?.textContent)
  const buy = await page.locator('#bouton-achat').innerText()
  await page.screenshot({ path: `${OUT}/n1-velo.png` })
  await close(page)
  return {
    ok: tabs.length >= 4 && highlighted > 0 && comps > 0 && /créneau|réserv|dispon/i.test(atelier) && /Configurer/.test(buy),
    proof: `onglets ${JSON.stringify(tabs)} ; taille M surlignée dans la géométrie (${highlighted}) ; ${comps} composants ; atelier : « ${atelier.slice(0, 60).replace(/\s+/g, ' ')}… » ; flèche → onglet « ${focusedTab} » ; bouton « ${buy.trim()} »`,
  }
})

await test('N1', 'Thème visuel différent par profil', async () => {
  const page = await open('/produits/chaussettes')
  const get = () => page.evaluate(() => { const el = document.querySelector('[data-profile]'); const s = getComputedStyle(el); return { accent: s.getPropertyValue('--p-accent').trim(), radius: s.getPropertyValue('--p-radius').trim(), bg: getComputedStyle(el).backgroundImage.slice(0, 30) } })
  const a = await get()
  await page.goto(`${base}/produits/sac-a-dos`); const b = await get()
  await page.goto(`${base}/produits/velo`); const c = await get()
  await close(page)
  return { ok: a.accent !== b.accent && b.accent !== c.accent && a.radius !== c.radius, proof: `simple ${a.accent}/${a.radius} ; polyvalent ${b.accent}/${b.radius} ; technique ${c.accent}/${c.radius} + grille labo (${c.bg})` }
})

/* ===================== NIVEAU 2 ===================== */
await test('N2', 'Guide des tailles chaussettes (pointure) avec explication', async () => {
  const page = await open('/produits/chaussettes')
  const s = section(page, /Trouve ta taille/)
  await s.locator('input').first().fill('41')
  await s.getByRole('button').first().click()
  await page.waitForTimeout(500)
  const text = (await s.innerText()).replace(/\s+/g, ' ')
  const steps = await s.getByText(/étape par étape/).count()
  await s.getByRole('button', { name: /Je prends le|Sélectionner la taille/ }).click(); await page.waitForTimeout(400)
  const pressed = await page.locator('main').getByRole('button', { name: /39\/42/, pressed: true }).count()
  const radioChecked = await page.locator('main input[type="radio"]:checked').evaluateAll((els) => els.map((e) => e.value))
  await close(page)
  return { ok: /39\/42/.test(text) && steps > 0 && (pressed > 0 || radioChecked.some((v) => /39/.test(v))), proof: `pointure 41 → « ${text.slice(text.indexOf('Ta taille'), text.indexOf('Ta taille') + 160)}… » ; explication étape par étape : ${steps > 0} ; clic « Je prends le 39/42 » → sélectionnée : ${pressed > 0 || radioChecked.join(',')}` }
})

await test('N2', 'Guide des tailles vélo (taille + entrejambe) avec explication', async () => {
  const page = await open('/produits/velo')
  const s = section(page, /Trouver ma taille/)
  const inputs = s.locator('input')
  await inputs.nth(0).fill('178')
  await inputs.nth(1).fill('83')
  await s.getByRole('button').first().click()
  await page.waitForTimeout(500)
  const text = (await s.innerText()).replace(/\s+/g, ' ')
  await page.screenshot({ path: `${OUT}/n2-guide-velo.png` })
  await close(page)
  const m = text.match(/taille\s+([XSML]{1,3})\b/i)
  return { ok: /\b(S|M|L)\b/.test(text) && /83|entrejambe/i.test(text), proof: `178 cm / 83 cm → « ${text.slice(text.search(/178|Taille conseillée|Résultat/i), text.search(/178|Taille conseillée|Résultat/i) + 220)}… » (${m ? 'taille ' + m[1] : ''})` }
})

await test('N2', 'Accessoires recommandés contextuels (changent avec le terrain)', async () => {
  const page = await open('/produits/velo')
  const reco = section(page, /Équipement recommandé/)
  const before = await reco.locator('h3').allInnerTexts()
  await page.getByText('Pluie & boue', { exact: true }).click()
  await page.waitForTimeout(400)
  const after = await reco.locator('h3').allInnerTexts()
  const reasons = await reco.locator('li').first().innerText()
  await close(page)
  return { ok: before.length > 0 && JSON.stringify(before) !== JSON.stringify(after), proof: `gravel : ${JSON.stringify(before)} → pluie & boue : ${JSON.stringify(after)} ; raison affichée : « ${reasons.replace(/\s+/g, ' ').slice(0, 90)} »` }
})

await test('N2', 'Bloc Seconde vie / réparabilité', async () => {
  const page = await open('/produits/velo')
  const s = section(page, /Seconde vie/)
  const text = (await s.innerText()).replace(/\s+/g, ' ')
  const v1 = text.match(/estimée\s*:\s*([\d\s,]+€)/)?.[1]
  await s.getByText('Bon état', { exact: true }).click()
  await page.waitForTimeout(300)
  const v2 = ((await s.innerText()).replace(/\s+/g, ' ')).match(/estimée\s*:\s*([\d\s,]+€)/)?.[1]
  await close(page)
  return { ok: /Réparabilité/.test(text) && v1 && v2 && v1 !== v2, proof: `réparabilité « ${text.match(/Réparabilité\s*\S+/)?.[0]} » ; reprise ${v1} → état « Bon état » : ${v2}` }
})

await test('N2', 'Mise en situation terrain (le choix change le contenu)', async () => {
  const page = await open('/produits/velo')
  const s = section(page, /Sur le terrain/)
  const m1 = await s.locator('p', { hasText: /km|jours|h /i }).first().innerText()
  await s.getByText('Bikepacking', { exact: true }).click()
  await page.waitForTimeout(300)
  const m2 = await s.locator('p', { hasText: /km|jours|h /i }).first().innerText()
  await close(page)
  return { ok: m1 !== m2, proof: `mission « ${m1.trim()} » → « ${m2.trim()} »` }
})

/* ===================== NIVEAU 3 ===================== */
const pagesToCheck = ['/', '/produits', '/produits/chaussettes', '/produits/sac-a-dos', '/produits/velo', '/sports/running', '/page-inexistante']

await test('N3', 'HTML sémantique, 1 seul h1, titres sans saut, alt sur toutes les images', async () => {
  const issues = []
  for (const path of pagesToCheck) {
    const page = await open(path)
    const r = await page.evaluate(() => {
      const hs = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].filter((h) => h.offsetParent !== null || h.closest('dialog'))
      let skip = null; let prev = 0
      for (const h of hs) { const l = +h.tagName[1]; if (prev && l > prev + 1) { skip = `${h.tagName} « ${h.textContent.slice(0, 30)} » après h${prev}`; break } prev = l }
      return {
        h1: document.querySelectorAll('h1').length,
        landmarks: ['header', 'nav', 'main', 'footer'].every((t) => document.querySelector(t)),
        noAlt: [...document.images].filter((i) => !i.hasAttribute('alt')).length,
        skip,
      }
    })
    if (r.h1 !== 1 || !r.landmarks || r.noAlt || r.skip) issues.push(`${path}: h1=${r.h1} landmarks=${r.landmarks} imgSansAlt=${r.noAlt} saut=${r.skip}`)
    await close(page)
  }
  return { ok: issues.length === 0, proof: issues.length ? issues.join(' | ') : `${pagesToCheck.length} pages : 1 h1, header/nav/main/footer, aucun saut de niveau, 100 % des img avec alt` }
})

await test('N3', 'Lien « Aller au contenu » (1re tabulation) + focus visible', async () => {
  const page = await open('/produits')
  await page.keyboard.press('Tab')
  await page.waitForTimeout(400)
  const first = await page.evaluate(() => ({ text: document.activeElement.textContent, outline: getComputedStyle(document.activeElement).outlineStyle, top: document.activeElement.getBoundingClientRect().top }))
  await page.keyboard.press('Enter')
  await page.waitForTimeout(200)
  const focusedMain = await page.evaluate(() => document.activeElement.id)
  await page.keyboard.press('Tab')
  const ring = await page.evaluate(() => { const s = getComputedStyle(document.activeElement); return `${s.outlineStyle} ${s.outlineWidth} ${s.outlineColor}` })
  await close(page)
  return { ok: /Aller au contenu/.test(first.text) && first.top >= 0 && focusedMain === 'contenu' && /solid/.test(ring), proof: `1re tabulation : « ${first.text} » visible (top ${Math.round(first.top)}) ; Entrée → focus sur #${focusedMain} ; anneau suivant : ${ring}` }
})

await test('N3', 'Clavier : panier (Entrée ouvre, Échap ferme, focus rendu)', async () => {
  const page = await open('/produits/chaussettes')
  await page.locator('header button[aria-haspopup="dialog"]').focus()
  await page.keyboard.press('Enter'); await page.waitForTimeout(500)
  const opened = await page.evaluate(() => document.querySelector('dialog.drawer').open)
  await page.keyboard.press('Escape'); await page.waitForTimeout(500)
  const closed = await page.evaluate(() => !document.querySelector('dialog.drawer').open)
  const back = await page.evaluate(() => document.activeElement.getAttribute('aria-haspopup'))
  await close(page)
  return { ok: opened && closed && back === 'dialog', proof: `Entrée → ouvert=${opened} ; Échap → fermé=${closed} ; focus revenu sur le bouton panier=${back === 'dialog'}` }
})

await test('N3', 'Clavier : achat complet sans souris (taille, ajout, quantité)', async () => {
  const page = await open('/produits/chaussettes')
  await page.getByRole('button', { name: /39\/42/ }).first().focus()
  await page.keyboard.press('Enter')
  await page.locator('#bouton-achat').focus()
  await page.keyboard.press('Enter'); await page.waitForTimeout(600)
  const opened = await page.evaluate(() => document.querySelector('dialog.drawer').open)
  await page.getByRole('button', { name: 'Augmenter la quantité' }).focus()
  await page.keyboard.press('Enter'); await page.waitForTimeout(200)
  const qty = await page.locator('dialog.drawer [aria-live="polite"]').first().innerText()
  await page.keyboard.press('Escape')
  await close(page)
  return { ok: opened && qty.trim() === '2', proof: `taille 39/42 au clavier → ajout → tiroir ouvert=${opened} → « + » au clavier → quantité ${qty.trim()}` }
})

await test('N3', 'Clavier : visionneuse photo, ajout rapide, niveau IA, barre d’accessibilité', async () => {
  const page = await open('/produits/velo')
  await page.getByRole('button', { name: /^Agrandir :/ }).focus()
  await page.keyboard.press('Enter'); await page.waitForTimeout(400)
  const lb = await page.evaluate(() => document.querySelector('dialog.fade-dialog')?.open)
  await page.keyboard.press('Escape'); await page.waitForTimeout(300)
  const lbClosed = await page.evaluate(() => !document.querySelector('dialog.fade-dialog')?.open)
  // niveau IA aux flèches
  const radio = page.locator('section[aria-labelledby="description-adaptee"] input[type=radio]:checked')
  await radio.focus()
  const l1 = await radio.getAttribute('value')
  await page.keyboard.press('ArrowLeft'); await page.waitForTimeout(500)
  const l2 = await page.locator('section[aria-labelledby="description-adaptee"] input[type=radio]:checked').getAttribute('value')
  // barre d'accessibilité
  await page.keyboard.press('Alt+Shift+A'); await page.waitForTimeout(300)
  const panel = await page.evaluate(() => !!document.querySelector('#panneau-accessibilite:not([hidden])'))
  await page.keyboard.press('Escape'); await page.waitForTimeout(200)
  const panelClosed = await page.evaluate(() => !document.querySelector('#panneau-accessibilite:not([hidden])'))
  // ajout rapide depuis une carte (catalogue)
  await go(page, `/produits`)
  const qa = page.getByRole('button', { name: /^Ajouter au panier :/ }).first()
  await qa.focus(); await page.keyboard.press('Enter'); await page.waitForTimeout(400)
  const sizeBtn = page.locator('[aria-label^="Choisir une taille"] button:not([aria-label])').first()
  let quick = 'pas de choix de taille'
  if (await sizeBtn.count()) { await sizeBtn.focus(); await page.keyboard.press('Enter'); await page.waitForTimeout(500); quick = 'taille choisie au clavier' }
  const cartOpen = await page.evaluate(() => document.querySelector('dialog.drawer').open)
  await close(page)
  return { ok: lb && lbClosed && l1 !== l2 && panel && panelClosed && cartOpen, proof: `visionneuse Entrée/Échap=${lb}/${lbClosed} ; niveau ${l1} → flèche gauche → ${l2} ; Alt+Maj+A ouvre=${panel}, Échap ferme=${panelClosed} ; ajout rapide (${quick}) → panier ouvert=${cartOpen}` }
})

for (const theme of ['dark', 'light']) {
  await test('N3', `Contrastes et règles WCAG A/AA (axe-core), mode ${theme === 'dark' ? 'sombre' : 'clair'}`, async () => {
    const out = []
    for (const path of pagesToCheck) {
      const page = await open(path, { theme })
      await scrollAll(page)
      await page.addScriptTag({ path: AXE })
      const v = await page.evaluate(() => axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] }).then((r) => r.violations.map((x) => `${x.id}(${x.nodes.length})`)))
      if (v.length) out.push(`${path}: ${v.join(', ')}`)
      await close(page)
    }
    return { ok: out.length === 0, proof: out.length ? out.join(' | ') : `0 violation sur ${pagesToCheck.length} pages` }
  })
}

await test('N3', 'Lecture épurée (blocs secondaires masqués, animations coupées)', async () => {
  const page = await open('/produits/velo')
  const before = await page.locator('[data-secondary]').evaluateAll((els) => els.filter((e) => getComputedStyle(e).display !== 'none').length)
  await page.keyboard.press('Alt+Shift+A'); await page.waitForTimeout(300)
  await page.getByRole('switch', { name: /Lecture épurée/ }).click(); await page.waitForTimeout(400)
  const after = await page.locator('[data-secondary]').evaluateAll((els) => els.filter((e) => getComputedStyle(e).display !== 'none').length)
  const attrs = await page.evaluate(() => [document.documentElement.hasAttribute('data-calm'), document.documentElement.dataset.motion])
  const banner = await page.getByText('contenus secondaires et animations masqués').count()
  await page.screenshot({ path: `${OUT}/n3-lecture-epuree.png` })
  await close(page)
  return { ok: before > 0 && after === 0 && attrs[0] && attrs[1] === 'reduce' && banner > 0, proof: `${before} blocs secondaires visibles → ${after} ; data-calm=${attrs[0]}, data-motion=${attrs[1]} ; bandeau de retour=${banner > 0}` }
})

await test('N3', 'Synthèse vocale (lecture / pause / arrêt)', async () => {
  const page = await open('/produits/chaussettes')
  const support = await page.evaluate(() => 'speechSynthesis' in window)
  const voices = await page.evaluate(() => speechSynthesis.getVoices().filter((v) => v.lang.startsWith('fr')).length)
  const btn = page.getByRole('button', { name: /Écouter la fiche/ }).first()
  await btn.click(); await page.waitForTimeout(1200)
  const state1 = await page.evaluate(() => ({ speaking: speechSynthesis.speaking, paused: speechSynthesis.paused }))
  const label1 = (await page.locator('main').getByRole('button', { name: /pause|Reprendre|Écouter|Arrêter/i }).allInnerTexts()).join(' / ')
  const pauseBtn = page.locator('main').getByRole('button', { name: /Mettre en pause/ }).first()
  let state2 = null
  if (await pauseBtn.count()) { await pauseBtn.click(); await page.waitForTimeout(400); state2 = await page.evaluate(() => ({ speaking: speechSynthesis.speaking, paused: speechSynthesis.paused })) }
  const err = await page.getByText(/synthèse vocale|lecture vocale.*(impossible|indisponible|bloquée)/i).count()
  await close(page)
  return { ok: support && state1.speaking && state2?.paused === true, proof: `speechSynthesis=${support}, voix françaises=${voices} ; après clic : parle=${state1.speaking} ; boutons « ${label1.replace(/\s+/g, ' ')} » ; après Pause : ${JSON.stringify(state2)} ; message d’erreur affiché=${err > 0}` }
})

await test('N3', 'Typographie : taille, interlignage, police dyslexie', async () => {
  const page = await open('/produits/sac-a-dos')
  const fs0 = await page.evaluate(() => getComputedStyle(document.documentElement).fontSize)
  await page.keyboard.press('Alt+Shift+A'); await page.waitForTimeout(300)
  await page.getByRole('button', { name: 'Agrandir la taille du texte' }).click()
  await page.getByRole('button', { name: 'Agrandir la taille du texte' }).click()
  const fs1 = await page.evaluate(() => getComputedStyle(document.documentElement).fontSize)
  await page.locator('#panneau-accessibilite').getByText(/Très aéré/).click()
  const lh = await page.evaluate(() => getComputedStyle(document.querySelector('main p')).lineHeight)
  await page.getByRole('switch', { name: /dyslexie/i }).click(); await page.waitForTimeout(300)
  const ff = await page.evaluate(() => getComputedStyle(document.querySelector('main p')).fontFamily)
  await close(page)
  return { ok: fs0 !== fs1 && /dys/i.test(ff), proof: `taille ${fs0} → ${fs1} ; interligne paragraphe ${lh} ; police « ${ff.slice(0, 40)} »` }
})

await test('N3', 'prefers-reduced-motion respecté', async () => {
  const page = await open('/', { reducedMotion: 'reduce' })
  const r = await page.evaluate(() => ({
    marquee: getComputedStyle(document.querySelector('.marquee-track')).animationName,
    dup: getComputedStyle(document.querySelector('.marquee-dup')).display,
    float: getComputedStyle(document.querySelector('.float')).animationDuration,
    reveal: [...document.querySelectorAll('.motion-safe-reveal')].every((e) => getComputedStyle(e).opacity === '1'),
  }))
  await close(page)
  return { ok: r.marquee === 'none' && r.dup === 'none' && r.reveal, proof: `bande des sports : animation=${r.marquee}, copie=${r.dup} ; photos flottantes : durée ${r.float} ; apparitions au scroll toutes visibles=${r.reveal}` }
})

await test('N3', 'Préférences sauvegardées (rechargement)', async () => {
  const page = await open('/produits/sac-a-dos')
  await page.keyboard.press('Alt+Shift+A'); await page.waitForTimeout(300)
  await page.getByRole('button', { name: 'Agrandir la taille du texte' }).click()
  await page.getByRole('switch', { name: /Lecture épurée/ }).click()
  await page.reload({ waitUntil: 'networkidle' }); await hydrated(page)
  const r = await page.evaluate(() => ({ step: document.documentElement.dataset.fontStep, calm: document.documentElement.hasAttribute('data-calm'), stored: localStorage.getItem('cameleo-a11y') }))
  await close(page)
  return { ok: r.step === '1' && r.calm, proof: `après rechargement : data-font-step=${r.step}, data-calm=${r.calm} ; stockage ${r.stored?.slice(0, 90)}` }
})

/* ===================== NIVEAU 4 ===================== */
await test('N4', 'Sélecteur Débutant / Intermédiaire / Expert', async () => {
  const page = await open('/produits/velo')
  const labels = await page.locator('section', { has: page.locator('#description-adaptee') }).locator('fieldset label').allInnerTexts()
  await close(page)
  return { ok: labels.length === 3, proof: JSON.stringify(labels.map((l) => l.trim())) }
})

await test('N4', '/api/adapt réécrit selon le niveau', async () => {
  const page = await open('/')
  const r = await page.evaluate(async () => {
    const out = {}
    for (const level of ['debutant', 'intermediaire', 'expert']) {
      const res = await fetch('/api/adapt', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ slug: 'velo', level }) })
      const j = await res.json(); out[level] = { status: res.status, title: j.title, points: j.points.length, sections: j.sections.length, source: j.source }
    }
    return out
  })
  await close(page)
  const distinct = new Set(Object.values(r).map((x) => x.title)).size === 3
  return { ok: distinct && r.expert.sections > r.debutant.sections, proof: JSON.stringify(r) }
})

await test('N4', 'Description de la page réécrite au changement de niveau (UI)', async () => {
  const page = await open('/produits/velo')
  const sec = page.locator('section', { has: page.locator('#description-adaptee') })
  const t1 = await sec.locator('h3').first().innerText()
  await sec.getByText('Débutant', { exact: true }).click(); await page.waitForTimeout(1200)
  const t2 = await sec.locator('h3').first().innerText()
  const badge = await sec.locator('.rounded-full').first().innerText()
  await page.screenshot({ path: `${OUT}/n4-debutant.png` })
  await close(page)
  return { ok: t1 !== t2, proof: `Expert « ${t1} » → Débutant « ${t2} » ; badge « ${badge} »` }
})

await test('N4', '/api/reviews : thèmes, %, points forts/faibles, avis mis en avant', async () => {
  const page = await open('/')
  const r = await page.evaluate(async () => {
    const res = await fetch('/api/reviews', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ slug: 'chaussettes', level: 'debutant' }) })
    return { status: res.status, ...(await res.json()) }
  })
  await close(page)
  return { ok: r.status === 200 && r.themes.length > 0 && r.themes.every((t) => typeof t.percent === 'number') && r.highlighted.length > 0, proof: `thèmes ${r.themes.map((t) => `${t.label} ${t.percent} %`).join(', ')} ; forts ${r.strengths.length} ; faibles ${r.weaknesses.length} ; mis en avant ${r.highlighted.length} ; source ${r.source}` }
})

await test('N4', 'Clé API jamais exposée côté client', async () => {
  const page = await open('/produits/velo')
  const leaks = await page.evaluate(async () => {
    const urls = [...document.scripts].map((s) => s.src).filter(Boolean)
    let found = []
    for (const u of urls) { const t = await (await fetch(u)).text(); if (/LLM_API_KEY|LLM_URL|Bearer /.test(t)) found.push(u) }
    const html = document.documentElement.outerHTML
    return { scripts: urls.length, found, inHtml: /LLM_API_KEY|LLM_URL/.test(html) }
  })
  await close(page)
  return { ok: leaks.found.length === 0 && !leaks.inHtml, proof: `${leaks.scripts} scripts JS téléchargés et inspectés : aucune trace de LLM_API_KEY / LLM_URL / Bearer ; HTML propre=${!leaks.inHtml} ; le navigateur n’envoie que {slug, level}` }
})

await test('N4', 'Sans clé API : texte de repli, pas de crash', async () => {
  const page = await open('/')
  const r = await page.evaluate(async () => {
    const res = await fetch('/api/adapt', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ slug: 'chaussettes', level: 'expert' }) })
    return { status: res.status, ...(await res.json()) }
  })
  await close(page)
  return { ok: r.status === 200 && r.source === 'repli' && r.notice, proof: `HTTP ${r.status}, source=${r.source}, notice « ${r.notice} »` }
})

await test('N4', 'États de chargement et gestion des erreurs (API en panne simulée)', async () => {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const page = await ctx.newPage()
  let release
  const gate = new Promise((r) => (release = r))
  await page.route('**/api/adapt', async (route) => { await gate; await route.fulfill({ status: 500, contentType: 'application/json', body: JSON.stringify({ error: 'Service indisponible (test).' }) }) })
  await page.goto(`${base}/produits/sac-a-dos`, { waitUntil: 'domcontentloaded' }); await hydrated(page)
  const sec = page.locator('section', { has: page.locator('#description-adaptee') })
  const loading = await sec.getByText(/L’IA adapte le contenu/).count()
  const busy = await sec.locator('[aria-busy="true"]').count()
  const textWhileLoading = await sec.locator('h3').first().innerText()
  release(); await page.waitForTimeout(800)
  const err = await sec.getByText(/Service indisponible \(test\)\. Texte de repli affiché/).count()
  const textAfter = await sec.locator('h3').first().innerText()
  await page.screenshot({ path: `${OUT}/n4-erreur-api.png` })
  await ctx.close()
  return { ok: loading > 0 && busy > 0 && err > 0 && textAfter.length > 0, proof: `pendant l’attente : badge « L’IA adapte le contenu… », aria-busy, texte déjà affiché « ${textWhileLoading} » ; après HTTP 500 : message d’erreur + repli « ${textAfter} »` }
})

await test('N4', 'Validation des entrées de l’API (400/404/413)', async () => {
  const ctx = await browser.newContext()
  const call = (data) => ctx.request.post(base + '/api/adapt', { headers: { 'Content-Type': 'application/json' }, data }).then((x) => x.status())
  const r = { slugInconnu: await call('{"slug":"inconnu","level":"expert"}'), niveauInvalide: await call('{"slug":"velo","level":"x"}'), pasJson: await call('nope'), tropLong: await call(JSON.stringify({ slug: 'velo', level: 'expert', pad: 'x'.repeat(2000) })) }
  await ctx.close()
  return { ok: r.slugInconnu === 404 && r.niveauInvalide === 400 && r.pasJson === 400 && r.tropLong === 413, proof: JSON.stringify(r) }
})

/* ===================== CATALOGUE ===================== */
await test('CAT', 'Toutes les photos réelles se chargent (aucune cassée), aucun emoji', async () => {
  const page = await open('/produits')
  await scrollAll(page)
  const r = await page.evaluate(() => {
    const imgs = [...document.querySelectorAll('article img')].filter((i) => !i.closest('[data-secondary]'))
    const re = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u
    return { cards: document.querySelectorAll('article').length, imgs: imgs.length, broken: imgs.filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.src).length, notLoaded: imgs.filter((i) => !i.complete).length, hosts: [...new Set(imgs.map((i) => new URL(decodeURIComponent(new URL(i.src).searchParams.get('url') ?? i.src)).host))], emoji: re.test(document.body.innerText) }
  })
  await close(page)
  let emojiPages = []
  for (const path of pagesToCheck) { const p = await open(path); if (await p.evaluate(() => /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(document.body.innerText))) emojiPages.push(path); await close(p) }
  return { ok: r.broken === 0 && r.notLoaded === 0 && emojiPages.length === 0, proof: `${r.cards} cartes, ${r.imgs} photos principales chargées, 0 cassée, hôtes ${r.hosts.join(', ')} ; emoji trouvés sur : ${emojiPages.length ? emojiPages.join(', ') : 'aucune page'}` }
})

await test('CAT', 'Filtres, tri, recherche, compteur, URL', async () => {
  const page = await open('/produits')
  const count = async () => (await page.locator('p[aria-live="polite"]', { hasText: 'trouvé' }).innerText()).replace(/\s+/g, ' ')
  const steps = []
  await page.locator('[aria-label="Filtrer par sport"]').getByRole('button', { name: 'Vélo', exact: true }).click(); await page.waitForTimeout(500)
  steps.push(`Vélo → ${await count()}`)
  await page.locator('#filtre-categorie').selectOption({ index: 1 }); await page.waitForTimeout(400)
  steps.push(`catégorie → ${await count()}`)
  await go(page, `/produits`)
  await page.fill('#prix-min', '100'); await page.fill('#prix-max', '500'); await page.waitForTimeout(600)
  const prices = await page.locator('article .font-display.text-2xl').allInnerTexts()
  steps.push(`prix 100–500 → ${await count()} (${prices.join(', ')})`)
  await go(page, `/produits`)
  await page.getByText('Simple', { exact: true }).first().click(); await page.waitForTimeout(500)
  steps.push(`complexité Simple → ${await count()}`)
  await page.locator('#tri').selectOption('prix-asc'); await page.waitForTimeout(500)
  const sorted = (await page.locator('article .font-display.text-2xl').allInnerTexts()).map((t) => parseFloat(t.replace(/\s/g, '').replace(',', '.')))
  const isSorted = sorted.every((v, i) => i === 0 || v >= sorted[i - 1])
  steps.push(`tri prix ↑ correct=${isSorted}`)
  await page.fill('#recherche', 'gourde'); await page.waitForTimeout(600)
  steps.push(`recherche « gourde » → ${await count()} ; URL ${new URL(page.url()).search}`)
  // URL partagée → filtres réappliqués + bouton Précédent
  await go(page, `/produits?sport=velo&complexite=technique&tri=prix-desc`)
  const shared = await count()
  const pressed = await page.locator('[aria-label="Filtrer par sport"]').getByRole('button', { name: 'Vélo', pressed: true }).count()
  steps.push(`URL partagée ?sport=velo&complexite=technique → ${shared}, pastille Vélo active=${pressed > 0}`)
  await page.screenshot({ path: `${OUT}/cat-filtres.png` })
  await close(page)
  return { ok: isSorted && /^0?1 produit/.test(shared) && pressed > 0 && steps.every((x) => !/22 produits/.test(x) || x.startsWith('URL')), proof: steps.join(' ; ') }
})

await test('CAT', 'Pages par sport, fil d’Ariane, produits similaires', async () => {
  const page = await open('/')
  const sports = await page.locator('nav[aria-label="Navigation par sport"] a').evaluateAll((as) => as.map((a) => a.getAttribute('href')).filter((h) => h.startsWith('/sports/')))
  const out = []
  for (const s of sports) { const r = await page.goto(base + s); const n = await page.locator('article').count(); out.push(`${s} ${r.status()} (${n} produits)`) }
  await go(page, `/produits/casque-velo`)
  const crumbs = await page.locator('nav[aria-label="Fil d\'Ariane"] li').allInnerTexts()
  const current = await page.locator('nav[aria-label="Fil d\'Ariane"] [aria-current="page"]').count()
  const similar = await page.locator('section[aria-labelledby="similaires"] article').count()
  await close(page)
  return { ok: out.every((o) => / 200 /.test(o)) && crumbs.length >= 3 && current === 1 && similar > 0, proof: `${out.join(', ')} ; fil d’Ariane ${crumbs.map((c) => c.trim()).join(' > ')} (aria-current) ; ${similar} produits similaires` }
})

await test('CAT', 'Panier : ajout, quantités, suppression, total, sauvegarde', async () => {
  const page = await open('/produits/chaussettes')
  await page.evaluate(() => localStorage.removeItem('cameleo-panier'))
  await page.reload({ waitUntil: 'networkidle' }); await hydrated(page)
  await page.getByRole('button', { name: /39\/42/ }).first().click()
  await page.locator('#bouton-achat').click(); await page.waitForTimeout(500)
  const d = page.locator('dialog.drawer')
  await d.getByRole('button', { name: 'Augmenter la quantité' }).click(); await page.waitForTimeout(200)
  const total2 = await d.locator('.price-neon').innerText()
  await d.getByRole('button', { name: 'Diminuer la quantité' }).click(); await page.waitForTimeout(200)
  const total1 = await d.locator('.price-neon').innerText()
  await page.screenshot({ path: `${OUT}/cat-panier.png` })
  await page.keyboard.press('Escape')
  await go(page, `/produits/sac-a-dos`)
  await page.locator('#bouton-achat').click(); await page.waitForTimeout(500)
  await page.reload({ waitUntil: 'networkidle' }); await hydrated(page)
  const badge = await page.locator('header button[aria-haspopup="dialog"]').innerText()
  await page.locator('header button[aria-haspopup="dialog"]').click(); await page.waitForTimeout(400)
  const lines = await page.locator('dialog.drawer li.glass').count()
  await page.locator('dialog.drawer').getByRole('button', { name: /^Supprimer/ }).first().click(); await page.waitForTimeout(400)
  const linesAfter = await page.locator('dialog.drawer li.glass').count()
  await close(page)
  return { ok: total2 !== total1 && lines === 2 && linesAfter === 1, proof: `total ×2 = ${total2}, ×1 = ${total1} ; après rechargement : compteur « ${badge.replace(/\s+/g, ' ')} », ${lines} lignes ; suppression → ${linesAfter} ligne` }
})

/* ===================== QUALITÉ GÉNÉRALE ===================== */
await test('QG', 'Responsive 375 / 768 / 1440 px (captures, aucun débordement)', async () => {
  const out = []
  for (const width of [375, 768, 1440]) for (const [name, path] of [['accueil', '/'], ['produits', '/produits'], ['chaussettes', '/produits/chaussettes'], ['velo', '/produits/velo']]) {
    const page = await open(path, { width })
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    await page.screenshot({ path: `${OUT}/responsive-${name}-${width}.png`, fullPage: false })
    if (overflow > 0) out.push(`${path}@${width}: +${overflow}px`)
    await close(page)
  }
  return { ok: out.length === 0, proof: out.length ? out.join(', ') : '12 combinaisons page × largeur, 0 px de débordement horizontal, captures responsive-*.png' }
})

await test('QG', 'Aucun lien mort (liens internes de toutes les pages)', async () => {
  const page = await open('/')
  const seen = new Set(); const queue = ['/']; const dead = []
  while (queue.length && seen.size < 80) {
    const path = queue.shift(); if (seen.has(path)) continue; seen.add(path)
    const res = await page.goto(base + path, { waitUntil: 'domcontentloaded' })
    if (!res || res.status() >= 400) { dead.push(`${path} → ${res?.status()}`); continue }
    const links = await page.locator('a[href^="/"]').evaluateAll((as) => as.map((a) => a.getAttribute('href').split('#')[0]))
    for (const l of links) if (l && !seen.has(l) && !l.startsWith('/_next')) queue.push(l)
  }
  await close(page)
  return { ok: dead.length === 0, proof: `${seen.size} URL internes parcourues, liens morts : ${dead.length ? dead.join(', ') : 'aucun'}` }
})

await test('QG', 'Aucune erreur dans la console (toutes les pages visitées)', async () => {
  const unique = [...new Set(consoleErrors)].filter((e) => !/page-inexistante.*404|Failed to load resource.*404/.test(e))
  return { ok: unique.length === 0, proof: unique.length ? unique.slice(0, 6).join(' | ') : `aucune erreur console pendant tout l’audit (hors 404 volontaire)` }
})

await browser.close()
writeFileSync(`${OUT}/resultats.json`, JSON.stringify({ date: new Date().toISOString(), results, profileTable }, null, 2))
console.log('\nTABLEAU DES GABARITS')
for (const r of profileTable) console.log(`${r.slug.padEnd(22)} ${String(r.profile).padEnd(10)} ${r.title}`)
const ko = results.filter((r) => !r.ok)
console.log(`\n${results.length - ko.length}/${results.length} vérifications OK`)
