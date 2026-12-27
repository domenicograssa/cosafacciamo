import { MetadataRoute } from 'next'
import { createClient } from '@supabase/supabase-js'

const BASE_URL = 'https://www.moesco.it'

export const revalidate = 86400 // 24 ore (risparmio CPU Vercel)

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const sb = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )

  // ── Pagine statiche (con alternate /en per contenuto tradotto) ────────────
  const statiche: MetadataRoute.Sitemap = [
    { url: BASE_URL,                             changeFrequency: 'daily',  priority: 1.0, lastModified: new Date(), alternates: { languages: { it: BASE_URL, en: `${BASE_URL}/en` } } },
    { url: `${BASE_URL}/eventi`,                 changeFrequency: 'daily',  priority: 0.9, lastModified: new Date(), alternates: { languages: { it: `${BASE_URL}/eventi`, en: `${BASE_URL}/en/eventi` } } },
    { url: `${BASE_URL}/localita`,               changeFrequency: 'weekly', priority: 0.7, lastModified: new Date(), alternates: { languages: { it: `${BASE_URL}/localita`, en: `${BASE_URL}/en/localita` } } },
    { url: `${BASE_URL}/cosa-fare`,              changeFrequency: 'weekly', priority: 0.7, lastModified: new Date() },
    { url: `${BASE_URL}/organizzatori`,          changeFrequency: 'weekly', priority: 0.5, lastModified: new Date() },
    { url: `${BASE_URL}/contatti`,               changeFrequency: 'yearly', priority: 0.4 },
    { url: `${BASE_URL}/privacy-policy`,         changeFrequency: 'yearly', priority: 0.3 },
    { url: `${BASE_URL}/termini-e-condizioni`,   changeFrequency: 'yearly', priority: 0.3 },
    { url: `${BASE_URL}/cookie-policy`,          changeFrequency: 'yearly', priority: 0.3 },
    { url: `${BASE_URL}/condizioni-organizzatori`, changeFrequency: 'yearly', priority: 0.2 },
  ]

  // ── Comuni (pagine /localita/[slug]) ─────────────────────────────────────
  const { data: comuni } = await sb
    .from('geo_nodi')
    .select('slug')
    .eq('tipo', 'comune')

  const comuniUrls: MetadataRoute.Sitemap = (comuni ?? []).map(c => ({
    url: `${BASE_URL}/localita/${c.slug}`,
    changeFrequency: 'weekly' as const,
    priority: 0.6,
    lastModified: new Date(),
    alternates: { languages: { it: `${BASE_URL}/localita/${c.slug}`, en: `${BASE_URL}/en/localita/${c.slug}` } },
  }))

  // ── Schede evento approvate ───────────────────────────────────────────────
  // Solo eventi in corso o futuri. Quelli passati restano online, ma fuori dalla
  // sitemap: erano la gran parte degli indirizzi e Google lasciava «rilevate ma non
  // indicizzate» 835 pagine su 905 (Search Console, 27/12/2026).
  const oggi = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Rome' })
  const { data: eventi, error } = await sb
    .from('eventi')
    .select('slug, updated_at')
    .eq('stato', 'approvato')
    .or(`data_inizio.gte.${oggi}T00:00:00,data_fine.gte.${oggi}T00:00:00`)
    .order('data_inizio', { ascending: true })

  // Meglio tenere la sitemap precedente in cache che pubblicarne una senza eventi.
  if (error) throw new Error(`sitemap: lettura eventi fallita (${error.message})`)

  const eventiUrls: MetadataRoute.Sitemap = (eventi ?? []).map(e => ({
    url: `${BASE_URL}/eventi/${e.slug}`,
    lastModified: e.updated_at ? new Date(e.updated_at) : new Date(),
    changeFrequency: 'weekly' as const,
    priority: 0.8,
    alternates: { languages: { it: `${BASE_URL}/eventi/${e.slug}`, en: `${BASE_URL}/en/eventi/${e.slug}` } },
  }))

  return [...statiche, ...comuniUrls, ...eventiUrls]
}
