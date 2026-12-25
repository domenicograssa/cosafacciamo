import Link from '@/components/ui/Link'
import ActivityCard from '@/components/activities/ActivityCard'
import ImmagineEvento from '@/components/ui/ImmagineEvento'
import ShareButtons from '@/components/events/ShareButtons'
import { formatPrezzo } from '@/lib/utils'
import { strings, nomeCategoria } from '@/lib/i18n/strings'
import type { Lang } from '@/lib/i18n/strings'
import type { Attivita } from '@/types'

// Impaginazione della scheda «Cosa fare», usata dalla pagina pubblica
// (/cosa-fare/[slug]) e dall'anteprima riservata (/anteprima/cosa-fare/[id]).
// Credito foto, riquadri delle esperienze e nota sul prezzo vengono da
// attivita.metadata (foto_credito, esperienze, nota_prezzo), dal 10/12/2026.

export default function SchedaAttivita({ attivita, correlate, lang, paginaUrl }: {
  attivita: Attivita
  correlate: Attivita[]
  lang: Lang
  paginaUrl: string
}) {
  const t = strings[lang]
  const prezzo = attivita.notaPrezzo || formatPrezzo(attivita.prezzoMin, attivita.prezzoMax, attivita.gratuito, null, lang)
  const categoria = attivita.categorie[0]
  // L'organizzatore tecnico della ricerca automatica non organizza nulla: non lo mostriamo.
  const organizzatore = attivita.organizzatore?.slug === 'ricerca-automatica-moesco' ? null : attivita.organizzatore

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-gray-500 mb-6">
        <Link href={lang === 'en' ? '/en' : '/'} className="hover:text-amber-600">{t.event.breadcrumbHome}</Link>
        <span>›</span>
        <Link href={lang === 'en' ? '/en/cosa-fare' : '/cosa-fare'} className="hover:text-amber-600">{t.nav.whatToDo}</Link>
        <span>›</span>
        <Link href={`${lang === 'en' ? '/en' : ''}/localita/${attivita.geoNodo.slug}`} className="hover:text-amber-600">{attivita.geoNodo.nome}</Link>
        <span>›</span>
        <span className="text-gray-900 font-medium truncate">{attivita.titolo}</span>
      </nav>

      <div className="grid lg:grid-cols-3 gap-8">

        {/* Colonna principale */}
        <div className="lg:col-span-2 space-y-6">
          <div className="relative aspect-video rounded-2xl overflow-hidden bg-gray-100">
            <ImmagineEvento
              fonti={attivita.immagineCopertura ? [{ url: attivita.immagineCopertura, alt: attivita.titolo }] : []}
              categoriaSlug={categoria?.slug}
              categoriaNome={categoria ? nomeCategoria(categoria, lang) : undefined}
              categoriaColore={categoria?.colore}
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 66vw"
              priority
            />
            <div className="absolute top-4 left-4 flex gap-2">
              {attivita.categorie.map(cat => (
                <span key={cat.id} className="text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wide" style={{ backgroundColor: cat.colore }}>
                  {nomeCategoria(cat, lang)}
                </span>
              ))}
            </div>
          </div>
          {attivita.fotoCredito && (
            <p className="-mt-4 text-right text-xs text-gray-500">
              {attivita.fotoCredito.url ? (
                <a href={attivita.fotoCredito.url} target="_blank" rel="noopener noreferrer" className="hover:text-amber-600 underline underline-offset-2">
                  {attivita.fotoCredito.testo}
                </a>
              ) : attivita.fotoCredito.testo}
            </p>
          )}

          <div>
            <h1 className="text-3xl font-extrabold text-gray-900 leading-tight">{attivita.titolo}</h1>
            {attivita.descrizione && (
              <div className="mt-4 text-gray-700 leading-relaxed whitespace-pre-line">{attivita.descrizione}</div>
            )}

            {attivita.esperienze && attivita.esperienze.length > 0 && (
              <div className="mt-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-3">{lang === 'en' ? 'The experiences' : 'Le esperienze'}</h2>
                <div className="grid sm:grid-cols-2 gap-3">
                  {attivita.esperienze.map(e => (
                    <div key={e.titolo} className="rounded-xl border border-gray-200 bg-white p-4">
                      <p className="font-bold text-gray-900">{e.titolo}</p>
                      <p className="mt-1 text-sm text-gray-700 leading-relaxed">{e.testo}</p>
                      {e.durata && <p className="mt-2 text-xs font-semibold text-amber-700">🕐 {e.durata}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {attivita.galleria && attivita.galleria.length > 0 && (
              <div className="mt-6">
                {/* Foto mostrate per intero (niente ritagli): colonne che seguono le proporzioni originali. */}
                <div className="columns-2 gap-3">
                  {attivita.galleria.map(f => (
                    <figure key={f.url} className="mb-3 break-inside-avoid">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={f.url} alt={f.alt} loading="lazy" className="w-full h-auto rounded-xl" />
                      {(f.credito || attivita.fotoCredito?.testo) && (
                        <figcaption className="mt-1 text-[11px] text-gray-500">{f.credito || attivita.fotoCredito?.testo}</figcaption>
                      )}
                    </figure>
                  ))}
                </div>
              </div>
            )}

            {/*
              Trasparenza sui contenuti di origine automatizzata — stesso
              trattamento riservato agli eventi (vedi eventi/[slug]/page.tsx):
              le attività individuate dalla procedura di ricerca automatica
              dichiarano pubblicamente la fonte da cui l'informazione è stata
              tratta, così che chi legge possa verificarla. La scheda resta
              comunque approvata a mano prima della pubblicazione.
            */}
            {attivita.fonteUrl && (
              <aside className="mt-5 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-xs text-blue-900">
                <p>
                  <span aria-hidden="true">ℹ️ </span>
                  {lang === 'en'
                    ? 'This listing was drafted with the help of artificial intelligence from public sources and reviewed by our team before publication. Please check the official source for last-minute changes.'
                    : 'Questa scheda è stata redatta con l’ausilio dell’intelligenza artificiale a partire da fonti pubbliche ed è stata verificata dalla redazione prima della pubblicazione. Ti consigliamo di controllare la fonte ufficiale per eventuali variazioni dell’ultimo momento.'}
                </p>
                <p className="mt-1.5 break-words">
                  {lang === 'en' ? 'Source: ' : 'Fonte: '}
                  <a
                    href={attivita.fonteUrl}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    className="underline hover:no-underline font-semibold"
                  >
                    {attivita.fonteUrl}
                  </a>
                </p>
              </aside>
            )}
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            {attivita.quando && (
              <InfoRow icon="🗓️" label={t.event.when}>
                {attivita.quando}
              </InfoRow>
            )}
            {attivita.durata && (
              <InfoRow icon="🕐" label={lang === 'en' ? 'Duration' : 'Durata'}>
                {attivita.durata}
              </InfoRow>
            )}
            <InfoRow icon="📍" label={t.event.town}>
              {attivita.geoNodo.nome}
            </InfoRow>
            {attivita.livello && (
              <InfoRow icon="⛰️" label={lang === 'en' ? 'Level' : 'Livello'}>
                {t.activity[`level${attivita.livello.charAt(0).toUpperCase()}${attivita.livello.slice(1)}` as 'levelEasy' | 'levelMedium' | 'levelExpert'] ?? attivita.livello}
              </InfoRow>
            )}
            {attivita.target && (
              <InfoRow icon="👥" label={lang === 'en' ? 'Suitable for' : 'Adatta a'}>
                {attivita.target}
              </InfoRow>
            )}
            <InfoRow icon="🏷️" label={t.event.price}>
              <span className={attivita.gratuito ? 'text-green-600 font-bold' : 'font-semibold'}>{prezzo}</span>
            </InfoRow>
            {organizzatore && (
              <InfoRow icon="🏢" label={t.event.organizer}>
                {organizzatore.nome}
              </InfoRow>
            )}
            {attivita.emailContatto && (
              <InfoRow icon="✉️" label={t.event.email}>
                <a href={`mailto:${attivita.emailContatto}`} className="text-amber-600 hover:underline">{attivita.emailContatto}</a>
              </InfoRow>
            )}
            {attivita.telefonoContatto && (
              <InfoRow icon="📞" label={t.event.phone}>
                <a href={`tel:${attivita.telefonoContatto}`} className="text-amber-600 hover:underline">{attivita.telefonoContatto}</a>
              </InfoRow>
            )}
          </div>

          {/* CTA sito ufficiale + prenotazione */}
          {(attivita.sitoUfficiale || attivita.urlPrenotazione) && (
            <div className="flex flex-col sm:flex-row gap-3">
              {attivita.sitoUfficiale && (
                <a
                  href={attivita.sitoUfficiale}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 flex items-center justify-center gap-2 bg-amber-400 hover:bg-amber-500 text-white font-bold py-3 px-6 rounded-xl transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                  </svg>
                  {t.event.visitOfficialSite}
                </a>
              )}
              {attivita.urlPrenotazione && (
                <a
                  href={attivita.urlPrenotazione}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 flex items-center justify-center gap-2 border-2 border-amber-400 text-amber-600 hover:bg-amber-50 font-bold py-3 px-6 rounded-xl transition-colors"
                >
                  🎟️ {t.event.bookOrBuyTickets}
                </a>
              )}
            </div>
          )}

          {/* Avviso di non responsabilità */}
          <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-2xl p-4">
            <span className="text-xl shrink-0">⚠️</span>
            <p className="text-sm text-amber-900 leading-relaxed">
              <strong>{t.event.noticeTitle}</strong>{' '}
              {lang === 'en'
                ? 'information about activities is provided by the organizers.'
                : 'le informazioni sulle attività sono fornite dagli organizzatori.'}{' '}
              <em>moesco</em> {t.event.noticeRest}
            </p>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-4 sticky top-24">
            <div className="text-center">
              <p className={`text-2xl font-extrabold ${attivita.gratuito ? 'text-green-600' : 'text-gray-900'}`}>{prezzo}</p>
              {attivita.quando && (
                <p className="text-sm text-gray-500 mt-0.5">{attivita.quando}</p>
              )}
            </div>
            {attivita.urlPrenotazione ? (
              <a
                href={attivita.urlPrenotazione}
                target="_blank"
                rel="noopener noreferrer"
                className="block text-center w-full bg-amber-400 hover:bg-amber-500 text-white font-bold py-3 rounded-xl transition-colors"
              >
                🎟️ {t.event.bookTicketsShort}
              </a>
            ) : attivita.sitoUfficiale ? (
              <a
                href={attivita.sitoUfficiale}
                target="_blank"
                rel="noopener noreferrer"
                className="block text-center w-full bg-amber-400 hover:bg-amber-500 text-white font-bold py-3 rounded-xl transition-colors"
              >
                {t.event.infoOnOfficialSite}
              </a>
            ) : (
              <p className="text-xs text-center text-gray-400">
                {t.event.contactOrganizerForInfo}
              </p>
            )}
          </div>

          {organizzatore && (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">{t.event.organizer}</p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center font-bold text-amber-600">
                  {organizzatore.nome.charAt(0)}
                </div>
                <div>
                  <p className="font-semibold text-sm text-gray-900">{organizzatore.nome}</p>
                </div>
              </div>
            </div>
          )}

          <ShareButtons titolo={attivita.titolo} url={paginaUrl} />
        </div>
      </div>

      {correlate.length > 0 && (
        <section className="mt-14">
          <h2 className="text-xl font-bold text-gray-900 mb-5">{t.event.youMightAlsoLike}</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {correlate.map(a => <ActivityCard key={a.id} attivita={a} />)}
          </div>
        </section>
      )}
    </div>
  )
}

function InfoRow({ icon, label, children }: { icon: string; label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3 bg-gray-50 rounded-xl p-4">
      <span className="text-xl shrink-0">{icon}</span>
      <div>
        <p className="text-xs text-gray-500 font-semibold uppercase tracking-wide">{label}</p>
        <div className="text-sm font-medium text-gray-900 mt-0.5">{children}</div>
      </div>
    </div>
  )
}
