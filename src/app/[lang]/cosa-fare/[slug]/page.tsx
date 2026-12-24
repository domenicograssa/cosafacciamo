import { notFound } from 'next/navigation'
import { createClient } from '@supabase/supabase-js'
import { getAttivitaBySlug, getAttivitaCorrelate } from '@/lib/queries/attivita'
import { langDaParams } from '@/lib/i18n/getLang'
import SchedaAttivita from '@/components/activities/SchedaAttivita'

const SITE_URL = 'https://www.moesco.it'

export const revalidate = 86400 // 24 ore (risparmio CPU Vercel)

// Pre-builda tutte le pagine attività al deploy, come per gli eventi
export async function generateStaticParams({ params }: { params: Promise<{ lang: string }> }) {
  const sb = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
  const { data } = await sb
    .from('attivita')
    .select('slug')
    .eq('stato', 'pubblicato')
  return (data ?? []).map(a => ({ slug: a.slug }))
}

interface Props {
  params: Promise<{ lang: string; slug: string }>
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params
  const attivita = await getAttivitaBySlug(slug)
  if (!attivita) return {}

  const lang = await langDaParams(params)
  const canonicalUrl = lang === 'en' ? `${SITE_URL}/en/cosa-fare/${slug}` : `${SITE_URL}/cosa-fare/${slug}`
  const descrizioneFallback = lang === 'en'
    ? `${attivita.titolo} in ${attivita.geoNodo.nome}. Find all the details on moesco.`
    : `${attivita.titolo} a ${attivita.geoNodo.nome}. Scopri tutti i dettagli su moesco.`

  return {
    title: `${attivita.titolo} — ${attivita.geoNodo.nome}`,
    description: attivita.descrizioneBreve ?? descrizioneFallback,
    alternates: {
      canonical: canonicalUrl,
      languages: {
        'it': `${SITE_URL}/cosa-fare/${slug}`,
        'en': `${SITE_URL}/en/cosa-fare/${slug}`,
      },
    },
    openGraph: {
      title: `${attivita.titolo} — ${attivita.geoNodo.nome}`,
      description: attivita.descrizioneBreve ?? descrizioneFallback,
      url: canonicalUrl,
      type: 'article',
      ...(attivita.immagineCopertura ? { images: [{ url: attivita.immagineCopertura, width: 1200, height: 630, alt: attivita.titolo }] } : {}),
    },
  }
}

export default async function DettaglioAttivita({ params }: Props) {
  const { slug } = await params
  const lang = await langDaParams(params)
  const attivita = await getAttivitaBySlug(slug)
  if (!attivita) notFound()

  const correlate = await getAttivitaCorrelate(attivita.id, attivita.categorie.map(c => c.id), 4)
  const paginaUrl = lang === 'en' ? `${SITE_URL}/en/cosa-fare/${slug}` : `${SITE_URL}/cosa-fare/${slug}`

  return <SchedaAttivita attivita={attivita} correlate={correlate} lang={lang} paginaUrl={paginaUrl} />
}
