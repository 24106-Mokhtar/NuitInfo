'use client'

/**
 * Disponibilité de l'atelier (montage / entretien).
 * Les services viennent de data/enrichment/workshop.json et les créneaux sont
 * SIMULÉS de façon déterministe (même affichage à chaque visite, pas d'horloge).
 */
import { useId, useState } from 'react'
import { formatPrice } from '@/lib/pricing'
import { Info } from 'lucide-react'

export interface WorkshopService {
  id: string
  name: string
  duration: string
  price: number
  description: string
}

const DAYS = ["Aujourd'hui", 'Demain', 'Après-demain', 'Dans 3 jours', 'Dans 4 jours']
const HOURS = ['09:30', '11:00', '14:00', '15:30', '17:00']

/** Petit hash déterministe : permet de "tirer" des créneaux sans Math.random(). */
function hash(text: string): number {
  let h = 0
  for (const c of text) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return h
}

function slotsFor(serviceId: string, day: number): string[] {
  return HOURS.filter((_, i) => hash(`${serviceId}-${day}-${i}`) % 3 === 0)
}

export default function WorkshopAvailability({ services }: { services: WorkshopService[] }) {
  const [serviceId, setServiceId] = useState(services[0]?.id ?? '')
  const [booked, setBooked] = useState<string | null>(null)
  const groupId = useId()
  const service = services.find((s) => s.id === serviceId)

  if (!service) return null

  return (
    <div className="space-y-5">
      <p className="text-sm text-p-muted">
        <Info aria-hidden="true" className="mr-1.5 inline size-4 align-[-3px]" />Services et créneaux <strong>simulés</strong> pour la démonstration.
      </p>

      <fieldset>
        <legend className="mb-2 font-semibold">1. Choisissez un service</legend>
        <div className="grid gap-2 sm:grid-cols-3">
          {services.map((s) => (
            <label key={s.id} className="cursor-pointer">
              <input
                type="radio"
                name={`${groupId}-service`}
                className="peer sr-only"
                checked={s.id === serviceId}
                onChange={() => {
                  setServiceId(s.id)
                  setBooked(null)
                }}
              />
              <span className="flex h-full flex-col gap-1 rounded-p border-2 border-p-line p-3 peer-checked:border-p-accent peer-checked:bg-p-surface-2 peer-focus-visible:outline peer-focus-visible:outline-3 peer-focus-visible:outline-p-highlight">
                <span className="font-semibold">{s.name}</span>
                <span className="text-sm text-p-muted">{s.description}</span>
                <span className="mt-auto text-sm">
                  {s.duration} · {s.price === 0 ? 'offert' : formatPrice(s.price)}
                </span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2 font-semibold">2. Choisissez un créneau</legend>
        <ul className="grid gap-3 sm:grid-cols-5">
          {DAYS.map((day, d) => {
            const slots = slotsFor(service.id, d)
            return (
              <li key={day} className="rounded-p bg-p-surface-2 p-3">
                <p className="mb-2 text-sm font-semibold">{day}</p>
                {slots.length === 0 ? (
                  <p className="text-sm text-p-muted">Complet</p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {slots.map((h) => {
                      const key = `${day} à ${h}`
                      return (
                        <button
                          key={h}
                          type="button"
                          aria-pressed={booked === key}
                          aria-label={`${day} à ${h}`}
                          onClick={() => setBooked(key)}
                          className={`rounded border px-2 py-1 font-tech text-sm tabular-nums ${
                            booked === key ? 'border-p-accent bg-p-accent text-p-accent-ink' : 'border-p-line bg-p-surface hover:border-p-accent'
                          }`}
                        >
                          {h}
                        </button>
                      )
                    })}
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      </fieldset>

      <p aria-live="polite" className="min-h-6 font-semibold">
        {booked && `« ${service.name} » réservé ${booked.toLowerCase()} (simulation).`}
      </p>
    </div>
  )
}
