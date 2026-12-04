import type { Product, ProductProfile } from '@/lib/types'
import type { WorkshopService } from '@/components/blocks/WorkshopAvailability'

/** Props communes à tous les gabarits. */
export interface TemplateProps {
  product: Product
  profile: ProductProfile
  workshopServices: WorkshopService[]
}
