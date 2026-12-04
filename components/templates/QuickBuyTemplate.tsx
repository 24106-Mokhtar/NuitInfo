/**
 * GABARIT "SIMPLE & MALIN" (profil quick)
 * Page courte et visuelle, ton léger (tutoiement), vert néon, formes très rondes,
 * grosse photo, gros bouton : tout pour acheter en 1 clic (lot, coloris, taille, prix).
 * Mise en page : grande galerie à gauche, bloc d'achat en verre collant à droite.
 */
import { Dumbbell, Smile, Sparkles, Target, UserRound, Zap } from 'lucide-react'
import { PROFILE_COPY } from '@/lib/profile'
import Gallery from '@/components/blocks/Gallery'
import ColorPicker from '@/components/blocks/ColorPicker'
import PackSelector from '@/components/blocks/PackSelector'
import SizeSelector from '@/components/blocks/SizeSelector'
import PriceTag from '@/components/blocks/PriceTag'
import BuyButton from '@/components/blocks/BuyButton'
import DurabilityBadge from '@/components/blocks/DurabilityBadge'
import ProfileExplainer from '@/components/blocks/ProfileExplainer'
import { DemoNotice, Rating } from '@/components/blocks/ProductBits'
import SmartSizeGuide from '@/components/blocks/SmartSizeGuide'
import FieldScene from '@/components/blocks/FieldScene'
import AccessoryReco from '@/components/blocks/AccessoryReco'
import SecondLife from '@/components/blocks/SecondLife'
import AdaptiveDescription from '@/components/ai/AdaptiveDescription'
import { defaultLevelFor } from '@/lib/ai/types'
import type { TemplateProps } from './types'
import ReadAloudButton from '@/components/a11y/ReadAloudButton'

const BENEFIT_ICONS = [Dumbbell, Smile, Target, Sparkles]

export default function QuickBuyTemplate({ product, profile, workshopServices }: TemplateProps) {
  const copy = PROFILE_COPY[profile.id]
  // Ton "fun" : première phrase de l'accroche officielle, sans réécriture
  const hook = product.catchline.split('\n')[0]

  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-6 sm:px-6 sm:py-10">
      <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:gap-12">
        {/* Colonne gauche (ligne 1) : grande galerie */}
        <div className="min-w-0 lg:col-start-1 lg:row-start-1">
          <Gallery compact />
        </div>

        {/* Colonne droite : en-tête + bloc d'achat en verre, collant sur ordinateur */}
        <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <div className="animate-enter space-y-6 lg:sticky lg:top-32">
          <header className="space-y-4">
            <p className="inline-flex -rotate-2 items-center gap-1.5 rounded-full bg-p-highlight px-4 py-1.5 text-sm font-extrabold text-night-950 shadow-[0_0_30px_-4px_var(--p-glow)]">
              <Zap aria-hidden="true" className="size-4 fill-current" />
              {copy.badge}
            </p>
            <h1 className="font-heading text-h1 font-extrabold">{product.title}</h1>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <Rating product={product} />
              <ReadAloudButton />
            </div>
            <p className="text-lg text-p-muted">{hook}</p>
          </header>

          <div className="card space-y-6 p-6 sm:p-7">
            <PackSelector unitNoun={product.packUnit} />
            <ColorPicker />
            <SizeSelector legend="Ta taille" />
            <PriceTag size="xl" />
            <BuyButton label={copy.buyLabel} missingSizeMessage="Oups ! Choisis d'abord ta taille." />
          </div>
          </div>
        </div>

        {/* Colonne gauche (ligne 2) : bénéfices en bulles, guide des tailles, résistance */}
        <div className="min-w-0 space-y-6 lg:col-start-1 lg:row-start-2">

          {/* Les 3 bénéfices officiels, en version "bulle" */}
          {product.benefits.length > 0 && (
            <ul className="grid gap-3 sm:grid-cols-3" aria-label="En bref">
              {product.benefits.slice(0, 3).map((b, i) => {
                const Icon = BENEFIT_ICONS[i]
                return (
                  <li key={b.label} className="wiggle-on-hover card p-4 text-sm">
                    <span aria-hidden="true" className="mb-3 grid size-10 place-items-center rounded-full bg-p-accent text-p-accent-ink shadow-[0_0_24px_-4px_var(--p-glow)]">
                      <Icon className="size-5" />
                    </span>
                    <strong className="block first-letter:uppercase">{b.label}</strong>
                    {b.value}
                  </li>
                )
              })}
            </ul>
          )}

          <SmartSizeGuide tone="tu" />
          <DurabilityBadge product={product} title="Ça tient la route ?" />
        </div>
      </div>

      <DemoNotice product={product} />

      {/* Niveau 4 : description réécrite selon le niveau du lecteur (IA ou repli) */}
      <AdaptiveDescription defaultLevel={defaultLevelFor(profile.id)} />

      {product.designedFor && (
        <section aria-labelledby="pour-qui" className="card flex gap-4 p-5 sm:p-6">
          <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-full bg-p-highlight text-night-950">
            <UserRound className="size-6" />
          </span>
          <div>
            <h2 id="pour-qui" className="font-heading text-2xl font-bold">C&apos;est pour qui ?</h2>
            <p className="mt-1 first-letter:uppercase">{product.designedFor}</p>
          </div>
        </section>
      )}

      <FieldScene title="Tu les sors où ?" />
      <AccessoryReco title="Le combo parfait" limit={3} />
      <SecondLife hasWorkshop={workshopServices.length > 0} />

      <ProfileExplainer profile={profile} />
    </div>
  )
}
