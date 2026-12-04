'use client'

/**
 * Photo de carte : « vitrine » claire arrondie (#F1F3F6) dans la carte sombre, même ratio partout, object-contain.
 * - squelette animé tant que la photo n'est pas chargée ;
 * - au survol de la carte : zoom doux et 2e photo si disponible ;
 * - eager : photo principale chargée sans attendre (cartes du haut de page, image LCP).
 */
import Image from 'next/image'
import { useState, type ReactNode } from 'react'
import { ImageOff } from 'lucide-react'

export default function CardMedia({
  image,
  image2,
  eager = false,
  children,
}: {
  image: string | null
  image2: string | null
  eager?: boolean
  children?: ReactNode
}) {
  const [loaded, setLoaded] = useState(false)
  const photo = 'object-contain p-3 mix-blend-multiply transition-[opacity,transform] duration-700 ease-out'

  return (
    <div className={`relative aspect-square overflow-hidden rounded-[14px] ${loaded || !image ? 'bg-photo' : 'skeleton'}`}>
      {image ? (
        <>
          <Image
            src={image}
            alt=""
            fill
            loading={eager ? 'eager' : 'lazy'}
            sizes="(min-width: 1280px) 22vw, (min-width: 1024px) 30vw, (min-width: 640px) 45vw, 90vw"
            onLoad={() => setLoaded(true)}
            className={`${photo} group-hover:scale-[1.07] ${image2 ? 'group-hover:opacity-0 calm-keep-visible' : ''} ${loaded ? 'opacity-100' : 'opacity-0'}`}
          />
          {image2 && (
            <Image
              data-secondary=""
              src={image2}
              alt=""
              fill
              sizes="(min-width: 1280px) 22vw, (min-width: 1024px) 30vw, (min-width: 640px) 45vw, 90vw"
              className={`${photo} scale-95 opacity-0 group-hover:scale-[1.07] group-hover:opacity-100`}
            />
          )}
        </>
      ) : (
        <ImageOff aria-hidden="true" className="absolute inset-0 m-auto size-10 text-muted" />
      )}
      {children}
    </div>
  )
}
