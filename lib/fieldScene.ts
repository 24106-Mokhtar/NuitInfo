/**
 * MISE EN SITUATION TERRAIN
 * -------------------------
 * Catalogue de terrains. Un terrain est proposé si ses "triggers" correspondent
 * au contexte du produit (sports, nature, catégorie, textes). Pour le terrain
 * choisi, on met en avant les extraits de la fiche qui comptent vraiment là-bas.
 */
import type { Product } from './types'
import { productSnippets, type Snippet } from './text'

export interface Terrain {
  id: string
  label: string
  /** Nom de l'icône lucide-react (voir components/ui/NamedIcon) */
  icon: string
  /** Scénario affiché (une "mission" à imaginer). */
  mission: string
  triggers: RegExp
  highlights: RegExp
  sky: [string, string]
  ground: string
  night?: boolean
}

export const TERRAINS: Terrain[] = [
  {
    id: 'gravel', label: 'Chemins & gravel', icon: 'Wheat', mission: '2 h de gravel sur chemins blancs, 40 km',
    triggers: /gravel/i, highlights: /pneu|crampon|mm de section|flare|confort|vibration|chemin|polyvalent/i,
    sky: ['#ffd89b', '#f6a36b'], ground: '#c8a46a',
  },
  {
    id: 'route', label: 'Route', icon: 'Route', mission: 'Sortie de 60 km sur petites routes',
    triggers: /vélo|cycl|running/i, highlights: /rendement|légèreté|poids du vélo|vitesses|amorti|nervosit|route/i,
    sky: ['#9fd4ff', '#e6f4ff'], ground: '#6b7785',
  },
  {
    id: 'boue', label: 'Pluie & boue', icon: 'CloudRain', mission: "Sortie d'automne, chemins gras et averses",
    triggers: /gravel|vtt|tente|trek|randonn/i, highlights: /frein|disque|garde.?boue|imperméab|étanch|nettoy|boueux|humidité|sécher/i,
    sky: ['#7d8a99', '#b7c2cc'], ground: '#6e5640',
  },
  {
    id: 'bikepacking', label: 'Bikepacking', icon: 'Backpack', mission: "3 jours d'itinérance, sacoches chargées",
    triggers: /bikepacking/i, highlights: /sacoche|porte.?bagage|porte.?bidon|insert|charge|bikepacking/i,
    sky: ['#a8e6cf', '#dcedc1'], ground: '#5b8c51',
  },
  {
    id: 'rando', label: 'Randonnée & trek', icon: 'Footprints', mission: 'Trek de 3 jours en montagne',
    triggers: /randonn|trek|camping/i, highlights: /légèreté|poids|kg|montage|imperméab|absides|compression|autoportante/i,
    sky: ['#b5e0ff', '#ffffff'], ground: '#7a9a6b',
  },
  {
    id: 'court', label: 'Sur le court', icon: 'CircleDot', mission: 'Match de 1 h 30 en double, appuis rapides',
    triggers: /tennis|badminton|padel|squash/i, highlights: /bouclette|frottement|renfor|irritation|maintien|élasthanne|épouser/i,
    sky: ['#d6f0ff', '#ffffff'], ground: '#c9603c',
  },
  {
    id: 'nuit', label: "De nuit", icon: 'Moon', mission: "Retour de la Nuit de l'Info, au lever du jour",
    triggers: /vélo|cycl|running|tente|trek|randonn/i, highlights: /éclairage|réfléch|sonnette|lumi|frontale/i,
    sky: ['#0b1330', '#1c2a5c'], ground: '#1a2238', night: true,
  },
  {
    id: 'pelouse', label: 'Sur le terrain', icon: 'Goal', mission: 'Entraînement du mercredi soir, 1 h 30 de jeu',
    triggers: /football|rugby/i, highlights: /cousu|rebond|pression|toucher|résist|usure|synthétique/i,
    sky: ['#8fd3ff', '#e8f7ff'], ground: '#3f8f45',
  },
  {
    id: 'eau', label: "Sur l'eau", icon: 'Waves', mission: 'Balade de 3 h sur un lac, en famille',
    triggers: /kayak|canoë|paddle/i, highlights: /stabilit|gonfl|siège|sac|transport|chambre|sécher|eau calme/i,
    sky: ['#9be7ff', '#e0f7ff'], ground: '#2a7fb8',
  },
  {
    id: 'trail', label: 'Trail & montagne', icon: 'Mountain', mission: 'Trail de 25 km et 1 200 m de dénivelé',
    triggers: /trail|montagne|alpinisme/i, highlights: /gps|altim|baromé|navigation|cartes?|dénivel|itinéraire/i,
    sky: ['#c3e4ff', '#ffffff'], ground: '#6f7d5c',
  },
  {
    id: 'quotidien', label: 'Au quotidien', icon: 'Building2', mission: 'Une journée bien remplie, du bureau au sport',
    triggers: /./, highlights: /confort|coton|laver|lavage|polyvalen|respir|maintien/i,
    sky: ['#e0ecff', '#ffffff'], ground: '#a7b4c2',
  },
]

/**
 * Terrains pertinents pour ce produit (6 au maximum).
 * "Au quotidien" (dernier du catalogue) n'est qu'un terrain de secours :
 * il n'apparaît que si moins de 2 terrains spécifiques ont été trouvés.
 */
export function availableTerrains(product: Product): Terrain[] {
  const context = [
    product.nature, product.category, product.universe, ...product.sports,
    ...product.features.map((f) => `${f.title} ${f.text}`), product.catchline,
  ].join(' ')
  const fallback = TERRAINS[TERRAINS.length - 1]
  const specific = TERRAINS.filter((t) => t !== fallback && t.triggers.test(context))
  return (specific.length >= 2 ? specific : [...specific, fallback]).slice(0, 6)
}

/**
 * Extraits de la fiche utiles sur ce terrain (sans doublon, 4 maximum),
 * triés par nombre de mots-clés différents trouvés (les plus pertinents d'abord).
 */
export function terrainHighlights(product: Product, terrain: Terrain): Snippet[] {
  const seen = new Set<string>()
  const global = new RegExp(terrain.highlights.source, 'gi')
  const relevance = (s: Snippet) => new Set((s.text.match(global) ?? []).map((m) => m.toLowerCase())).size
  return productSnippets(product)
    .filter((s) => terrain.highlights.test(s.text))
    .filter((s) => (seen.has(s.text) ? false : (seen.add(s.text), true)))
    .sort((a, b) => relevance(b) - relevance(a))
    .slice(0, 4)
}
