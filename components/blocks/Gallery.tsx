'use client'

/**
 * Galerie photo du coloris sélectionné.
 * - grande photo + miniatures (vrais <button>, utilisables au clavier) ;
 * - zoom au survol (souris uniquement) qui suit le pointeur ;
 * - clic / Entrée : visionneuse plein écran (<dialog> : Échap pour fermer, ←/→ pour naviguer).
 */
import Image from 'next/image'
import { useRef, useState, type MouseEvent } from 'react'
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react'
import { useSelection } from './SelectionContext'
import ProductVisual from './ProductVisual'

export default function Gallery({ compact = false }: { compact?: boolean }) {
  const { product, model } = useSelection()
  const [index, setIndex] = useState(0)
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null)
  // La grande photo de la visionneuse n'est rendue que visionneuse ouverte (sinon conteneur de hauteur nulle)
  const [viewerOpen, setViewerOpen] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const images = model.images
  const safeIndex = Math.min(index, Math.max(0, images.length - 1))
  const current = images[safeIndex]

  if (!current) {
    return (
      <div className="card relative aspect-square overflow-hidden">
        <ProductVisual product={product} />
      </div>
    )
  }

  const thumbs = compact ? images.slice(0, 4) : images
  const alt = (i: number) => `${model.label} – photo ${i + 1} sur ${images.length}`
  const go = (delta: number) => setIndex((safeIndex + delta + images.length) % images.length)

  function onMove(e: MouseEvent<HTMLButtonElement>) {
    // Zoom uniquement avec un vrai pointeur (pas au toucher)
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return
    const r = e.currentTarget.getBoundingClientRect()
    setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 })
  }

  return (
    <div className="flex min-w-0 flex-col gap-3 lg:sticky lg:top-32 lg:self-start">
      {/* .card donne bordure/ombre ; le fond photo est posé sur un calque intérieur
          (la classe .card imposerait sinon le fond du gabarit, sombre en "technique") */}
      <div className="card relative aspect-square overflow-hidden">
        <div aria-hidden="true" className="absolute inset-0 bg-photo" />
        <button
          type="button"
          onClick={() => {
            setViewerOpen(true)
            dialog.current?.showModal()
          }}
          onMouseMove={onMove}
          onMouseLeave={() => setZoom(null)}
          aria-label={`Agrandir : ${alt(safeIndex)}`}
          className="group absolute inset-0 cursor-zoom-in overflow-hidden"
        >
          <Image
            key={current}
            src={current}
            alt={alt(safeIndex)}
            fill
            priority
            sizes="(min-width: 1024px) 50vw, 100vw"
            style={zoom ? { transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined}
            className={`animate-enter object-contain mix-blend-multiply transition-transform duration-200 ease-out ${zoom ? 'scale-[1.9]' : ''}`}
          />
          <span
            aria-hidden="true"
            className="absolute bottom-3 right-3 grid size-10 place-items-center rounded-full bg-night-900/80 text-white opacity-80 backdrop-blur transition-opacity group-hover:opacity-100"
          >
            <Maximize2 className="size-4" />
          </span>
        </button>
        {images.length > 1 && (
          <p className="pointer-events-none absolute left-3 top-3 rounded-full bg-night-900/80 px-2.5 py-1 text-caption font-bold text-white">
            {safeIndex + 1} / {images.length}
          </p>
        )}
      </div>

      {thumbs.length > 1 && (
        <ul className="no-scrollbar flex gap-2 overflow-x-auto p-1" aria-label="Choisir une photo">
          {thumbs.map((src, i) => (
            <li key={src} className="shrink-0">
              <button
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Afficher la photo ${i + 1}`}
                aria-pressed={i === safeIndex}
                className={`relative block size-16 overflow-hidden rounded-[calc(var(--p-radius)/2)] border-2 bg-photo transition-all sm:size-20 ${
                  i === safeIndex ? 'border-p-accent ring-2 ring-p-accent/30' : 'border-p-line opacity-75 hover:opacity-100'
                }`}
              >
                <Image src={src} alt="" fill sizes="80px" className="object-contain mix-blend-multiply" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {/* Visionneuse plein écran */}
      <dialog
        ref={dialog}
        onClose={() => setViewerOpen(false)}
        aria-label={`Photos : ${model.label}`}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') go(1)
          if (e.key === 'ArrowLeft') go(-1)
        }}
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
        className="fade-dialog m-auto h-[100dvh] max-h-none w-screen max-w-none bg-transparent p-0"
      >
        <div className="relative flex h-full flex-col items-center justify-center gap-4 p-4 sm:p-10" onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}>
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            aria-label="Fermer la visionneuse"
            className="absolute right-4 top-4 z-10 grid size-12 place-items-center rounded-full bg-white text-night-900 shadow-pop"
          >
            <X aria-hidden="true" className="size-6" />
          </button>
          <div className="relative aspect-square w-full max-w-[min(85vh,56rem)] overflow-hidden rounded-2xl bg-photo">
            {viewerOpen && (
              <Image key={`plein-${current}`} src={current} alt={alt(safeIndex)} fill sizes="90vw" className="page-enter object-contain mix-blend-multiply" />
            )}
          </div>
          {images.length > 1 && (
            <div className="flex items-center gap-4">
              <button type="button" onClick={() => go(-1)} aria-label="Photo précédente" className="grid size-12 place-items-center rounded-full bg-white text-night-900">
                <ChevronLeft aria-hidden="true" className="size-6" />
              </button>
              <p className="min-w-16 text-center font-bold text-white" aria-live="polite">
                {safeIndex + 1} / {images.length}
              </p>
              <button type="button" onClick={() => go(1)} aria-label="Photo suivante" className="grid size-12 place-items-center rounded-full bg-white text-night-900">
                <ChevronRight aria-hidden="true" className="size-6" />
              </button>
            </div>
          )}
        </div>
      </dialog>
    </div>
  )
}
