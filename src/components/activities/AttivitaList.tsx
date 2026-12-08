'use client'

import { useState, useMemo } from 'react'
import ActivityCard from './ActivityCard'
import type { Attivita, Categoria, GeoNodo } from '@/types'
import { icona } from '@/components/ui/CategoryChip'
import { useLang } from '@/lib/i18n/LanguageContext'
import { nomeCategoria } from '@/lib/i18n/strings'
import { sfondoConTestoBianco } from '@/lib/utils'

interface FiltriState {
  categorie: string[]
  comune: string
  soloGratuite: boolean
  soloInverno: boolean
}

interface AttivitaListProps {
  attivita: Attivita[]
  categorie: Categoria[]
  comuni: GeoNodo[]
  titoloIniziale?: string
  /** Da novembre a marzo: mostra la fascia «Da fare in inverno». */
  mostraInverno?: boolean
}

export default function AttivitaList({ attivita, categorie, comuni, titoloIniziale, mostraInverno = false }: AttivitaListProps) {
  const { t, lang } = useLang()
  const [filtri, setFiltri] = useState<FiltriState>({
    categorie: [],
    comune: '',
    soloGratuite: false,
    soloInverno: false,
  })
  const [filtroAperto, setFiltroAperto] = useState(false)

  const attivitaFiltrate = useMemo(() => {
    return attivita.filter(a => {
      if (filtri.categorie.length > 0 && !a.categorie.some(c => filtri.categorie.includes(c.slug))) return false
      if (filtri.comune && a.geoNodo.slug !== filtri.comune) return false
      if (filtri.soloGratuite && !a.gratuito) return false
      if (filtri.soloInverno && !a.inverno) return false
      return true
    })
  }, [attivita, filtri])

  const toggleCategoria = (slug: string) => {
    setFiltri(prev => ({
      ...prev,
      categorie: prev.categorie.includes(slug)
        ? prev.categorie.filter(c => c !== slug)
        : [...prev.categorie, slug],
    }))
  }

  const resetFiltri = () => setFiltri({ categorie: [], comune: '', soloGratuite: false, soloInverno: false })
  const haFiltriAttivi = filtri.categorie.length > 0 || filtri.comune || filtri.soloGratuite || filtri.soloInverno
  const invernali = attivita.filter(a => a.inverno)
  const en = lang === 'en'

  const PannelloFiltri = () => (
    <div className="space-y-6">
      {/* Comune */}
      <div>
        <p className="text-sm font-semibold text-gray-900 mb-3">{t.activity.location}</p>
        <select
          value={filtri.comune}
          onChange={e => setFiltri(p => ({ ...p, comune: e.target.value }))}
          className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-amber-400 bg-white"
        >
          <option value="">{t.activity.allLocations}</option>
          {comuni.map(c => (
            <option key={c.id} value={c.slug}>{c.nome}</option>
          ))}
        </select>
      </div>

      {/* Gratuiti */}
      <div>
        <label className="flex items-center gap-3 cursor-pointer">
          <div
            onClick={() => setFiltri(p => ({ ...p, soloGratuite: !p.soloGratuite }))}
            className={`w-10 h-6 rounded-full transition-colors ${filtri.soloGratuite ? 'bg-amber-400' : 'bg-gray-200'} relative`}
          >
            <div className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-transform ${filtri.soloGratuite ? 'translate-x-5' : 'translate-x-1'}`} />
          </div>
          <span className="text-sm font-medium text-gray-700">{t.activity.freeOnly}</span>
        </label>
      </div>

      {/* Inverno */}
      {invernali.length > 0 && (
        <div>
          <label className="flex items-center gap-3 cursor-pointer">
            <div
              onClick={() => setFiltri(p => ({ ...p, soloInverno: !p.soloInverno }))}
              className={`w-10 h-6 rounded-full transition-colors ${filtri.soloInverno ? 'bg-sky-600' : 'bg-gray-200'} relative`}
            >
              <div className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-transform ${filtri.soloInverno ? 'translate-x-5' : 'translate-x-1'}`} />
            </div>
            <span className="text-sm font-medium text-gray-700">{en ? '❄️ Good in winter' : '❄️ Adatte all\'inverno'}</span>
          </label>
        </div>
      )}

      {/* Categorie */}
      <div>
        <p className="text-sm font-semibold text-gray-900 mb-3">{t.activity.category}</p>
        <div className="flex flex-wrap gap-2">
          {categorie.map(cat => (
            <button
              key={cat.id}
              onClick={() => toggleCategoria(cat.slug)}
              className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full border-2 transition-all ${
                filtri.categorie.includes(cat.slug)
                  ? 'text-white border-transparent'
                  : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'
              }`}
              style={filtri.categorie.includes(cat.slug) ? { backgroundColor: sfondoConTestoBianco(cat.colore), borderColor: sfondoConTestoBianco(cat.colore) } : {}}
            >
              <span>{icona(cat.icona)}</span>
              <span>{nomeCategoria(cat, lang)}</span>
            </button>
          ))}
        </div>
      </div>

      {haFiltriAttivi && (
        <button
          onClick={resetFiltri}
          className="w-full text-sm text-red-500 font-semibold py-2 border border-red-200 rounded-xl hover:bg-red-50 transition-colors"
        >
          {t.activity.removeFilters}
        </button>
      )}
    </div>
  )

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

      {/* ─── DA FARE IN INVERNO (novembre-marzo) ─────────────────────── */}
      {mostraInverno && invernali.length > 0 && !haFiltriAttivi && (
        <section className="mb-10 rounded-3xl bg-gradient-to-br from-sky-50 via-white to-amber-50 border border-sky-100 p-5 sm:p-8">
          <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
            <div>
              <h2 className="text-3xl sm:text-4xl font-normal text-gray-900">
                <span aria-hidden="true">❄️ </span>{en ? <>Things to do <strong className="font-bold">in winter</strong></> : <>Da fare <strong className="font-bold">in inverno</strong></>}
              </h2>
              <p className="text-gray-600 mt-1">
                {en
                  ? 'Tastings, cooking classes, salt pans and hikes: open even out of season.'
                  : 'Degustazioni, corsi di cucina, saline e trekking: esperienze aperte anche fuori stagione.'}
              </p>
            </div>
            <button
              onClick={() => setFiltri(p => ({ ...p, soloInverno: true }))}
              className="shrink-0 rounded-full bg-sky-700 hover:bg-sky-800 text-white font-semibold text-sm px-5 py-2 transition-colors"
            >
              {en ? `See all ${invernali.length} →` : `Vedi tutte le ${invernali.length} →`}
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
            {invernali.slice(0, 8).map(a => <ActivityCard key={a.id} attivita={a} />)}
          </div>
        </section>
      )}

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {titoloIniziale ?? t.activity.whatToDo}
          </h1>
          {/* Annuncia agli screen reader il nuovo conteggio quando cambiano i
              filtri — vedi la nota estesa in EventiList (WCAG 4.1.3). */}
          <p className="text-sm text-gray-500 mt-1" role="status" aria-live="polite" aria-atomic="true">
            {attivitaFiltrate.length} {attivitaFiltrate.length === 1 ? t.activity.activityFound : t.activity.activitiesFound}
          </p>
        </div>

        <button
          onClick={() => setFiltroAperto(true)}
          className="lg:hidden flex items-center gap-2 text-sm font-semibold bg-white border border-gray-200 px-4 py-2 rounded-xl shadow-sm"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2a1 1 0 01-.293.707L13 13.414V19a1 1 0 01-.553.894l-4 2A1 1 0 017 21v-7.586L3.293 6.707A1 1 0 013 6V4z" />
          </svg>
          {t.activity.filters}
          {haFiltriAttivi && <span className="w-2 h-2 rounded-full bg-amber-400" />}
        </button>
      </div>

      <div className="flex gap-8">

        {/* Sidebar filtri desktop */}
        <aside className="hidden lg:block w-64 shrink-0">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 sticky top-24">
            <div className="flex items-center justify-between mb-5">
              <p className="font-bold text-gray-900">{t.activity.filters}</p>
              {haFiltriAttivi && (
                <button onClick={resetFiltri} className="text-xs text-amber-600 font-semibold hover:underline">
                  {t.activity.removeAll}
                </button>
              )}
            </div>
            <PannelloFiltri />
          </div>
        </aside>

        {/* Griglia attività */}
        <div className="flex-1 min-w-0">
          {attivitaFiltrate.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
              {attivitaFiltrate.map(a => (
                <ActivityCard key={a.id} attivita={a} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="text-5xl mb-4">🔍</div>
              <p className="font-semibold text-gray-900">{t.activity.noActivitiesFound}</p>
              <p className="text-sm text-gray-500 mt-1">{t.activity.tryDifferentFilters}</p>
              <button onClick={resetFiltri} className="mt-4 text-sm text-amber-600 font-semibold hover:underline">
                {t.activity.removeFilters}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Drawer filtri mobile */}
      {filtroAperto && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setFiltroAperto(false)} />
          <div className="absolute bottom-0 left-0 right-0 bg-white rounded-t-2xl p-5 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-5">
              <p className="font-bold text-gray-900 text-lg">{t.activity.filters}</p>
              <button onClick={() => setFiltroAperto(false)} className="p-2 text-gray-500">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <PannelloFiltri />
            <button
              onClick={() => setFiltroAperto(false)}
              className="w-full mt-6 bg-amber-400 hover:bg-amber-500 text-white font-semibold py-3 rounded-xl transition-colors"
            >
              {t.activity.show} {attivitaFiltrate.length} {t.activity.activitiesWord}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
