/**
 * ACCÈS AUX PRODUITS
 * ------------------
 * - Lit tous les fichiers de data/products/*.json (le nom du fichier = le slug).
 * - Les transforme en `Product` grâce à `normalize()`.
 * - Fusionne les données d'enrichissement de data/enrichment/ (clairement séparées).
 *
 * Ajouter un produit = déposer un JSON au format Decathlon dans data/products/.
 */
import fs from 'node:fs'
import path from 'node:path'
import 'server-only'
import type {
  Feature,
  LabeledValue,
  Pack,
  Product,
  ProductModel,
  RawModel,
  RawProduct,
  RawReview,
  Review,
  SizeTable,
} from './types'
import packsEnrichment from '@/data/enrichment/packs.json'
import reviewsEnrichment from '@/data/enrichment/reviews.json'

const PRODUCTS_DIR = path.join(process.cwd(), 'data', 'products')
const DECATHLON_BASE_URL = 'https://www.decathlon.fr/'

/* ------------------------------------------------------------------ */
/* Petits utilitaires de nettoyage                                     */
/* ------------------------------------------------------------------ */

/** Supprime les balises HTML (<p>…</p>) et les espaces superflus. */
function stripHtml(html = ''): string {
  return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
}

/** "CADRE ALUMINIUM" -> "Cadre aluminium" */
function sentenceCase(text: string): string {
  const lower = text.trim().toLowerCase()
  return lower.charAt(0).toUpperCase() + lower.slice(1)
}

function nonEmpty(text: string | undefined | null): string | null {
  const t = text?.trim()
  return t ? t : null
}

/* ------------------------------------------------------------------ */
/* Tableau "par taille" (géométrie)                                    */
/* ------------------------------------------------------------------ */

// Une ligne du type "XS : 154 - 165 cm" ou "M/L - 440 mm"
const SIZE_TOKEN = '(?:XXS|XS|XXL|XL|S|M|L)'
const SIZE_LINE = new RegExp(`^(${SIZE_TOKEN}(?:\\s*\\/\\s*${SIZE_TOKEN})*)\\s*[:\\-–]\\s*(.+)$`)

/** Transforme un intitulé "Longueur de potence selon la taille du vélo :" en "Longueur de potence". */
function cleanLabel(line: string): string | null {
  if (!line.trim().endsWith(':')) return null
  const label = line
    .replace(/:\s*$/, '')
    .replace(/\s+selon (les|la) tailles? (de|du) \S+/i, '')
    .trim()
  return label.length > 0 && label.length <= 40 ? label : null
}

/**
 * Reconstruit un tableau taille -> valeurs à partir des textes libres des
 * "functionalities". Aucune valeur n'est inventée : on ne fait que repérer
 * les lignes qui commencent par une taille.
 */
export function extractSizeTable(features: Feature[], knownSizes: string[]): SizeTable | null {
  const rows = new Map<string, Record<string, string>>()
  // Lignes dont l'intitulé vient du titre du bloc (aucun intitulé explicite dans le texte)
  const titleLabels = new Set<string>()

  for (const feature of features) {
    let currentLabel: string | null = null
    for (const rawLine of feature.text.split('\n')) {
      const line = rawLine.trim()
      if (!line) continue
      const match = SIZE_LINE.exec(line)
      if (!match) {
        currentLabel = cleanLabel(line)
        continue
      }
      const sizes = match[1].split('/').map((s) => s.trim())
      const value = match[2].trim()
      // Un intitulé d'un seul mot ("Hauteur") est précisé par le titre du bloc ("Hauteur · Position")
      const label = currentLabel
        ? currentLabel.includes(' ') ? currentLabel : `${currentLabel} · ${feature.title}`
        : feature.title
      if (!currentLabel) titleLabels.add(label)
      const row = rows.get(label) ?? {}
      for (const size of sizes) row[size] = value
      rows.set(label, row)
    }
  }

  // On garde les lignes qui couvrent au moins 3 tailles (sinon ce n'est pas un vrai tableau)
  const kept = [...rows.entries()].filter(([, values]) => Object.keys(values).length >= 3)
  if (kept.length === 0) return null

  // Sans intitulé explicite, une ligne de plages en cm (ex. "154 - 165 cm") est une taille d'utilisateur
  const finalRows = kept.map(([label, values]) => {
    const isUserHeight = titleLabels.has(label) && Object.values(values).every((v) => /^\d+\s*-\s*\d+\s*cm$/i.test(v))
    return { label: isUserHeight ? "Taille de l'utilisateur" : label, values }
  })

  // Ordre des colonnes : celui des tailles vendues, puis les éventuelles tailles en plus
  const allSizes = new Set(finalRows.flatMap((r) => Object.keys(r.values)))
  const sizes = [...knownSizes.filter((s) => allSizes.has(s)), ...[...allSizes].filter((s) => !knownSizes.includes(s))]

  return { sizes, rows: finalRows }
}

/* ------------------------------------------------------------------ */
/* Modèles (coloris), tailles et prix                                  */
/* ------------------------------------------------------------------ */

function normalizeModel(raw: RawModel): ProductModel {
  const skus = raw.skus ?? []
  const prices = skus.map((s) => s.price).filter((p): p is number => typeof p === 'number')
  const withPrevious = skus.find((s) => typeof s.previousPrice === 'number')
  const color = raw.colors?.[0]
  const images = [...(raw.medias?.images?.product ?? []), ...(raw.medias?.images?.context ?? [])].map((i) => i.url)

  return {
    id: raw.modelId,
    label: raw.webLabel ?? '',
    colorLabel: color?.colorLabel ?? 'unique',
    colorHex: color?.colorHexa ?? '#cccccc',
    images,
    sizes: skus.map((s) => ({
      label: s.sizeValueLabel ?? s.size ?? 'Unique',
      available: s.availability !== false,
    })),
    price: prices.length ? Math.min(...prices) : 0,
    previousPrice: withPrevious?.previousPrice ?? null,
    discountRate: withPrevious?.discountRate ?? null,
    composition: nonEmpty(raw.composition),
    available: skus.some((s) => s.availability !== false),
  }
}

/* ------------------------------------------------------------------ */
/* Lots (packs)                                                        */
/* ------------------------------------------------------------------ */

interface PackEnrichment {
  packs: { quantity: number; unitFactor: number }[]
}

/**
 * Le lot officiel vient du JSON (itemQuantity). Les autres lots éventuels
 * viennent de data/enrichment/packs.json et sont marqués `official: false`.
 */
function buildPacks(slug: string, packQuantity: number): Pack[] {
  const official: Pack = { quantity: packQuantity, unitFactor: 1, official: true }
  const extra = (packsEnrichment as Record<string, PackEnrichment | string>)[slug]
  if (!extra || typeof extra === 'string') return packQuantity > 1 ? [official] : []
  const simulated = extra.packs.map((p) => ({ ...p, official: false }))
  return [official, ...simulated].sort((a, b) => a.quantity - b.quantity)
}

/* ------------------------------------------------------------------ */
/* Avis (toujours SIMULÉS : les JSON officiels n'ont que note + nombre) */
/* ------------------------------------------------------------------ */

function normalizeReviews(slug: string, raw: RawProduct): Review[] {
  const fromEnrichment = (reviewsEnrichment as unknown as Record<string, RawReview[] | string>)[slug]
  const list = raw._simulatedReviews ?? (Array.isArray(fromEnrichment) ? fromEnrichment : [])
  return list.map((r) => ({ ...r, simulated: true }))
}

/* ------------------------------------------------------------------ */
/* normalize() : JSON Decathlon brut -> Product                        */
/* ------------------------------------------------------------------ */

export function normalize(slug: string, raw: RawProduct): Product {
  const models = (raw.models ?? []).map(normalizeModel)
  // On place en premier les coloris disponibles
  models.sort((a, b) => Number(b.available) - Number(a.available))

  const features: Feature[] = (raw.functionalities ?? []).map((f) => ({
    title: sentenceCase(f.functionalityTitle),
    text: f.functionalityValue.trim(),
  }))

  const benefits: LabeledValue[] = (raw.productBenefits ?? []).map((b) => ({
    label: sentenceCase(b.productBenefitLabel),
    value: b.productBenefitValue.trim(),
  }))

  // Caractéristiques : on regroupe les doublons et on retire les "non concerné"
  const structuration = raw.structurationValues ?? []
  const practiceLevels = structuration
    .filter((s) => s.structurationTypeLabel === 'niveau de pratique')
    .map((s) => s.structurationValueLabel.trim())
  const attrMap = new Map<string, string[]>()
  for (const s of structuration) {
    if (s.structurationTypeLabel === 'niveau de pratique') continue
    if (/non concern/i.test(s.structurationValueLabel)) continue
    const label = sentenceCase(s.structurationTypeLabel)
    attrMap.set(label, [...(attrMap.get(label) ?? []), s.structurationValueLabel.trim()])
  }
  const attributes = [...attrMap.entries()].map(([label, values]) => ({ label, value: values.join(', ') }))

  // Garantie : "2\nGarantie à vie pour le cadre…" -> 2 ans + texte
  const [guaranteeFirst, ...guaranteeRest] = (raw.guarantee ?? '').split('\n')
  const guaranteeYears = Number.parseInt(guaranteeFirst, 10)

  // Quantité par article (lot de 3 paires…)
  const firstSku = raw.models?.flatMap((m) => m.skus ?? [])[0]
  const packQuantity = firstSku?.itemQuantity ?? 1

  // "lot de 3 paires" -> "paire"
  const packing = attributes.find((a) => /conditionnement/i.test(a.label))?.value ?? ''
  const packUnit = /lot de \d+\s+([a-zà-ÿ]+)/i.exec(packing)?.[1]?.replace(/s$/, '') ?? 'unité'

  const knownSizes =[...new Set(models.flatMap((m) => m.sizes.map((s) => s.label)))]
  const climate = Number.parseFloat(raw.climateImpactKgCO2e?.total ?? '')
  const firstModel = raw.models?.[0]

  return {
    slug,
    id: raw.supermodelId,
    title: raw.webLabel,
    brand: raw.brandLabel ?? 'DECATHLON',
    nature: raw.natureLabel ?? '',
    category: raw.productNatureGroupLevel2?.label ?? '',
    universe: raw.productNatureGroupLevel1?.label ?? '',
    catchline: raw.catchline?.trim() ?? '',
    designedFor: raw.designedFor?.trim() ?? '',
    description: stripHtml(raw.description),
    models,
    packQuantity,
    packUnit,
    packs: buildPacks(slug, packQuantity),
    features,
    benefits,
    attributes,
    practiceLevels,
    sports: (raw.sports ?? []).map((s) => s.sportLabel),
    sizeTable: extractSizeTable(features, knownSizes),
    care: [...new Set([...(raw.careInstructions ?? []).map((c) => c.name), ...(raw.maintenanceAdv ?? '').split('\n')])]
      .map((c) => c.trim())
      .filter(Boolean),
    careSymbols: (raw.careSymbols ?? []).map((c) => c.careSymbolLabel),
    storage: nonEmpty(raw.storageAdv),
    guaranteeYears: Number.isNaN(guaranteeYears) ? null : guaranteeYears,
    guaranteeText: nonEmpty(guaranteeRest.join('\n')),
    labTests: nonEmpty(raw.labTests),
    usageRestriction: nonEmpty(raw.usageRestriction),
    weight: nonEmpty(raw.communicationWeight),
    rating: raw.reviews?.notation ?? null,
    reviewCount: raw.reviews?.count ?? 0,
    climateKgCO2e: Number.isNaN(climate) ? null : climate,
    noticeUrl: nonEmpty(raw.notice),
    sparePartsUrl: firstModel?.sparePartsUrl && !raw._demo ? DECATHLON_BASE_URL + firstModel.sparePartsUrl : null,
    // Lien vers la vraie fiche decathlon.fr (présent pour les produits réels, même enrichis)
    productUrl: raw.url ? DECATHLON_BASE_URL + raw.url : null,
    reviews: normalizeReviews(slug, raw),
    demoNotice: nonEmpty(raw._demo),
  }
}

/* ------------------------------------------------------------------ */
/* Lecture du dossier data/products                                    */
/* ------------------------------------------------------------------ */

let cache: Product[] | null = null

export function getAllProducts(): Product[] {
  // En dev, on relit le dossier à chaque requête : un JSON ajouté/modifié apparaît sans redémarrer
  if (cache && process.env.NODE_ENV === 'production') return cache
  const files = fs.readdirSync(PRODUCTS_DIR).filter((f) => f.endsWith('.json'))
  cache = files.map((file) => {
    const raw = JSON.parse(fs.readFileSync(path.join(PRODUCTS_DIR, file), 'utf-8')) as RawProduct
    return normalize(file.replace(/\.json$/, ''), raw)
  })
  return cache
}

export function getProduct(slug: string): Product | undefined {
  return getAllProducts().find((p) => p.slug === slug)
}
