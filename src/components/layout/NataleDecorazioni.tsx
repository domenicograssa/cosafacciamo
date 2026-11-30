import type { Lang } from '@/lib/i18n/strings'
import { localizzaPath } from '@/lib/i18n/lang-header'

// ─── «Christmas edition» del sito ─────────────────────────────────────────
// Striscia natalizia in cima, ghirlanda di luci sotto il menu e una leggera
// nevicata. Si accende da sola dal 30 novembre al 5 gennaio (ora italiana)
// e si spegne da sola: nessun deploy da fare, e ogni anno torna.
//
// Il periodo NON si decide sul server: le pagine sono statiche (vedi
// ShellSito) e alcune, come le pagine legali, non si rigenerano mai, quindi
// resterebbero "natalizie" o "normali" fino al deploy successivo. Decide il
// browser: SCRIPT_NATALE, eseguito prima che la pagina compaia, mette
// data-natale su <html>, e il CSS (globals.css) mostra gli elementi
// .solo-natale solo in quel caso. Così non c'è nessuno spostamento della
// pagina dopo il caricamento.

export const SCRIPT_NATALE = `(function(){try{var p=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Rome',month:'numeric',day:'numeric'}).formatToParts(new Date());var m=+p.find(function(x){return x.type==='month'}).value,d=+p.find(function(x){return x.type==='day'}).value;if((m===11&&d>=30)||m===12||(m===1&&d<=5))document.documentElement.setAttribute('data-natale','1')}catch(e){}})()`

// Fiocchi: posizione orizzontale (%), durata e ritardo (s), dimensione (px).
const FIOCCHI: Array<[number, number, number, number]> = [
  [4, 14, 0, 10], [11, 18, 6, 7], [19, 12, 2, 12], [27, 20, 9, 8],
  [35, 15, 4, 10], [43, 22, 12, 7], [51, 13, 1, 11], [59, 19, 7, 8],
  [67, 16, 3, 12], [75, 21, 10, 7], [83, 14, 5, 10], [91, 18, 8, 8],
  [97, 23, 13, 9], [8, 25, 15, 6], [47, 24, 17, 6], [71, 26, 19, 6],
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
          style={{ left: `${x}%`, fontSize: px, animationDuration: `${durata}s`, animationDelay: `-${ritardo}s` }}
        >
          ❄
        </span>
      ))}
    </div>
  )
}
