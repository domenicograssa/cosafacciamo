// Rotazione dei comuni per la ricerca automatica eventi.
// 26 comuni (25 provincia di Trapani + Palermo città) in 5 gruppi (slot 0-5), più gli
// altri comuni della provincia di Palermo in GRUPPI_PROVINCIA_PALERMO (slot 6-11); il cron gira
// lun/mer/ven e la rotazione avanza a ogni esecuzione, così in ~9 giorni
// (5 esecuzioni) si coprono tutti i comuni.
//   indice_run    = (settimana_ISO - 1) * 3 + run_in_settimana   (lun=0, mer=1, ven=2)
//   indice_gruppo = indice_run % 5

export interface Comune {
  nome: string
  slug: string
}

export const GRUPPI: Comune[][] = [
  [
    { nome: 'Alcamo', slug: 'alcamo' },
    { nome: 'Buseto Palizzolo', slug: 'buseto-palizzolo' },
    { nome: 'Calatafimi Segesta', slug: 'calatafimi-segesta' },
    { nome: 'Campobello di Mazara', slug: 'campobello-di-mazara' },
    { nome: 'Castellammare del Golfo', slug: 'castellammare-del-golfo' },
    { nome: 'Castelvetrano', slug: 'castelvetrano' },
  ],
  [
    { nome: 'Custonaci', slug: 'custonaci' },
    { nome: 'Erice', slug: 'erice' },
    { nome: 'Favignana', slug: 'favignana' },
    { nome: 'Gibellina', slug: 'gibellina' },
    { nome: 'Marsala', slug: 'marsala' },
  ],
  [
    { nome: 'Mazara del Vallo', slug: 'mazara-del-vallo' },
    { nome: 'Misiliscemi', slug: 'misiliscemi' },
    { nome: 'Paceco', slug: 'paceco' },
    { nome: 'Palermo', slug: 'palermo' },
    { nome: 'Pantelleria', slug: 'pantelleria' },
  ],
  [
    { nome: 'Partanna', slug: 'partanna' },
    { nome: 'Petrosino', slug: 'petrosino' },
    { nome: 'Poggioreale', slug: 'poggioreale' },
    { nome: 'Salaparuta', slug: 'salaparuta' },
    { nome: 'Salemi', slug: 'salemi' },
  ],
  [
    { nome: 'San Vito Lo Capo', slug: 'san-vito-lo-capo' },
    { nome: 'Santa Ninfa', slug: 'santa-ninfa' },
    { nome: 'Trapani', slug: 'trapani' },
    { nome: 'Valderice', slug: 'valderice' },
    { nome: 'Vita', slug: 'vita' },
  ],
]

// Provincia di Palermo (dal 30/12/2026, decisione di Domenico): gli altri 81 comuni, Palermo
// città esclusa (resta nei GRUPPI qui sopra). I più turistici sono in testa, così la
// prima volta vengono cercati per primi. Gli slot 6-11 del cron (10-15 UTC) prendono un
// gruppo da 6 a ogni esecuzione: il giro completo dura 14 esecuzioni (circa 5 settimane).
export const GRUPPI_PROVINCIA_PALERMO: Comune[][] = [
  [
    { nome: 'Cefalù', slug: 'cefalu' },
    { nome: 'Monreale', slug: 'monreale' },
    { nome: 'Terrasini', slug: 'terrasini' },
    { nome: 'Castelbuono', slug: 'castelbuono' },
    { nome: 'Bagheria', slug: 'bagheria' },
    { nome: 'Termini Imerese', slug: 'termini-imerese' },
  ],
  [
    { nome: 'Carini', slug: 'carini' },
    { nome: 'Isola delle Femmine', slug: 'isola-delle-femmine' },
    { nome: 'Ustica', slug: 'ustica' },
    { nome: 'Petralia Soprana', slug: 'petralia-soprana' },
    { nome: 'Petralia Sottana', slug: 'petralia-sottana' },
    { nome: 'Corleone', slug: 'corleone' },
  ],
  [
    { nome: 'Piana degli Albanesi', slug: 'piana-degli-albanesi' },
    { nome: 'Partinico', slug: 'partinico' },
    { nome: 'Cinisi', slug: 'cinisi' },
    { nome: 'Capaci', slug: 'capaci' },
    { nome: 'Balestrate', slug: 'balestrate' },
    { nome: 'Trappeto', slug: 'trappeto' },
  ],
  [
    { nome: 'Polizzi Generosa', slug: 'polizzi-generosa' },
    { nome: 'Gangi', slug: 'gangi' },
    { nome: 'Geraci Siculo', slug: 'geraci-siculo' },
    { nome: 'San Mauro Castelverde', slug: 'san-mauro-castelverde' },
    { nome: 'Pollina', slug: 'pollina' },
    { nome: 'Collesano', slug: 'collesano' },
  ],
  [
    { nome: 'Isnello', slug: 'isnello' },
    { nome: 'Gratteri', slug: 'gratteri' },
    { nome: 'Caccamo', slug: 'caccamo' },
    { nome: 'Trabia', slug: 'trabia' },
    { nome: 'Santa Flavia', slug: 'santa-flavia' },
    { nome: 'Altavilla Milicia', slug: 'altavilla-milicia' },
  ],
  [
    { nome: 'Casteldaccia', slug: 'casteldaccia' },
    { nome: 'Misilmeri', slug: 'misilmeri' },
    { nome: 'Lascari', slug: 'lascari' },
    { nome: 'Campofelice di Roccella', slug: 'campofelice-di-roccella' },
    { nome: 'Cerda', slug: 'cerda' },
    { nome: 'Sciara', slug: 'sciara' },
  ],
  [
    { nome: 'Montelepre', slug: 'montelepre' },
    { nome: 'Giardinello', slug: 'giardinello' },
    { nome: 'Torretta', slug: 'torretta' },
    { nome: 'Borgetto', slug: 'borgetto' },
    { nome: 'San Giuseppe Jato', slug: 'san-giuseppe-jato' },
    { nome: 'San Cipirello', slug: 'san-cipirello' },
  ],
  [
    { nome: 'Altofonte', slug: 'altofonte' },
    { nome: 'Prizzi', slug: 'prizzi' },
    { nome: 'Palazzo Adriano', slug: 'palazzo-adriano' },
    { nome: 'Bisacquino', slug: 'bisacquino' },
    { nome: 'Chiusa Sclafani', slug: 'chiusa-sclafani' },
    { nome: 'Giuliana', slug: 'giuliana' },
  ],
  [
    { nome: 'Contessa Entellina', slug: 'contessa-entellina' },
    { nome: 'Castronovo di Sicilia', slug: 'castronovo-di-sicilia' },
    { nome: 'Lercara Friddi', slug: 'lercara-friddi' },
    { nome: 'Vicari', slug: 'vicari' },
    { nome: 'Ventimiglia di Sicilia', slug: 'ventimiglia-di-sicilia' },
    { nome: 'Ciminna', slug: 'ciminna' },
  ],
  [
    { nome: 'Mezzojuso', slug: 'mezzojuso' },
    { nome: 'Marineo', slug: 'marineo' },
    { nome: 'Villafrati', slug: 'villafrati' },
    { nome: 'Blufi', slug: 'blufi' },
    { nome: 'Caltavuturo', slug: 'caltavuturo' },
    { nome: 'Sclafani Bagni', slug: 'sclafani-bagni' },
  ],
  [
    { nome: 'Scillato', slug: 'scillato' },
    { nome: 'Aliminusa', slug: 'aliminusa' },
    { nome: 'Montemaggiore Belsito', slug: 'montemaggiore-belsito' },
    { nome: 'Alia', slug: 'alia' },
    { nome: 'Alimena', slug: 'alimena' },
    { nome: 'Bompietro', slug: 'bompietro' },
  ],
  [
    { nome: 'Castellana Sicula', slug: 'castellana-sicula' },
    { nome: 'Valledolmo', slug: 'valledolmo' },
    { nome: 'Roccapalumba', slug: 'roccapalumba' },
    { nome: 'Baucina', slug: 'baucina' },
    { nome: 'Belmonte Mezzagno', slug: 'belmonte-mezzagno' },
    { nome: 'Bolognetta', slug: 'bolognetta' },
  ],
  [
    { nome: 'Campofelice di Fitalia', slug: 'campofelice-di-fitalia' },
    { nome: 'Campofiorito', slug: 'campofiorito' },
    { nome: 'Camporeale', slug: 'camporeale' },
    { nome: 'Cefalà Diana', slug: 'cefala-diana' },
    { nome: 'Godrano', slug: 'godrano' },
    { nome: 'Roccamena', slug: 'roccamena' },
  ],
  [
    { nome: 'Santa Cristina Gela', slug: 'santa-cristina-gela' },
    { nome: 'Villabate', slug: 'villabate' },
    { nome: 'Ficarazzi', slug: 'ficarazzi' },
  ],
]

export const TUTTI_I_COMUNI: Comune[] = [...GRUPPI.flat(), ...GRUPPI_PROVINCIA_PALERMO.flat()]

/** Data odierna a Roma come { anno, mese, giorno, isoString "YYYY-MM-DD" }. */
export function oggiRoma(adesso = new Date()) {
  const parti = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Rome', year: 'numeric', month: '2-digit', day: '2-digit',
  }).format(adesso) // "YYYY-MM-DD"
  const [anno, mese, giorno] = parti.split('-').map(Number)
  return { anno, mese, giorno, iso: parti }
}

/** Settimana ISO e giorno ISO (1=lun … 7=dom) della data odierna a Roma. */
export function settimanaIso(adesso = new Date()) {
  const { anno, mese, giorno } = oggiRoma(adesso)
  const d = new Date(Date.UTC(anno, mese - 1, giorno))
  const giornoIso = d.getUTCDay() || 7
  d.setUTCDate(d.getUTCDate() + 4 - giornoIso) // giovedì della stessa settimana
  const inizioAnno = new Date(Date.UTC(d.getUTCFullYear(), 0, 1))
  const settimana = Math.ceil(((d.getTime() - inizioAnno.getTime()) / 86400000 + 1) / 7)
  return { settimana, giornoIso }
}

/**
 * Indice del gruppo di oggi. Se il cron gira in un giorno non previsto
 * (es. un recupero manuale di martedì), usa l'ultimo giorno di esecuzione
 * precedente: mar→lun, gio→mer, sab/dom→ven.
 */
export function indiceRunDiOggi(adesso = new Date()): number {
  const { settimana, giornoIso } = settimanaIso(adesso)
  const runInSettimana = giornoIso <= 2 ? 0 : giornoIso <= 4 ? 1 : 2
  return (settimana - 1) * 3 + runInSettimana
}

export function gruppoDiOggi(adesso = new Date()): number {
  return indiceRunDiOggi(adesso) % GRUPPI.length
}

/** Gruppo della provincia di Palermo per l'esecuzione di oggi (slot 6-11). */
export function gruppoPalermoDiOggi(adesso = new Date()): number {
  return indiceRunDiOggi(adesso) % GRUPPI_PROVINCIA_PALERMO.length
}
