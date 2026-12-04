/**
 * GABARIT "FICHE EXPERTE" (profil technical)
 * Page riche et dense, ton expert (vouvoiement), onglets construits
 * dynamiquement selon les données réellement disponibles.
 */
import { PROFILE_COPY } from '@/lib/profile'
import Gallery from '@/components/blocks/Gallery'
import ColorPicker from '@/components/blocks/ColorPicker'
import SizeSelector from '@/components/blocks/SizeSelector'
import PriceTag from '@/components/blocks/PriceTag'
import BuyButton from '@/components/blocks/BuyButton'
import Tabs, { type TabItem } from '@/components/blocks/Tabs'
import GeometryTable from '@/components/blocks/GeometryTable'
import ComponentsList from '@/components/blocks/ComponentsList'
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
import { AlertTriangle, Scale, ShieldCheck, Wrench } from 'lucide-react'

export default function TechnicalTemplate({ product, profile, workshopServices }: TemplateProps) {
  const copy = PROFILE_COPY[profile.id]

  // Les onglets n'apparaissent que si les données existent
  const tabs: TabItem[] = [
    {
      id: 'caracteristiques',
      label: 'Caractéristiques',
      content: <SpecList items={[...product.benefits, ...product.attributes]} dense />,
    },
  ]
  if (product.sizeTable) {
    tabs.push({ id: 'geometrie', label: 'Géométrie', content: <GeometryTable table={product.sizeTable} /> })
  }
  if (product.features.length) {
    tabs.push({ id: 'composants', label: 'Composants', content: <ComponentsList features={product.features} /> })
  }
  if (workshopServices.length) {
    tabs.push({ id: 'atelier', label: 'Atelier', content: <WorkshopAvailability services={workshopServices} /> })
  }
  tabs.push({ id: 'entretien', label: 'Entretien & garantie', content: <CareAndWarranty product={product} /> })

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-6 sm:px-6 sm:py-10">
      <header className="animate-enter relative space-y-4 border-l-2 border-p-accent pl-6 shadow-[-12px_0_30px_-18px_var(--p-glow)]">
        <p className="flex flex-wrap items-center gap-3 font-mono text-xs font-medium uppercase tracking-[0.22em] text-p-accent">
          <span aria-hidden="true" className="size-1.5 animate-pulse rounded-full bg-p-accent shadow-[0_0_10px_var(--p-accent)]" />
          {product.brand} · {product.nature}
          <span className="inline-flex items-center gap-1.5 rounded border border-p-accent/50 bg-p-accent/10 px-2 py-0.5">
            <Wrench aria-hidden="true" className="size-3.5" />
            {copy.badge}
          </span>
          <span className="text-p-muted">REF {product.slug.toUpperCase()}</span>
        </p>
        <h1 className="font-heading text-h1 font-extrabold uppercase">{product.title}</h1>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <Rating product={product} />
              <ReadAloudButton />
            </div>
        <p className="max-w-3xl whitespace-pre-line text-p-muted">{product.catchline}</p>
      </header>

      {/* Bandeau de caractéristiques clés (bénéfices officiels) */}
      {product.benefits.length > 0 && (
        <ul className="grid gap-px overflow-hidden rounded-p border border-p-line bg-p-line backdrop-blur sm:grid-cols-2 lg:grid-cols-5" aria-label="Caractéristiques clés">
          {product.benefits.map((b, i) => (
            <li key={b.label} className="relative bg-night-950/90 p-4 transition-colors before:absolute before:inset-x-0 before:top-0 before:h-px before:bg-gradient-to-r before:from-transparent before:via-p-accent before:to-transparent before:opacity-0 before:transition-opacity hover:bg-night-900 hover:before:opacity-100">
              <p className="flex items-center justify-between font-mono text-[0.68rem] uppercase tracking-[0.16em] text-p-accent">
                {b.label}
                <span aria-hidden="true" className="tabular-nums text-p-muted">{String(i + 1).padStart(2, '0')}</span>
              </p>
              <p className="mt-1.5 text-sm">{b.value}</p>
            </li>
          ))}
        </ul>
      )}

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
        <Gallery />

        <aside aria-label="Configuration et achat" className="lg:sticky lg:top-32 lg:self-start">
          <div className="card space-y-6 p-6">
            <p className="flex items-center justify-between border-b border-p-line pb-3 font-mono text-[0.68rem] uppercase tracking-[0.2em] text-p-muted">
              Configurateur <span className="text-p-accent">Fiche experte</span>
            </p>
            <ColorPicker />
            <SizeSelector legend={product.sizeTable ? "Taille du cadre" : "Taille"} />
            {product.sizeTable && (
              <p className="text-sm text-p-muted">
                Besoin d&apos;aide ? Consultez l&apos;onglet <strong>Géométrie</strong> : la colonne de votre taille y est surlignée.
              </p>
            )}
            <PriceTag />
            <BuyButton label={copy.buyLabel} missingSizeMessage={product.sizeTable ? "Sélectionnez une taille de cadre pour continuer." : "Sélectionnez une taille pour continuer."} />
            <ul className="space-y-1 text-sm text-p-muted">
              {product.guaranteeText && <li className="flex gap-2"><ShieldCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-p-accent" />{product.guaranteeText}</li>}
              {product.weight && <li className="flex gap-2"><Scale aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-p-accent" />Poids annoncé : {product.weight}</li>}
              {product.usageRestriction && <li className="flex gap-2"><AlertTriangle aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-p-highlight" />{product.usageRestriction}</li>}
            </ul>
          </div>
          <div className="mt-4">
            <SmartSizeGuide />
          </div>
        </aside>
      </div>

      <DemoNotice product={product} />

      {/* Niveau 4 : description réécrite selon le niveau du lecteur (IA ou repli) */}
      <AdaptiveDescription defaultLevel={defaultLevelFor(profile.id)} />

      <FieldScene title="Sur le terrain" />

      <section aria-label="Fiche technique détaillée" className="card px-4 sm:px-6">
        <Tabs tabs={tabs} label="Fiche technique détaillée" />
      </section>

      <AccessoryReco title="Équipement recommandé" />
      <SecondLife hasWorkshop={workshopServices.length > 0} />

      <ProfileExplainer profile={profile} />
    </div>
  )
}

/** Onglet "Entretien & garantie" : uniquement des champs du JSON. */
function CareAndWarranty({ product }: { product: TemplateProps['product'] }) {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div className="space-y-3">
        <h3 className="font-heading text-xl font-bold">Entretien</h3>
        <ul className="list-disc space-y-1 pl-5">
          {product.care.map((c) => <li key={c}>{c}</li>)}
          {product.storage && <li className="whitespace-pre-line">{product.storage}</li>}
        </ul>
        {product.careSymbols.length > 0 && (
          <p className="text-sm text-p-muted">Symboles d&apos;entretien : {product.careSymbols.join(' ')}</p>
        )}
      </div>
      <div className="space-y-3">
        <h3 className="font-heading text-xl font-bold">Garantie & tests</h3>
        {product.guaranteeYears !== null && <p>Garantie : {product.guaranteeYears} ans{product.guaranteeText ? ` — ${product.guaranteeText}` : ''}</p>}
        {product.labTests && <p className="whitespace-pre-line text-sm">{product.labTests}</p>}
        {product.noticeUrl && (
          <p>
            <a href={product.noticeUrl} className="font-semibold text-p-accent underline" target="_blank" rel="noreferrer">
              Notice d&apos;utilisation (PDF, nouvel onglet)
            </a>
          </p>
        )}
      </div>
    </div>
  )
}
