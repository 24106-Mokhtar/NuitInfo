'use client'

/**
 * BARRE D'ACCESSIBILITÉ
 * Bouton dans l'en-tête (raccourci Alt+Maj+A) qui ouvre un panneau :
 *  - Lecture épurée (anti-surcharge cognitive) ;
 *  - Lecture vocale de la fiche ;
 *  - Taille du texte, interlignage, police adaptée à la dyslexie ;
 *  - Réduction des animations.
 * Panneau non modal : Échap ou clic à l'extérieur le ferme, le focus revient au bouton.
 */
import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { Accessibility, AArrowDown, AArrowUp, RotateCcw, X } from 'lucide-react'
import { FONT_STEPS, prefsStore, SPEECH_RATES, type LineSpacing } from '@/lib/userPrefs'
import { usePrefs, useSystemReducedMotion } from './hooks'
import ReadAloudButton from './ReadAloudButton'

const LINE_OPTIONS: { value: LineSpacing; label: string }[] = [
  { value: 'normal', label: 'Normal' },
  { value: 'large', label: 'Aéré' },
  { value: 'xl', label: 'Très aéré' },
]
const RATE_LABELS: Record<number, string> = { 0.8: 'Lente', 1: 'Normale', 1.2: 'Rapide' }

export default function A11yToolbar() {
  const prefs = usePrefs()
  const systemReduced = useSystemReducedMotion()
  const [open, setOpen] = useState(false)
  const button = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const titleId = useId()

  // Raccourci clavier global Alt+Maj+A
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey && e.shiftKey && e.code === 'KeyA') {
        e.preventDefault()
        setOpen((o) => !o)
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  // À l'ouverture : focus sur le panneau ; Échap / clic extérieur : fermeture
  useEffect(() => {
    if (!open) return
    panel.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        button.current?.focus()
      }
    }
    const onPointer = (e: PointerEvent) => {
      const target = e.target as Node
      if (!panel.current?.contains(target) && !button.current?.contains(target)) setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointer)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointer)
    }
  }, [open])

  const activeCount =
    Number(prefs.calm) + Number(prefs.reduceMotion) + Number(prefs.fontStep > 0) + Number(prefs.lineSpacing !== 'normal') + Number(prefs.dyslexia)

  return (
    <>
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls="panneau-accessibilite"
        aria-keyshortcuts="Alt+Shift+A"
        onClick={() => setOpen((o) => !o)}
        title="Accessibilité (Alt+Maj+A)"
        className={`relative grid size-10 place-items-center rounded-full text-white transition-colors hover:bg-white/15 ${open ? 'bg-white/15' : ''}`}
      >
        <Accessibility aria-hidden="true" className="size-5" />
        <span className="sr-only">Accessibilité</span>
        {activeCount > 0 && (
          <span className="absolute -right-0.5 -top-0.5 grid min-w-5 place-items-center rounded-full bg-electric px-1 text-[0.7rem] font-black text-night-950">
            <span className="sr-only"> : </span>
            {activeCount}
            <span className="sr-only"> réglage{activeCount > 1 ? 's' : ''} actif{activeCount > 1 ? 's' : ''}</span>
          </span>
        )}
      </button>

      <div
        ref={panel}
        id="panneau-accessibilite"
        role="dialog"
        aria-modal="false"
        aria-labelledby={titleId}
        tabIndex={-1}
        hidden={!open}
        className="page-enter absolute inset-x-2 top-full z-50 mt-2 max-h-[calc(100dvh-6rem)] overflow-y-auto sm:left-auto sm:right-4 sm:w-[min(24rem,calc(100%-2rem))] rounded-card border border-line bg-surface-solid/95 p-5 text-ink shadow-pop backdrop-blur-xl focus:outline-none"
      >
        <div className="mb-4 flex items-center justify-between gap-2">
          <h2 id={titleId} className="flex items-center gap-2 font-display text-lg font-extrabold">
            <Accessibility aria-hidden="true" className="size-5 text-accent" />
            Accessibilité
          </h2>
          <button
            type="button"
            onClick={() => {
              setOpen(false)
              button.current?.focus()
            }}
            aria-label="Fermer le panneau d'accessibilité"
            className="grid size-9 place-items-center rounded-full hover:bg-surface-2"
          >
            <X aria-hidden="true" className="size-5" />
          </button>
        </div>

        <div className="space-y-5">
          <Switch
            checked={prefs.calm}
            onChange={(calm) => prefsStore.update({ calm })}
            label="Lecture épurée"
            hint="Masque les contenus secondaires, les décors et les animations."
          />

          <Group title="Lecture vocale">
            <ReadAloudButton variant="toolbar" />
            <fieldset className="mt-3">
              <legend className="mb-1.5 text-sm text-muted">Vitesse</legend>
              <Pills
                name="vitesse-voix"
                value={String(prefs.speechRate)}
                options={SPEECH_RATES.map((r) => ({ value: String(r), label: RATE_LABELS[r] }))}
                onChange={(v) => prefsStore.update({ speechRate: Number(v) })}
              />
            </fieldset>
          </Group>

          <Group title="Taille du texte">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => prefsStore.update({ fontStep: prefs.fontStep - 1 })}
                disabled={prefs.fontStep === 0}
                aria-label="Réduire la taille du texte"
                className="grid size-11 place-items-center rounded-full border-2 border-line hover:border-accent disabled:opacity-40"
              >
                <AArrowDown aria-hidden="true" className="size-5" />
              </button>
              <output aria-live="polite" className="min-w-16 text-center font-display text-lg font-extrabold tabular-nums">
                {FONT_STEPS[prefs.fontStep].toLocaleString('fr-FR')} %
              </output>
              <button
                type="button"
                onClick={() => prefsStore.update({ fontStep: prefs.fontStep + 1 })}
                disabled={prefs.fontStep === FONT_STEPS.length - 1}
                aria-label="Agrandir la taille du texte"
                className="grid size-11 place-items-center rounded-full border-2 border-line hover:border-accent disabled:opacity-40"
              >
                <AArrowUp aria-hidden="true" className="size-5" />
              </button>
            </div>
          </Group>

          <fieldset>
            <legend className="mb-2 text-sm font-bold">Interlignage</legend>
            <Pills
              name="interlignage"
              value={prefs.lineSpacing}
              options={LINE_OPTIONS}
              onChange={(v) => prefsStore.update({ lineSpacing: v as LineSpacing })}
            />
          </fieldset>

          <Switch
            checked={prefs.dyslexia}
            onChange={(dyslexia) => prefsStore.update({ dyslexia })}
            label="Police adaptée à la dyslexie"
            hint="OpenDyslexic, lettres et mots plus espacés, sans majuscules continues."
          />

          <Switch
            checked={prefs.reduceMotion || prefs.calm || systemReduced}
            disabled={prefs.calm || systemReduced}
            onChange={(reduceMotion) => prefsStore.update({ reduceMotion })}
            label="Réduire les animations"
            hint={
              systemReduced
                ? 'Déjà activé : votre système demande moins d’animations.'
                : prefs.calm
                  ? 'Déjà activé par la lecture épurée.'
                  : 'Supprime transitions, zooms et défilements animés.'
            }
          />

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4">
            <p className="text-caption text-muted">Réglages enregistrés sur cet appareil.</p>
            <button
              type="button"
              onClick={() => prefsStore.reset()}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent underline-offset-4 hover:underline"
            >
              <RotateCcw aria-hidden="true" className="size-4" /> Réinitialiser
            </button>
          </div>
        </div>
      </div>
    </>
  )
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h3 className="mb-2 text-sm font-bold">{title}</h3>
      {children}
    </section>
  )
}

/** Interrupteur accessible (role="switch"). */
function Switch({
  checked,
  onChange,
  label,
  hint,
  disabled = false,
}: {
  checked: boolean
  onChange: (value: boolean) => void
  label: string
  hint: string
  disabled?: boolean
}) {
  const hintId = useId()
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <p className="text-sm font-bold" aria-hidden="true">{label}</p>
        <p id={hintId} className="text-caption text-muted">{hint}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        aria-describedby={hintId}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`mt-0.5 inline-flex h-7 w-12 shrink-0 items-center rounded-full border-2 p-0.5 transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
          checked ? 'border-accent bg-accent' : 'border-muted bg-surface-2'
        }`}
      >
        {/* Piste : 12 - 2×0,5 (bordure) - 2×0,5 (marge) = 10 ; pastille 5 → déplacement de 5 */}
        <span
          aria-hidden="true"
          className={`size-5 rounded-full transition-transform ${checked ? 'translate-x-5 bg-accent-ink' : 'translate-x-0 bg-muted'}`}
        />
      </button>
    </div>
  )
}

/** Groupe de boutons radio natifs présentés en pastilles. */
function Pills({
  name,
  value,
  options,
  onChange,
}: {
  name: string
  value: string
  options: { value: string; label: string }[]
  onChange: (value: string) => void
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => (
        <label key={o.value} className="cursor-pointer">
          <input type="radio" name={name} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} className="peer sr-only" />
          <span className="inline-block rounded-full border-2 border-line px-3.5 py-1.5 text-sm font-semibold transition-colors hover:border-accent peer-checked:border-accent peer-checked:bg-accent peer-checked:text-accent-ink peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--focus)]">
            {o.label}
          </span>
        </label>
      ))}
    </div>
  )
}
