/**
 * GUIDE DES TAILLES INTELLIGENT
 * -----------------------------
 * Le mode du guide est DÉTECTÉ dans les données, jamais choisi par slug :
 *  - "shoe-range" : tailles du type "35/38" (chaussettes)          -> on demande la pointure
 *  - "shoe-exact" : tailles numériques "40", "41"… (chaussures)    -> on demande la pointure
 *  - "body"       : tableau par taille avec plages "154 - 165 cm"  -> on demande taille + entrejambe
 * Chaque recommandation est livrée avec les étapes du calcul.
 */
import type { Product } from './types'

export interface RangeSize {
  size: string
  min: number
  max: number
}

export type SizeGuideMode =
  | { kind: 'shoe-range'; ranges: RangeSize[] }
  | { kind: 'shoe-exact'; sizes: number[] }
  | { kind: 'body'; ranges: RangeSize[]; smallerIfBetween: boolean }

export interface SizeAdvice {
  size: string | null
  steps: string[]
  /** Information complémentaire (ex. hauteur de selle). */
  extra?: string
  warning?: string
}

const fmt = (n: number) => n.toLocaleString('fr-FR', { maximumFractionDigits: 2 })

export function detectSizeGuide(product: Product): SizeGuideMode | null {
  const sizes = product.models[0]?.sizes.map((s) => s.label) ?? []

  // 1. Morphologie : une ligne du tableau par taille contient des plages en cm.
  //    On préfère la ligne intitulée "taille" (et non "tour de poitrine"…).
  const cmRows = (product.sizeTable?.rows ?? []).filter((r) =>
    Object.values(r.values).every((v) => /^\d+\s*-\s*\d+\s*cm$/i.test(v)),
  )
  const bodyRow = cmRows.find((r) => /taille/i.test(r.label)) ?? cmRows[0]
  if (bodyRow) {
    const ranges = Object.entries(bodyRow.values).map(([size, v]) => {
      const [min, max] = v.match(/\d+/g)!.map(Number)
      return { size, min, max }
    })
    // La fiche du vélo conseille la plus petite taille en cas d'hésitation : on le détecte
    const smallerIfBetween = product.features.some((f) => /entre 2 tailles.*plus petite/i.test(f.text.replace(/\n/g, ' ')))
    return { kind: 'body', ranges, smallerIfBetween }
  }

  // 2. Plages de pointures "35/38"
  const rangeSizes = sizes
    .map((s) => /^(\d{2})\s*\/\s*(\d{2})$/.exec(s))
    .filter((m): m is RegExpExecArray => m !== null)
  if (rangeSizes.length >= 2 && rangeSizes.length === sizes.length) {
    return { kind: 'shoe-range', ranges: rangeSizes.map((m) => ({ size: m[0], min: Number(m[1]), max: Number(m[2]) })) }
  }

  // 3. Pointures exactes "40", "41"…
  if (sizes.length >= 2 && sizes.every((s) => /^\d{2}(\.5)?$/.test(s))) {
    return { kind: 'shoe-exact', sizes: sizes.map(Number) }
  }
  return null
}

/** Pointure -> taille (chaussettes ou chaussures). */
export function adviseFromShoeSize(mode: Extract<SizeGuideMode, { kind: 'shoe-range' | 'shoe-exact' }>, shoe: number): SizeAdvice {
  if (mode.kind === 'shoe-exact') {
    const rounded = Math.ceil(shoe)
    const steps = [`Pointure saisie : ${fmt(shoe)}.`]
    if (rounded !== shoe) steps.push(`Demi-pointure : on arrondit au-dessus (${rounded}) pour laisser de la place aux orteils.`)
    const size = mode.sizes.includes(rounded) ? String(rounded) : null
    return size
      ? { size, steps: [...steps, `La taille ${size} est proposée pour ce modèle.`] }
      : { size: null, steps, warning: `La pointure ${rounded} n'est pas proposée (de ${mode.sizes[0]} à ${mode.sizes.at(-1)}).` }
  }

  const steps = [`Pointure saisie : ${fmt(shoe)}.`]
  const exact = mode.ranges.find((r) => shoe >= r.min && shoe <= r.max)
  if (exact) {
    steps.push(`${fmt(shoe)} est compris entre ${exact.min} et ${exact.max} : taille ${exact.size}.`)
    return { size: exact.size, steps }
  }
  // Demi-pointure entre deux plages (ex. 38,5) : on prend la plage supérieure
  const upper = mode.ranges.find((r) => r.min > shoe)
  if (upper && shoe > mode.ranges[0].min) {
    steps.push(`${fmt(shoe)} tombe entre deux plages : on prend la supérieure (${upper.size}) pour ne pas comprimer le pied.`)
    return { size: upper.size, steps }
  }
  return {
    size: null,
    steps,
    warning: `Pointure hors des tailles proposées (${mode.ranges[0].min} à ${mode.ranges.at(-1)!.max}).`,
  }
}

/** Taille + entrejambe -> taille de cadre, à partir des plages officielles de la fiche. */
export function adviseFromBody(mode: Extract<SizeGuideMode, { kind: 'body' }>, heightCm: number, inseamCm: number | null): SizeAdvice {
  const steps = [`Votre taille : ${heightCm} cm.`]
  const matches = mode.ranges.filter((r) => heightCm >= r.min && heightCm <= r.max)
  let size: string | null = null
  let warning: string | undefined

  if (matches.length === 1) {
    size = matches[0].size
    steps.push(`Le tableau officiel indique ${matches[0].min}–${matches[0].max} cm pour la taille ${size}.`)
  } else if (matches.length >= 2) {
    const [small, big] = matches
    steps.push(`${heightCm} cm est à la limite entre ${small.size} et ${big.size}.`)
    const ratio = inseamCm ? inseamCm / heightCm : null
    if (ratio && ratio >= 0.47) {
      size = big.size
      steps.push(`Rapport entrejambe / taille = ${fmt(ratio)} (≥ 0,47) : jambes plutôt longues, la taille ${big.size} évitera une selle trop haute.`)
    } else {
      size = small.size
      steps.push(
        mode.smallerIfBetween
          ? `La fiche conseille la plus petite taille entre deux tailles (position plus confortable et maniable) : ${small.size}.`
          : `Entre deux tailles, la plus petite est la plus maniable : ${small.size}.`,
      )
    }
  } else {
    const nearest = [...mode.ranges].sort(
      (a, b) => Math.min(Math.abs(heightCm - a.min), Math.abs(heightCm - a.max)) - Math.min(Math.abs(heightCm - b.min), Math.abs(heightCm - b.max)),
    )[0]
    size = nearest.size
    warning = `Votre taille est hors du tableau (${mode.ranges[0].min}–${mode.ranges.at(-1)!.max} cm). Taille la plus proche : ${nearest.size}, essai en magasin conseillé.`
  }

  let extra: string | undefined
  if (inseamCm) {
    const ratio = inseamCm / heightCm
    if (matches.length < 2) steps.push(`Rapport entrejambe / taille = ${fmt(ratio)} (moyenne courante : 0,45 à 0,47).`)
    const saddle = Math.round(inseamCm * 0.885 * 10) / 10
    extra = `Hauteur de selle de départ ≈ ${fmt(saddle)} cm (entrejambe × 0,885, méthode LeMond), mesurée du centre du pédalier au dessus de la selle.`
  }
  return { size, steps, extra, warning }
}
