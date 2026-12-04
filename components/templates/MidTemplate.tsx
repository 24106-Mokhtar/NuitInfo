/**
 * GABARIT "ÉQUILIBRÉ" (profil mid)
 * Entre les deux : galerie + achat, bénéfices en cartes, détails repliables,
 * atelier seulement si un service existe pour la catégorie.
 */
import { PROFILE_COPY } from '@/lib/profile'
import Gallery from '@/components/blocks/Gallery'
import ColorPicker from '@/components/blocks/ColorPicker'
import SizeSelector from '@/components/blocks/SizeSelector'
import PriceTag from '@/components/blocks/PriceTag'
import BuyButton from '@/components/blocks/BuyButton'
import ComponentsList from '@/components/blocks/ComponentsList'
import DurabilityBadge from '@/components/blocks/DurabilityBadge'
import WorkshopAvailability from '@/components/blocks/WorkshopAvailability'
import ProfileExplainer from '@/components/blocks/ProfileExplainer'
import { DemoNotice, Rating, SpecList } from '@/components/blocks/ProductBits'
import SmartSizeGuide from '@/components/blocks/SmartSizeGuide'
import FieldScene from '@/components/blocks/FieldScene'
import AccessoryReco from '@/components/blocks/AccessoryReco'
import SecondLife from '@/components/blocks/SecondLife'
import AdaptiveDescription from '@/components/ai/AdaptiveDescription'
import { defaultLevelFor } from '@/lib/ai/types'
import type { TemplateProps } from './types'
import ReadAloudButton from '@/components/a11y/ReadAloudButton'
import { CheckCircle2, Compass } from 'lucide-react'

export default function MidTemplate({ product, profile, workshopServices }: TemplateProps) {
  const copy = PROFILE_COPY[profile.id]

  return (
    <div className="mx-auto max-w-7xl space-y-14 px-4 py-6 sm:px-6 sm:py-10">
      <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:gap-12">
        {/* Colonne gauche (ligne 1) : grande galerie */}
        <div className="min-w-0 lg:col-start-1 lg:row-start-1">
          <Gallery />
        </div>
        {/* Colonne droite : en-tête + bloc d'achat en verre, collant sur ordinateur */}
        <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
        <div className="animate-enter space-y-6 lg:sticky lg:top-32">
          <header className="space-y-4">
            <p className="flex flex-wrap items-center gap-2 text-sm font-semibold">
              <span className="font-mono text-xs uppercase tracking-[0.18em] text-p-muted">{product.brand}</span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-p-accent/40 bg-p-accent/10 px-3 py-0.5 text-p-accent">
                <Compass aria-hidden="true" className="size-4" />
                {copy.badge}
              </span>
            </p>
            <h1 className="font-heading text-h1 font-extrabold">{product.title}</h1>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <Rating product={product} />
              <ReadAloudButton />
            </div>
            <p className="text-lg leading-relaxed text-p-muted">{product.catchline}</p>
          </header>
          <div className="card space-y-6 p-6 sm:p-7">
            <ColorPicker />
            <SizeSelector />
            <PriceTag />
            <BuyButton label={copy.buyLabel} missingSizeMessage="Choisissez d'abord votre taille." />
          </div>
        </div>
        </div>
        {/* Colonne gauche (ligne 2) : guide des tailles et résistance */}
        <div className="grid min-w-0 gap-6 lg:col-start-1 lg:row-start-2 md:grid-cols-2">
          <SmartSizeGuide />
          <DurabilityBadge product={product} />
        </div>
      </div>

      <DemoNotice product={product} />

      {/* Niveau 4 : description réécrite selon le niveau du lecteur (IA ou repli) */}
      <AdaptiveDescription defaultLevel={defaultLevelFor(profile.id)} />

      <FieldScene />

      {product.benefits.length > 0 && (
        <section aria-labelledby="atouts">
          <h2 id="atouts" className="font-heading text-h2 font-extrabold">Les atouts</h2>
          <ul className="mt-4 grid gap-4 sm:grid-cols-3">
            {product.benefits.map((b) => (
              <li key={b.label} className="card glow-hover p-6" style={{ '--card-glow': 'var(--p-glow)' } as React.CSSProperties}>
                <span aria-hidden="true" className="mb-4 grid size-11 place-items-center rounded-2xl bg-p-accent/15 text-p-accent">
                  <CheckCircle2 className="size-6" />
                </span>
                <h3 className="font-semibold first-letter:uppercase">{b.label}</h3>
                <p className="mt-1 text-p-muted">{b.value}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="grid gap-8 md:grid-cols-2">
        {product.features.length > 0 && (
          <section aria-labelledby="details" className="card px-5">
            <h2 id="details" className="pt-5 font-heading text-2xl font-bold">En détail</h2>
            <ComponentsList features={product.features} openFirst={false} />
          </section>
        )}
        {product.attributes.length > 0 && (
          <section aria-labelledby="caracteristiques" className="card p-5">
            <h2 id="caracteristiques" className="font-heading text-2xl font-bold">Caractéristiques</h2>
            <SpecList items={product.attributes} />
          </section>
        )}
      </div>

      {workshopServices.length > 0 && (
        <section aria-labelledby="atelier" className="card p-5">
          <h2 id="atelier" className="mb-4 font-heading text-2xl font-bold">Atelier : réparer plutôt que racheter</h2>
          <WorkshopAvailability services={workshopServices} />
        </section>
      )}

      <AccessoryReco />
      <SecondLife hasWorkshop={workshopServices.length > 0} />

      <ProfileExplainer profile={profile} />
    </div>
  )
}
