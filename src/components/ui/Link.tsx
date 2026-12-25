import NextLink from 'next/link'
import type { ComponentProps } from 'react'

// Link del sito, senza precaricamento. next/link scarica in anticipo ogni pagina
// collegata che compare sullo schermo: su /eventi erano 67 richieste e 470 KB a
// visita, quasi tutte per schede mai aperte (misurato il 25/12/2026). Su Netlify
// banda e richieste consumano i crediti mensili. Usare questo, non next/link.
export default function Link({ prefetch = false, ...props }: ComponentProps<typeof NextLink>) {
  return <NextLink prefetch={prefetch} {...props} />
}
