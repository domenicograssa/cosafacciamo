import type { Lang } from '@/lib/i18n/strings'
import { localizzaPath } from '@/lib/i18n/lang-header'

// ─── «Christmas edition» del sito ─────────────────────────────────────────
// Striscia natalizia in cima, ghirlanda di luci sotto il menu e una leggera
// nevicata, solo nella sezione «Natale» della homepage (scelta di Domenico, 3/12/2026). Si accende da sola dal 30 novembre al 6 gennaio (ora italiana)
// e si spegne da sola: nessun deploy da fare, e ogni anno torna.
//
// Il periodo NON si decide sul server: le pagine sono statiche (vedi
// ShellSito) e alcune, come le pagine legali, non si rigenerano mai, quindi
// resterebbero "natalizie" o "normali" fino al deploy successivo. Decide il
// browser: SCRIPT_NATALE, eseguito prima che la pagina compaia, mette
// data-natale su <html>, e il CSS (globals.css) mostra gli elementi
// .solo-natale solo in quel caso. Così non c'è nessuno spostamento della
// pagina dopo il caricamento.

export const SCRIPT_NATALE = `(function(){try{var p=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Rome',month:'numeric',day:'numeric'}).formatToParts(new Date());var m=+p.find(function(x){return x.type==='month'}).value,d=+p.find(function(x){return x.type==='day'}).value;if((m===11&&d>=30)||m===12||(m===1&&d<=6))document.documentElement.setAttribute('data-natale','1')}catch(e){}})()`

// Fiocchi: posizione orizzontale (%), durata e ritardo (s), dimensione (px).
const FIOCCHI: Array<[number, number, number, number]> = [
  [2, 14, 0, 16], [7, 19, 6, 11], [12, 12, 2, 20], [17, 21, 9, 13],
  [22, 15, 4, 17], [27, 23, 12, 11], [32, 13, 1, 19], [37, 18, 7, 12],
  [42, 16, 3, 22], [47, 22, 10, 12], [52, 14, 5, 17], [57, 19, 8, 13],
  [62, 24, 13, 15], [67, 13, 11, 21], [72, 20, 15, 12], [77, 15, 2, 18],
  [82, 22, 17, 11], [87, 17, 6, 20], [92, 12, 9, 14], [97, 21, 3, 16],
  [5, 26, 19, 10], [35, 25, 14, 10], [65, 27, 21, 10], [90, 24, 16, 10],
]

export function StrisciaNatale({ lang }: { lang: Lang }) {
  const en = lang === 'en'
  return (
    <div className="solo-natale striscia-natale text-white text-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center">
        <span aria-hidden="true">🎄</span>
        <span className="font-[family-name:var(--font-nunito)] tracking-wide uppercase text-[11px] text-amber-200">
          Christmas edition
        </span>
        <span className="hidden sm:inline text-white/90">
          {en
            ? 'Christmas and New Year around Trapani and in Palermo'
            : 'Natale e Capodanno in provincia di Trapani e a Palermo'}
        </span>
        <a
          href={localizzaPath('/eventi?q=natale', lang)}
          className="font-semibold underline underline-offset-2 decoration-amber-300 hover:text-amber-200"
        >
          {en ? 'Holiday events →' : 'Gli eventi delle feste →'}
        </a>
      </div>
    </div>
  )
}

/** Fila di lucine colorate da mettere in fondo all'header. */
export function GhirlandaNatale() {
  return (
    <div className="solo-natale ghirlanda-natale" aria-hidden="true">
      {Array.from({ length: 40 }, (_, i) => <span key={i} />)}
    </div>
  )
}

export function NevicataNatale() {
  return (
    <div className="solo-natale nevicata-natale" aria-hidden="true">
      {FIOCCHI.map(([x, durata, ritardo, px], i) => (
        <span
          key={i}
          // tempi accorciati: la neve ora attraversa solo la sezione «Natale», non tutto lo schermo
          style={{ left: `${x}%`, fontSize: px, animationDuration: `${(durata * 0.6).toFixed(1)}s`, animationDelay: `-${(ritardo * 0.6).toFixed(1)}s` }}
        >
          ❄
        </span>
      ))}
    </div>
  )
}

/** Fascia di auguri sopra il piè di pagina. */
export function AuguriNatale({ lang }: { lang: Lang }) {
  const en = lang === 'en'
  return (
    <div className="solo-natale auguri-natale text-center text-white">
      <p className="text-xl sm:text-2xl font-extrabold">
        <span aria-hidden="true">🎄 </span>{en ? 'Merry Christmas and Happy New Year from moesco' : 'Buon Natale e felice anno nuovo da moesco'}<span aria-hidden="true"> ✨</span>
      </p>
      <p className="text-sm text-amber-100/90 mt-1">
        {en ? 'See you at the events of the holidays, around Trapani and in Palermo.' : 'Ci vediamo agli eventi delle feste, in provincia di Trapani e a Palermo.'}
      </p>
    </div>
  )
}
