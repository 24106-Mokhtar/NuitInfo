/**
 * TEMPLATE SWITCHER
 * -----------------
 * Registre profil -> gabarit. Aucun test sur le nom du produit :
 * le profil est calculé par lib/profile.ts à partir des données.
 * Ajouter un gabarit = ajouter une entrée dans TEMPLATES.
 */
import type { ComponentType } from 'react'
import type { ProfileId } from '@/lib/types'
import { SelectionProvider } from '@/components/blocks/SelectionContext'
import MobileBuyBar from '@/components/blocks/MobileBuyBar'
import QuickBuyTemplate from './QuickBuyTemplate'
import MidTemplate from './MidTemplate'
import TechnicalTemplate from './TechnicalTemplate'
import type { TemplateProps } from './types'

const TEMPLATES: Record<ProfileId, ComponentType<TemplateProps>> = {
  quick: QuickBuyTemplate,
  mid: MidTemplate,
  technical: TechnicalTemplate,
}

export default function TemplateSwitcher(props: TemplateProps) {
  const Template = TEMPLATES[props.profile.id]
  return (
    <SelectionProvider product={props.product}>
      <Template {...props} />
      {/* Barre d'achat fixe sur mobile : même logique d'achat que le bouton principal */}
      <MobileBuyBar
        label="Ajouter"
        missingSizeMessage={props.profile.id === 'quick' ? "Choisis d'abord ta taille." : "Choisissez d'abord votre taille."}
      />
    </SelectionProvider>
  )
}
