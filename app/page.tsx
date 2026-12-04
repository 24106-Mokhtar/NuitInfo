import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, ArrowUpRight, Database, Gauge, LayoutTemplate, Sparkles } from 'lucide-react'
import { getCatalog, getSportsWithProducts } from '@/lib/catalog'
import { COMPLEXITY_OPTIONS } from '@/lib/catalogFilters'
import ProductGrid from '@/components/catalog/ProductGrid'
import SportsMarquee from '@/components/catalog/SportsMarquee'
import Reveal from '@/components/ui/Reveal'

/** Couleur de chaque gabarit (pastilles et lueurs) – mêmes accents que les fiches produit. */
const PROFILE_TONE = {
  quick: { chip: 'bg-neon text-night-950', glow: 'shadow-[0_30px_80px_-20px_rgb(198_255_61/0.55)]' },
  mid: { chip: 'bg-electric text-night-950', glow: 'shadow-[0_30px_80px_-20px_rgb(61_123_255/0.7)]' },
  technical: { chip: 'bg-orange text-night-950', glow: 'shadow-[0_30px_80px_-20px_rgb(255_122_26/0.6)]' },
} as const

/** Position et inclinaison des 3 photos flottantes du hero. */
const FLOATING = [
  'left-[4%] top-[6%] w-[52%] [--r:-6deg] [animation-delay:0s]',
  'right-[2%] top-[22%] w-[46%] [--r:5deg] [animation-delay:-2.3s]',
  'left-[22%] bottom-[2%] w-[44%] [--r:-2deg] [animation-delay:-4.6s]',
] as const

/** Accueil « Stade de nuit » : hero, bande des sports, produits du moment, concept en 3 étapes. */
export default function HomePage() {
  const catalog = getCatalog()
  const sports = getSportsWithProducts()

  // Un exemple réel par gabarit (le plus populaire) : il illustre le hero et l'étape 3
  const examples = COMPLEXITY_OPTIONS.map((o) => ({
    option: o,
    product: catalog.filter((p) => p.profile.id === o.profile && p.image).sort((a, b) => b.reviewCount - a.reviewCount)[0],
  })).filter((e) => e.product)

  // Produits du moment : les mieux notés parmi ceux qui ont au moins 200 avis
  const featured = catalog
    .filter((p) => p.rating !== null && p.reviewCount >= 200)
    .sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0) || b.reviewCount - a.reviewCount)
    .slice(0, 8)

  return (
    <>
      {/* ---------- HERO PLEIN ÉCRAN ---------- */}
      <section aria-labelledby="hero-title" className="relative overflow-hidden">
        {/* Projecteurs du stade (décor) */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="pulse-glow absolute -right-40 -top-40 size-[44rem] rounded-full bg-electric/25 blur-[120px]" />
          <div className="pulse-glow absolute -left-40 top-1/3 size-[30rem] rounded-full bg-neon/15 blur-[110px] [animation-delay:-3s]" />
          <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />
        </div>

        <div className="container-page relative grid min-h-[calc(100svh-6.5rem)] items-center gap-12 py-14 lg:grid-cols-[1.15fr_1fr] lg:py-20">
          <div>
            <p className="animate-enter inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 font-mono text-[0.7rem] font-medium uppercase tracking-[0.2em] text-muted backdrop-blur">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-neon shadow-[0_0_10px_#c6ff3d]" />
              Fiches produit caméléon
            </p>
            <h1 id="hero-title" className="animate-enter mt-6 font-display font-extrabold [animation-delay:80ms]">
              <span className="block text-hero">
                Caméléo<span aria-hidden="true" className="text-neon">.</span>
              </span>
              <span className="text-glow calm-solid mt-3 block text-h1 leading-tight">La fiche produit qui s&apos;adapte à vous.</span>
            </h1>
            <p className="animate-enter mt-6 max-w-xl text-lg leading-relaxed text-muted [animation-delay:160ms]">
              Chaque produit mérite sa propre page. {catalog.length} équipements de sport et des fiches qui changent de forme selon leurs données : achat éclair
              pour un bidon, vraie fiche de laboratoire pour un vélo gravel.
            </p>
            <div className="animate-enter mt-9 flex flex-wrap gap-3 [animation-delay:240ms]">
              <Link href="/produits" className="btn btn-neon text-base">
                Explorer le catalogue <ArrowRight aria-hidden="true" className="size-5" />
              </Link>
              <a data-secondary="" href="#concept" className="btn btn-ghost text-ink">
                Comment ça marche ?
              </a>
            </div>
            <dl data-secondary="" className="animate-enter mt-12 flex flex-wrap gap-x-10 gap-y-4 [animation-delay:320ms]">
              {[
                [catalog.length, 'produits'],
                [sports.length, 'sports'],
                [3, 'gabarits de fiche'],
              ].map(([n, label]) => (
                <div key={label} className="border-l border-white/10 pl-4">
                  <dt className="sr-only">{label}</dt>
                  <dd>
                    <span className="block font-mono text-3xl font-bold text-ink">{String(n).padStart(2, '0')}</span>
                    <span className="text-sm text-muted">{label}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Composition : 3 vraies photos qui flottent, une par gabarit */}
          <ul data-secondary="" aria-label="Un exemple par gabarit" className="relative mx-auto aspect-[1/1.05] w-full max-w-xl">
            {examples.map(({ option, product }, i) => {
              const tone = PROFILE_TONE[option.profile]
              return (
                <li key={option.value} className={`float absolute ${FLOATING[i]}`}>
                  <Link
                    href={`/produits/${product.slug}`}
                    className={`group block rounded-[28px] border border-white/10 bg-white/[0.06] p-2.5 backdrop-blur-xl transition-transform duration-500 hover:scale-[1.03] ${tone.glow}`}
                  >
                    <span className="relative block aspect-square overflow-hidden rounded-[20px] bg-photo">
                      <Image
                        src={product.image ?? ''}
                        alt=""
                        fill
                        loading={i === 0 ? 'eager' : 'lazy'}
                        fetchPriority={i === 0 ? 'high' : 'auto'}
                        sizes="(min-width: 1024px) 22vw, 45vw"
                        className="object-contain p-3 mix-blend-multiply transition-transform duration-700 group-hover:scale-110"
                      />
                    </span>
                    <span className="flex items-center justify-between gap-2 px-1.5 pb-0.5 pt-2.5 text-caption">
                      <span className="truncate font-semibold text-ink">{product.title}</span>
                      <span className={`shrink-0 rounded-full px-2 py-0.5 font-bold ${tone.chip}`}>{option.label}</span>
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      </section>

      {/* ---------- BANDE DES SPORTS ---------- */}
      <section aria-labelledby="sports-title" className="pt-[var(--section-space)]">
        <Reveal className="container-page flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Par où commencer ?</p>
            <h2 id="sports-title" className="mt-3 font-display text-h2 font-extrabold">Choisissez votre terrain</h2>
          </div>
        </Reveal>
        <Reveal delay={100}>
          <SportsMarquee
            sports={sports.map(({ sport, count, cover }) => ({
              slug: sport.slug,
              label: sport.label,
              tagline: sport.tagline,
              count,
              cover,
            }))}
          />
        </Reveal>
      </section>

      {/* ---------- PRODUITS DU MOMENT ---------- */}
      <section aria-labelledby="moment-title" className="container-page py-[var(--section-space)]">
        <Reveal className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Les mieux notés</p>
            <h2 id="moment-title" className="mt-3 font-display text-h2 font-extrabold">Produits du moment</h2>
          </div>
          <Link
            href="/produits?tri=note"
            className="group inline-flex items-center gap-1.5 rounded-full border border-line px-4 py-2 font-semibold transition-colors hover:border-accent hover:text-accent"
          >
            Voir tout le classement <ArrowUpRight aria-hidden="true" className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </Reveal>
        <Reveal>
          <ProductGrid items={featured} headingLevel="h3" />
        </Reveal>
      </section>

      {/* ---------- COMMENT MARCHE LE CAMÉLÉON ---------- */}
      <section data-secondary="" id="concept" aria-labelledby="concept-title" className="container-page pb-[var(--section-space)]">
        <Reveal className="max-w-3xl">
          <p className="eyebrow">Pour le jury</p>
          <h2 id="concept-title" className="mt-3 font-display text-h2 font-extrabold">
            Comment marche <span className="text-glow">le caméléon</span>
          </h2>
          <p className="mt-4 max-w-2xl text-lg text-muted">
            Aucun gabarit n&apos;est choisi d&apos;après le nom du produit : tout part de ses données.
          </p>
        </Reveal>

        <ol className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-3">
          <Reveal as="li" className="glass relative overflow-hidden rounded-[24px] p-7">
            <Step n={1} icon={<Database aria-hidden="true" className="size-6" />} title="On lit les données">
              Prix, nombre de caractéristiques, tableau des tailles, notice, niveau de pratique, vente en lot…
            </Step>
            <pre aria-hidden="true" className="mt-6 overflow-hidden rounded-2xl border border-white/[0.06] bg-night-950 p-4 font-mono text-[0.75rem] leading-relaxed text-white/80">
              <span className="text-white/40">{'{'}</span>{'\n'}
              {'  '}<span className="text-[#7fb2ff]">&quot;price&quot;</span>: <span className="text-neon">1149.99</span>,{'\n'}
              {'  '}<span className="text-[#7fb2ff]">&quot;functionalities&quot;</span>: <span className="text-neon">12</span>,{'\n'}
              {'  '}<span className="text-[#7fb2ff]">&quot;sizeTable&quot;</span>: <span className="text-orange">true</span>{'\n'}
              <span className="text-white/40">{'}'}</span>
            </pre>
          </Reveal>

          <Reveal as="li" delay={120} className="glass relative overflow-hidden rounded-[24px] p-7">
            <Step n={2} icon={<Gauge aria-hidden="true" className="size-6" />} title="On calcule un score">
              Chaque critère ajoute ou retire des points. Le score est expliqué sur chaque fiche.
            </Step>
            <div aria-hidden="true" className="mt-6 space-y-3">
              {[
                ['Prix', 'w-3/5', '+2'],
                ['Caractéristiques', 'w-4/5', '+2'],
                ['Tailles', 'w-2/5', '+2'],
              ].map(([label, w, pts]) => (
                <div key={label} className="grid grid-cols-[7.5rem_1fr_2rem] items-center gap-3 font-mono text-caption text-muted">
                  <span>{label}</span>
                  <span className="h-1.5 rounded-full bg-white/[0.08]">
                    <span className={`block h-1.5 rounded-full bg-gradient-to-r from-electric to-neon shadow-[0_0_12px_rgb(198_255_61/0.5)] ${w}`} />
                  </span>
                  <span className="text-right text-ink">{pts}</span>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal as="li" delay={240} className="glass relative overflow-hidden rounded-[24px] p-7">
            <Step n={3} icon={<LayoutTemplate aria-hidden="true" className="size-6" />} title="La fiche change de forme">
              Trois gabarits, trois personnalités. Essayez-les :
            </Step>
            <ul className="mt-6 space-y-2">
              {examples.map(({ option, product }) => (
                <li key={option.value}>
                  <Link
                    href={`/produits/${product.slug}`}
                    className="flex items-center gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.03] p-2 pr-3 transition-colors hover:border-accent/60"
                  >
                    <span className="relative size-11 shrink-0 overflow-hidden rounded-xl bg-photo">
                      <Image src={product.image ?? ''} alt="" fill sizes="44px" className="object-contain mix-blend-multiply" />
                    </span>
                    <span className="min-w-0 flex-1 truncate text-sm font-semibold">{product.title}</span>
                    <span className={`shrink-0 rounded-full px-2 py-0.5 text-caption font-bold ${PROFILE_TONE[option.profile].chip}`}>
                      {option.label}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </Reveal>
        </ol>

        {/* Bandeau final */}
        <Reveal className="relative mt-16 overflow-hidden rounded-[28px] border border-white/10 bg-gradient-to-br from-electric/25 via-night-900 to-neon/10 p-8 sm:p-12">
          <div aria-hidden="true" className="absolute -right-24 -top-24 size-72 rounded-full bg-neon/20 blur-[90px]" />
          <div className="relative flex flex-wrap items-center justify-between gap-6">
            <div className="max-w-xl">
              <p className="flex items-center gap-2 font-mono text-caption uppercase tracking-[0.2em] text-neon">
                <Sparkles aria-hidden="true" className="size-4" /> Niveau 4 · IA contextuelle
              </p>
              <p className="mt-3 font-display text-h3 font-bold text-white sm:text-2xl">
                Débutant ou expert ? Sur chaque fiche, la description se réécrit pour vous.
              </p>
            </div>
            <Link href="/produits/velo" className="btn btn-neon">
              Essayer sur le vélo gravel <ArrowRight aria-hidden="true" className="size-5" />
            </Link>
          </div>
        </Reveal>
      </section>
    </>
  )
}

/** En-tête d'une étape : grand numéro monospace, icône néon, titre et texte. */
function Step({ n, icon, title, children }: { n: number; icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <>
      <span aria-hidden="true" className="absolute right-6 top-5 font-mono text-5xl font-bold text-white/[0.07]">
        {String(n).padStart(2, '0')}
      </span>
      <span className="grid size-12 place-items-center rounded-2xl bg-neon text-night-950 shadow-[0_0_30px_-4px_rgb(198_255_61/0.6)]">
        {icon}
      </span>
      <h3 className="mt-5 font-display text-h3 font-bold">{title}</h3>
      <p className="mt-2 text-muted">{children}</p>
    </>
  )
}
