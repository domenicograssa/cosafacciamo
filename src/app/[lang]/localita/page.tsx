import Link from '@/components/ui/Link'
import Image from 'next/image'
import { getComuni } from '@/lib/queries/geo'
import { COMUNE_IMMAGINI } from '@/data/comuni-immagini'
import { langDaParams } from '@/lib/i18n/getLang'
import { localizzaPath } from '@/lib/i18n/lang-header'

export const revalidate = 21600 // 6 ore (risparmio CPU Vercel)

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }) {
  const isEn = (await langDaParams(params)) === 'en'
  const title = isEn ? 'Towns in the provinces of Trapani and Palermo' : 'Comuni delle province di Trapani e Palermo'
  const description = isEn
    ? 'Explore events, festivals and things to do in the towns of the provinces of Trapani and Palermo: Alcamo, Marsala, San Vito Lo Capo, Castellammare del Golfo, Palermo, Cefalù, Bagheria and more.'
    : 'Esplora eventi, sagre e cose da fare nei comuni delle province di Trapani e Palermo: Alcamo, Marsala, San Vito Lo Capo, Castellammare del Golfo, Palermo, Cefalù, Bagheria e altri.'
  const url = isEn ? 'https://www.moesco.it/en/localita' : 'https://www.moesco.it/localita'
  return {
    title,
    description,
    alternates: {
      canonical: url,
      languages: { 'it': 'https://www.moesco.it/localita', 'en': 'https://www.moesco.it/en/localita' },
    },
    openGraph: { title: `${title} — Moesco`, description, url, type: 'website' },
  }
}

export default async function LocalitaIndexPage({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langDaParams(params)
  const comuni = await getComuni()
  const conFoto = comuni.filter(c => COMUNE_IMMAGINI[c.slug])
  const senzaFoto = comuni.filter(c => !COMUNE_IMMAGINI[c.slug])

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">

      <h1 className="text-2xl font-bold text-gray-900">{lang === 'en' ? 'Places' : 'Località'}</h1>
      <p className="text-sm text-gray-500 mt-1 mb-8">
        {lang === 'en'
          ? `Explore events and activities in ${comuni.length} towns across the provinces of Trapani and Palermo.`
          : `Esplora eventi e attività in ${comuni.length} comuni delle province di Trapani e Palermo.`}
      </p>

      {/* Comuni con foto */}
      {conFoto.length > 0 && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
          {conFoto.map(c => {
            const img = COMUNE_IMMAGINI[c.slug]
            return (
              <Link
                key={c.id}
                href={localizzaPath(`/localita/${c.slug}`, lang)}
                className="group relative aspect-[4/3] rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow"
              >
                <Image
                  src={img.url}
                  alt={img.alt}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                <p className="absolute bottom-3 left-4 right-4 text-white font-bold text-lg leading-tight">
                  {c.nome}
                </p>
              </Link>
            )
          })}
        </div>
      )}

      {/* Tutti gli altri comuni */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
        {senzaFoto.map(c => (
          <Link
            key={c.id}
            href={localizzaPath(`/localita/${c.slug}`, lang)}
            className="flex items-center gap-2.5 bg-white rounded-xl border border-gray-100 shadow-sm px-4 py-3 hover:shadow-md hover:border-amber-200 transition-all group"
          >
            <span className="text-lg">📍</span>
            <span className="text-sm font-semibold text-gray-800 group-hover:text-amber-600 transition-colors truncate">
              {c.nome}
            </span>
          </Link>
        ))}
      </div>
    </div>
  )
}
