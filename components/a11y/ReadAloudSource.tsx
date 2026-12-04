'use client'

/**
 * Déclare le texte "lisible" de la page courante (une fiche produit).
 * Quand on quitte la page, la lecture s'arrête et la source est retirée.
 */
import { useEffect } from 'react'
import { speechStore } from '@/lib/speech'

export default function ReadAloudSource({ id, title, text }: { id: string; title: string; text: string }) {
  useEffect(() => {
    speechStore.setSource({ id, title, text })
    return () => speechStore.clearSource(id)
  }, [id, title, text])
  return null
}
