import type { Metadata } from 'next'
import HomepageClient from '@/components/home/HomepageClient'
import { getEventiCapodanno, getEventiHome, getEventiInEvidenza, getEventiNatale, getNumeroEventiSettimana } from '@/lib/queries/eventi'
import { getCategorie } from '@/lib/queries/categorie'
import { getComuni } from '@/lib/queries/geo'
import { langDaParams } from '@/lib/i18n/getLang'

export const revalidate = 3600 // 1 ora: approvazioni e modifiche dal pannello la aggiornano subito

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const lang = await langDaParams(params)
  const isEn = lang === 'en'
  const title = isEn
    ? 'Moesco — Events and things to do in Trapani and Palermo, Sicily'
    : 'Moesco — Eventi e sagre nelle province di Trapani e Palermo'
  const description = isEn
    ? 'Discover events, festivals, concerts, theatre and markets happening today and in the coming days across the provinces of Trapani and Palermo, Sicily.'
    : 'Scopri eventi, sagre, concerti, festival, teatro, mercatini e cose da fare oggi e nei prossimi giorni nelle province di Trapani e Palermo.'
  const url = isEn ? 'https://www.moesco.it/en' : 'https://www.moesco.it'

  return {
    title,
    description,
    alternates: {
      canonical: url,
      languages: { 'it': 'https://www.moesco.it', 'en': 'https://www.moesco.it/en' },
    },
    openGraph: { title, description, url, type: 'website' },
  }
}

export default async function Homepage({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langDaParams(params)
  const [eventiOggi, categorie, comuni, articoliInEvidenza, eventiNatale, eventiCapodanno, eventiSettimana] = await Promise.all([
    getEventiHome(10, lang),
    getCategorie(lang),
    getComuni(),
    getEventiInEvidenza(3, lang),
    getEventiNatale(8, lang),
    getEventiCapodanno(lang),
    getNumeroEventiSettimana(),
  ])

  return (
    <HomepageClient
      eventiOggi={eventiOggi}
      categorie={categorie}
      comuni={comuni}
      articoliInEvidenza={articoliInEvidenza}
      eventiNatale={eventiNatale}
      eventiCapodanno={eventiCapodanno}
      eventiSettimana={eventiSettimana}
    />
  )
}
