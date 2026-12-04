/**
 * Icône lucide-react désignée par son nom (les données JSON / TS ne peuvent pas
 * contenir de composants React). Liste fermée : un nom inconnu affiche une médaille.
 * Remplace les anciens emoji : l'interface n'utilise que des icônes lucide-react.
 */
import {
  Backpack, BedDouble, Bike, Building2, CircleDot, CloudRain, Disc, Droplets, Dumbbell, Flashlight, Footprints, Gauge, Goal,
  HardHat, HeartPulse, LifeBuoy, Medal, Moon, Mountain, Package, Route, Scissors, Shield, Shirt, Tent, Triangle, Watch, Waves,
  Wheat, Wind, type LucideProps,
} from 'lucide-react'

const ICONS = {
  Backpack, BedDouble, Bike, Building2, CircleDot, CloudRain, Disc, Droplets, Dumbbell, Flashlight, Footprints, Gauge, Goal,
  HardHat, HeartPulse, LifeBuoy, Medal, Moon, Mountain, Package, Route, Scissors, Shield, Shirt, Tent, Triangle, Watch, Waves,
  Wheat, Wind,
} as const

export type IconName = keyof typeof ICONS

export default function NamedIcon({ name, ...props }: { name: string } & LucideProps) {
  const Icon = ICONS[name as IconName] ?? Medal
  return <Icon aria-hidden="true" {...props} />
}
