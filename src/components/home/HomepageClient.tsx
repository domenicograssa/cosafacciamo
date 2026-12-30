'use client'

import { useState, useEffect } from 'react'
import Link from '@/components/ui/Link'
import Image from 'next/image'
import SearchBar from '@/components/ui/SearchBar'
import CategoryChip from '@/components/ui/CategoryChip'
import EventCard from '@/components/events/EventCard'
import ArticoloEvidenza from '@/components/home/ArticoloEvidenza'
import CapodannoInPiazza from '@/components/home/CapodannoInPiazza'
import { NevicataNatale } from '@/components/layout/NataleDecorazioni'
import { useLang } from '@/lib/i18n/LanguageContext'
import type { Evento, Categoria, GeoNodo } from '@/types'

const HERO_SLIDES = [
  {
    // Fonte: unsplash.com/s/photos/castellammare-del-golfo — "Coastal town with harbor at sunset"
    src: 'https://images.unsplash.com/photo-1756990901059-90f464223f3f?w=1400&q=80',
    nome: 'Castellammare del Golfo',
    slug: 'castellammare-del-golfo',
    emoji: '⛵',
  },
  {
    // Fonte: unsplash.com/s/photos/san-vito-lo-capo — "An aerial view of a beach and ocean" (Paul Sebastian Saliba)
    src: 'https://images.unsplash.com/photo-1730193488340-0af0fe404306?w=1400&q=80',
    nome: 'San Vito Lo Capo',
    slug: 'san-vito-lo-capo',
    emoji: '🏖️',
  },
  {
    // Fonte: Wikimedia Commons — Esculapio, CC BY-SA 3.0 (Castello dei Conti di Modica)
    src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Castello_di_Alcamo_0024.JPG?width=1280',
    nome: 'Alcamo',
    slug: 'alcamo',
    emoji: '🏰',
  },
  {
    // Fonte: unsplash.com/s/photos/segesta-sicily — "sun behind ruins of a temple" (Antonio Sessa)
    src: 'https://images.unsplash.com/photo-1677967062355-b951f29c66e8?w=1400&q=80',
    nome: 'Calatafimi Segesta',
    slug: 'calatafimi-segesta',
    emoji: '🏛️',
  },
]

interface Props {
  eventiOggi: Evento[]
  categorie: Categoria[]
  comuni: GeoNodo[]
  articoliInEvidenza: Evento[]
  /** Eventi delle feste: la sezione compare solo nella Christmas edition. */
  eventiNatale?: Evento[]
  /** Feste del 31 dicembre: sezione temporanea, vuota fuori periodo. */
  eventiCapodanno?: Evento[]
  /** Eventi visibili nei prossimi 7 giorni, per il titolo «Questa settimana: N eventi». */
  eventiSettimana?: number
}

// Sotto questa soglia il numero farebbe sembrare il sito vuoto: si mostra il titolo fisso.
const SOGLIA_NUMERO_EVENTI = 10

// Località mostrate nella copertina (le altre in /localita).
const LOCALITA_IN_EVIDENZA = ['trapani', 'marsala', 'erice', 'mazara-del-vallo', 'castellammare-del-golfo', 'palermo']

export default function HomepageClient({ eventiOggi, categorie, comuni, articoliInEvidenza, eventiNatale = [], eventiCapodanno = [], eventiSettimana = 0 }: Props) {
  const { t, lang, href } = useLang()
  const [slideIdx, setSlideIdx] = useState(0)

  useEffect(() => {
    const t = setInterval(() => setSlideIdx(i => (i + 1) % HERO_SLIDES.length), 5000)
    return () => clearInterval(t)
  }, [])

  const inEvidenza = eventiOggi.slice(0, 8)

  return (
    <>
      {/* ─── HERO ─────────────────────────────────────────────────────── */}
      <section className="relative min-h-[480px] flex items-center bg-gray-900 overflow-hidden">

        {/* slideshow layers */}
        <div className="absolute inset-0">
          {HERO_SLIDES.map((slide, i) => (
            <div
              key={slide.slug}
              className="absolute inset-0 transition-opacity duration-1000"
              style={{ opacity: i === slideIdx ? 1 : 0 }}
            >
              <Image
                src={slide.src}
                alt={slide.nome}
                fill
                className="object-cover opacity-50"
                priority={i === 0}
              />
            </div>
          ))}
        </div>

        {/* locality badge (top-right) */}
        <div className="absolute top-4 right-4 z-20 flex items-center gap-1.5 bg-black/40 backdrop-blur-sm rounded-full px-3 py-1.5">
          <span className="text-base leading-none">{HERO_SLIDES[slideIdx].emoji}</span>
          <span className="text-white text-xs font-semibold tracking-wide">{HERO_SLIDES[slideIdx].nome}</span>
        </div>

        {/* dot navigation (bottom-center) */}
        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
          {HERO_SLIDES.map((slide, i) => (
            <button
              key={slide.slug}
              onClick={() => setSlideIdx(i)}
              aria-label={`Vai a ${slide.nome}`}
              className={`h-2 rounded-full transition-all duration-300 ${
                i === slideIdx ? 'w-7 bg-amber-400' : 'w-2 bg-white/50 hover:bg-white/80'
              }`}
            />
          ))}
        </div>

        {/* content */}
        <div className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 w-full py-14 text-center">
          {/* Titolo con il numero di eventi della settimana (scelta di Domenico,
              8/12/2026, al posto di «che facciamo oggi?»). Il numero si aggiorna da solo
              a ogni rigenerazione della pagina; sotto soglia resta un titolo fisso. */}
          {/* Normale per il discorso, grassetto solo per il numero (scelta di Domenico, 8/12/2026). */}
          <h1 className="text-4xl sm:text-6xl font-normal text-white leading-[1.1]">
            {eventiSettimana >= SOGLIA_NUMERO_EVENTI ? (
              lang === 'en' ? (
                <>This week<br /><strong className="font-bold text-amber-400">{eventiSettimana} events</strong><br /><em className="italic text-3xl sm:text-5xl">around Trapani and Palermo</em></>
              ) : (
                <>Questa settimana<br /><strong className="font-bold text-amber-400">{eventiSettimana} eventi</strong><br /><em className="italic text-3xl sm:text-5xl">tra Trapani e Palermo</em></>
              )
            ) : (
              lang === 'en'
                ? <><strong className="font-bold">Events</strong> and things to do <em className="italic">around Trapani and Palermo</em></>
                : <><strong className="font-bold">Eventi</strong> e cose da fare <em className="italic">tra Trapani e Palermo</em></>
            )}
          </h1>
          <p className="mt-4 text-white/85 text-lg font-normal">
            {lang === 'en'
              ? 'Festivals, concerts, theatre and shows across the two provinces'
              : 'Scopri sagre, concerti e spettacoli nei comuni delle due province'}
          </p>

          <div className="mt-6">
            <SearchBar comuni={comuni} />
          </div>

          {/* Solo le località principali (prima c'erano tutti i comuni: troppo disordine);
              le altre sono a un clic, in /localita. */}
          <div className="mt-5 flex flex-wrap justify-center items-center gap-2">
            {LOCALITA_IN_EVIDENZA
              .map(slug => comuni.find(c => c.slug === slug))
              .filter((c): c is GeoNodo => !!c)
              .map(comune => (
                <Link
                  key={comune.id}
                  href={href(`/localita/${comune.slug}`)}
                  className="bg-white/15 hover:bg-white/30 backdrop-blur-sm text-white text-sm font-normal px-4 py-1.5 rounded-full ring-1 ring-white/25 transition-colors"
                >
                  {comune.nome}
                </Link>
              ))}
            <Link
              href={href('/localita')}
              className="text-sm font-semibold text-amber-300 hover:text-amber-200 px-2 py-1.5 underline-offset-4 hover:underline"
            >
              {lang === 'en' ? `All ${comuni.length} places →` : `Tutte le ${comuni.length} località →`}
            </Link>
          </div>
        </div>
      </section>

      {/* ─── CATEGORIE ────────────────────────────────────────────────── */}
      <section className="bg-white border-b border-gray-100 py-5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-1">
            {categorie.map(cat => (
              <CategoryChip
                key={cat.id}
                categoria={cat}
                href={href(`/eventi?categoria=${cat.slug}`)}
                lang={lang}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ─── CAPODANNO IN PIAZZA (temporanea, 20 dicembre – 1° gennaio) ─── */}
      <CapodannoInPiazza eventi={eventiCapodanno} />

      {/* ─── NATALE (solo Christmas edition) ──────────────────────────── */}
      {eventiNatale.length > 0 && (
        <section className="solo-natale sezione-natale relative overflow-hidden text-white">
          <NevicataNatale />
          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
              <div>
                <h2 className="text-3xl sm:text-4xl font-semibold">
                  <span aria-hidden="true">🎄 </span>{lang === 'en' ? 'Christmas around Trapani and Palermo' : 'Natale nelle province di Trapani e Palermo'}
                </h2>
                <p className="text-amber-100/90 mt-1">
                  {lang === 'en'
                    ? 'Nativity scenes, concerts, markets and New Year: the holiday events'
                    : 'Presepi viventi, concerti, mercatini e Capodanno: gli eventi delle feste'}
                </p>
              </div>
              <Link href={href('/eventi?q=natale')} className="shrink-0 rounded-full bg-amber-400 hover:bg-amber-300 text-red-900 font-bold text-sm px-5 py-2 transition-colors">
                {lang === 'en' ? 'All holiday events →' : 'Tutti gli eventi delle feste →'}
              </Link>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 text-gray-900">
              {eventiNatale.slice(0, 4).map(evento => <EventCard key={evento.id} evento={evento} />)}
            </div>
          </div>
        </section>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-14">

        {/* ─── IN PRIMO PIANO (articoli) ────────────────────────────────── */}
        {articoliInEvidenza.length > 0 && (
          <section>
            <div className="mb-5">
              <h2 className="text-3xl font-semibold text-gray-900">{t.home.featured}</h2>
              <p className="text-sm text-gray-500 mt-0.5">{t.home.featuredSubtitle}</p>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {articoliInEvidenza.map(evento => <ArticoloEvidenza key={evento.id} evento={evento} />)}
            </div>
          </section>
        )}

        {/* ─── PROSSIMI EVENTI ──────────────────────────────────────────── */}
        {/* Prima c'erano due sezioni «Prossimi eventi» con gli stessi eventi, più la
            colonna «Gratuiti» e tre riquadri generici: tolti l'8/12/2026 (disordine). */}
        <section>
          <div className="flex items-end justify-between mb-5">
            <h2 className="text-3xl font-semibold text-gray-900">
              {t.home.upcoming}
            </h2>
            <Link href={href("/eventi")} className="flex items-center gap-1.5 text-sm text-amber-600 font-semibold hover:underline">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              {t.home.seeAll}
            </Link>
          </div>
          {inEvidenza.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
              {inEvidenza.map(evento => <EventCard key={evento.id} evento={evento} />)}
            </div>
          ) : (
            <div className="py-12 text-center text-gray-400">
              <p className="text-4xl mb-3">📭</p>
              <p className="text-sm">{t.home.noEvents}</p>
              <Link href={href("/eventi")} className="mt-3 inline-block text-sm text-amber-600 font-semibold hover:underline">
                {t.home.cta}
              </Link>
            </div>
          )}
        </section>

      </div>
    </>
  )
}
