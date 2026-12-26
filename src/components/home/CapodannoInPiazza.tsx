'use client'

import Link from '@/components/ui/Link'
import { useLang } from '@/lib/i18n/LanguageContext'
import { formatOra } from '@/lib/utils'
import type { Evento } from '@/types'

// Sezione temporanea «Capodanno in piazza» (richiesta di Domenico, 26/12/2026).
// Gli eventi e il periodo in cui compare li decide getEventiCapodanno. Niente foto:
// le schede dicono subito città, ora e piazza, e la homepage non pesa di più.
export default function CapodannoInPiazza({ eventi }: { eventi: Evento[] }) {
  const { lang, href } = useLang()
  if (eventi.length === 0) return null
  const en = lang === 'en'

  return (
    <section id="capodanno" className="bg-slate-950 text-white border-b-4 border-amber-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <h2 className="text-3xl sm:text-4xl font-semibold">
          <span aria-hidden="true">🥂 </span>{en ? 'New Year’s Eve in the squares' : 'Capodanno in piazza'}
        </h2>
        <p className="text-slate-300 mt-1 mb-6">
          {en
            ? 'Where to celebrate on the night of 31 December, town by town'
            : 'Dove festeggiare la notte del 31 dicembre, città per città'}
        </p>
        <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {eventi.map(evento => (
            <li key={evento.id}>
              <Link
                href={href(`/eventi/${evento.slug}`)}
                className="group flex h-full flex-col rounded-2xl bg-white/5 hover:bg-white/10 ring-1 ring-white/15 p-5 transition-colors"
              >
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-xl font-bold text-amber-300">{evento.geoNodo.nome}</span>
                  <span className="shrink-0 text-sm font-semibold">
                    {en ? 'from' : 'dalle'} {formatOra(evento.dataInizio, lang)}
                  </span>
                </div>
                {evento.luogoNome && <p className="text-sm text-slate-300 mt-0.5">{evento.luogoNome}</p>}
                <h3 className="font-semibold mt-3 leading-snug group-hover:underline underline-offset-2">{evento.titolo}</h3>
                {evento.descrizioneBreve && (
                  <p className="text-sm text-slate-300 mt-1.5 line-clamp-4">{evento.descrizioneBreve}</p>
                )}
              </Link>
            </li>
          ))}
        </ul>
        <p className="text-xs text-slate-400 mt-5">
          {en
            ? 'Programmes may change: check the organiser’s page before you leave.'
            : 'I programmi possono cambiare: prima di partire controlla la pagina dell’organizzatore.'}
        </p>
      </div>
    </section>
  )
}
