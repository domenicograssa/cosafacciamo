import AttivitaList from '@/components/activities/AttivitaList'
import { getAttivita } from '@/lib/queries/attivita'
import { getCategorie } from '@/lib/queries/categorie'
import { getComuni } from '@/lib/queries/geo'
import { langDaParams } from '@/lib/i18n/getLang'

export const revalidate = 21600 // 6 ore (risparmio CPU Vercel)

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langDaParams(params)
  return lang === 'en'
    ? {
        title: 'Experiences — moesco',
        description: 'Snorkeling, cooking classes, boat trips, excursions: experiences to live in and around the province of Trapani.',
      }
    : {
        title: 'Esperienze — moesco',
        description: 'Snorkeling, corsi di cucina, giri in barca, escursioni: le esperienze da vivere nella provincia di Trapani e dintorni.',
      }
}

export default async function CosaFarePage({ params }: { params: Promise<{ lang: string }> }) {
  const [attivita, categorie, comuni] = await Promise.all([
    getAttivita(),
    getCategorie(),
    getComuni(),
  ])

  // Da novembre a marzo in cima compare «Da fare in inverno» (dal 8/12/2026).
  // Il mese si calcola quando la pagina viene rigenerata (ogni ora): non la rende dinamica.
  const mese = Number(new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/Rome', month: 'numeric' }))
  const stagioneInvernale = mese >= 11 || mese <= 3

  return (
    <AttivitaList
      attivita={attivita}
      categorie={categorie}
      comuni={comuni}
      mostraInverno={stagioneInvernale}
    />
  )
}
