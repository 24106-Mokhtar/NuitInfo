/**
 * TYPES
 * -----
 * 1. `Raw*`  : la forme des JSON Decathlon fournis (data/products/*.json).
 *              Seuls les champs réellement utilisés sont typés ; tous sont
 *              optionnels car un nouveau produit peut en omettre certains.
 * 2. `Product` : la forme "propre" utilisée par l'interface, produite par
 *              `normalize()` dans lib/products.ts.
 */

/* ------------------------------------------------------------------ */
/* 1. Données brutes Decathlon                                         */
/* ------------------------------------------------------------------ */

export interface RawSku {
  size?: string
  sizeValueLabel?: string
  price?: number
  previousPrice?: number
  discountRate?: number
  currency?: string
  itemQuantity?: number
  pricePerUnit?: number
  availability?: boolean
  informativePrices?: { value: number; type: string }[]
}

export interface RawModel {
  modelId: string
  webLabel?: string
  composition?: string
  colors?: { colorId: string; colorLabel: string; colorHexa: string }[]
  medias?: { images?: { product?: { url: string }[]; context?: { url: string }[] } }
  skus?: RawSku[]
  sparePartsUrl?: string
  url?: string
}

export interface RawProduct {
  /** Champ ajouté par nous sur les produits d'illustration (absent des JSON officiels). */
  _demo?: string
  supermodelId: string
  webLabel: string
  brandLabel?: string
  natureLabel?: string
  catchline?: string
  designedFor?: string
  description?: string
  functionalities?: { functionalityTitle: string; functionalityValue: string }[]
  productBenefits?: { productBenefitLabel: string; productBenefitValue: string }[]
  structurationValues?: { structurationTypeLabel: string; structurationValueLabel: string }[]
  productNatureGroupLevel1?: { label: string }
  productNatureGroupLevel2?: { label: string }
  sports?: { sportLabel: string }[]
  careInstructions?: { name: string }[]
  careSymbols?: { careSymbolLabel: string }[]
  maintenanceAdv?: string
  storageAdv?: string
  guarantee?: string
  labTests?: string
  usageRestriction?: string
  communicationWeight?: string
  notice?: string
  reviews?: { notation: number; count: number }
  climateImpactKgCO2e?: { total?: string }
  models?: RawModel[]
  url?: string
  /** Champ ajouté par nous : avis d'exemple SIMULÉS (absents des JSON officiels). */
  _simulatedReviews?: RawReview[]
}

export interface RawReview {
  author: string
  rating: number
  date: string
  title: string
  text: string
}

/* ------------------------------------------------------------------ */
/* 2. Produit normalisé                                                */
/* ------------------------------------------------------------------ */

export interface SizeOption {
  label: string
  available: boolean
}

export interface ProductModel {
  id: string
  label: string
  colorLabel: string
  colorHex: string
  images: string[]
  sizes: SizeOption[]
  price: number
  previousPrice: number | null
  discountRate: number | null
  composition: string | null
  available: boolean
}

export interface LabeledValue {
  label: string
  value: string
}

export interface Feature {
  title: string
  text: string
}

/** Tableau "par taille" reconstruit à partir des textes du JSON (ex. géométrie du vélo). */
export interface SizeTable {
  sizes: string[]
  rows: { label: string; values: Record<string, string> }[]
}

export interface Pack {
  quantity: number
  /** Coefficient appliqué au prix unitaire officiel (1 = prix officiel, < 1 = dégressif). */
  unitFactor: number
  /** true si le lot existe dans les données officielles, false s'il vient de data/enrichment. */
  official: boolean
}

export interface Product {
  slug: string
  id: string
  title: string
  brand: string
  nature: string
  category: string
  universe: string
  catchline: string
  designedFor: string
  description: string
  models: ProductModel[]
  /** Quantité vendue par article (ex. 3 pour un lot de 3 paires). */
  packQuantity: number
  /** Unité vendue dans un lot ("paire"), déduite de l'attribut "conditionnement". */
  packUnit: string
  packs: Pack[]
  features: Feature[]
  benefits: LabeledValue[]
  attributes: LabeledValue[]
  practiceLevels: string[]
  sports: string[]
  sizeTable: SizeTable | null
  care: string[]
  careSymbols: string[]
  storage: string | null
  guaranteeYears: number | null
  guaranteeText: string | null
  labTests: string | null
  usageRestriction: string | null
  weight: string | null
  rating: number | null
  reviewCount: number
  climateKgCO2e: number | null
  noticeUrl: string | null
  sparePartsUrl: string | null
  productUrl: string | null
  /** Texte d'avertissement si le produit est une donnée d'illustration. */
  demoNotice: string | null
  reviews: Review[]
}

export interface Review extends RawReview {
  /** Toujours true ici : les avis détaillés sont des exemples simulés. */
  simulated: boolean
}

/* ------------------------------------------------------------------ */
/* 3. Profil (choix du gabarit)                                        */
/* ------------------------------------------------------------------ */

export type ProfileId = 'quick' | 'mid' | 'technical'

export interface ProfileReason {
  label: string
  points: number
}

export interface ProductProfile {
  id: ProfileId
  score: number
  reasons: ProfileReason[]
}
