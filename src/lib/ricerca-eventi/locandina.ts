import type { createAdminClient } from '@/lib/supabase/server'

// ─── Locandina dell'evento, quando esiste (dal 2/12/2026) ─────────────────
// Dopo che un evento ha superato i controlli, il server prova a recuperarne la
// locandina dalla pagina UFFICIALE (sito ufficiale, poi pagina fonte): legge
// l'immagine di anteprima che la pagina dichiara (og:image / twitter:image),
// la scarica e la carica nello spazio immagini di Supabase (bucket
// "eventi-immagini", cartella ricerca/), così compare senza nuovi deploy.
//
// Regole (vedi CLAUDE.md, «Immagini»):
//  - mai immagini da testate giornalistiche, portali di eventi, biglietterie
//    o social: quei domini sono esclusi qui sotto;
//  - si scartano loghi, stemmi, icone e immagini troppo piccole;
//  - la locandina NON è obbligatoria: se non c'è, l'evento entra comunque in
//    revisione senza immagine;
//  - l'evento resta in_revisione: in /admin/da-approvare la locandina compare
//    in anteprima con l'avviso di controllarla e il bottone per toglierla.

type AdminClient = Awaited<ReturnType<typeof createAdminClient>>

export const CARTELLA_LOCANDINE_AUTOMATICHE = 'ricerca/'

const DOMINI_ESCLUSI = [
  // testate e siti di notizie
  'balarm.it', 'tp24.it', 'trapanioggi.it', 'itacanotizie.it', 'livesicilia.it', 'lasicilia.it',
  'blogsicilia.it', 'marsalanews.it', 'primapaginatrapani.it', 'trapanisi.it', 'tvio.it',
  'palermotoday.it', 'mazaraonline.it', 'castelvetranonews.it', 'alqamah.it', 'ilvomere.it',
  'telesud3.com', 'lagazzettatrapanese.it', 'qds.it', 'repubblica.it', 'gds.it', 'ansa.it',
  'siciliafan.it', 'nuovosud.it', 'italpress.com', 'palermomania.it', 'artribune.com',
  // portali di eventi e turismo (anno spesso riciclato, foto non loro)
  'vivasicilia.com', 'enjoysicilia.it', 'siciliainfesta.com', 'sagr.it', 'eventiesagre.it',
  'iltaccodibacco.it', 'mentelocale.it', 'virgilio.it', 'visitsicily.info', 'siciliaspettacoli.it',
  'festivaly.eu', 'hotel-trapani.com', 'sanvitoweb.com', 'siviaggia.it', 'thewom.it',
  // biglietterie e social
  'ticketone.it', 'ticket.it', 'liveticket.it', 'vivaticket.com', 'ticketando.it', 'eventbrite.it',
  'eventbrite.com', 'songkick.com', 'facebook.com', 'instagram.com', 'fbcdn.net', 'cdninstagram.com',
  // aggiunti il 2/12/2026 dopo la prima ricerca completa
  'noililibetani.it', 'ilborghista.it', 'zonacalciofaidate.it',
]

// Un elenco di esclusioni non basta: le testate locali sono troppe (il 2/12/2026
// è passata una foto di noililibetani.it). Quindi l'immagine si prende solo da
// una pagina che sembra davvero ufficiale:
//  - sito di un ente pubblico (Comune, Regione, .gov.it, parchi, musei…), oppure
//  - sito il cui nome richiama l'evento o il luogo (es. lugliomusicale.it per
//    il Luglio Musicale, grottamangiapane.it per il presepe della Grotta Mangiapane).
const ENTI_PUBBLICI = /(^|\.)(regione\.sicilia\.it|gov\.it|beniculturali\.it)$|(^|[.-])(comune|parco|museo|teatro|fondazione|diocesi|parrocchia|proloco)/

const PAROLE_VUOTE = new Set(['della', 'delle', 'dello', 'degli', 'dalla', 'nella', 'nelle', 'festa', 'evento', 'eventi',
  'concerto', 'natale', 'edizione', 'spettacolo', 'mostra', 'serata', 'sicilia', 'trapani', 'palermo', 'marsala',
  'chiesa', 'piazza', 'centro', 'storico', 'comunale', 'teatro', 'presso', '2026', '2027'])

function parole(testo: string): string[] {
  return testo.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .split(/[^a-z0-9]+/).filter(p => p.length >= 5 && !PAROLE_VUOTE.has(p))
}

/** true se il dominio è di un ente pubblico o richiama l'evento/il luogo. */
export function dominioPlausibile(url: string, riferimenti: string[]): boolean {
  let host: string
  try { host = new URL(url).hostname.toLowerCase().replace(/^www\./, '') } catch { return false }
  if (ENTI_PUBBLICI.test(host)) return true
  const nome = host.replace(/\.[a-z]+$/, '').replace(/[^a-z0-9]/g, '')
  return riferimenti.flatMap(parole).some(p => nome.includes(p))
}

const NOMI_SOSPETTI = /(logo|stemma|favicon|icon|placeholder|default|avatar|banner-sito|header|og-image-default|share-default)/i
const TIPI_ACCETTATI: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }
const MIN_BYTE = 40 * 1024        // sotto i 40 KB di solito è un logo o una miniatura
const MAX_BYTE = 8 * 1024 * 1024
const UA = 'Mozilla/5.0 (compatible; moesco-bot/1.0; +https://www.moesco.it)'

function dominioEscluso(url: string): boolean {
  try {
    const host = new URL(url).hostname.toLowerCase().replace(/^www\./, '')
    return DOMINI_ESCLUSI.some(d => host === d || host.endsWith('.' + d))
  } catch {
    return true
  }
}

function attributo(tag: string, nome: string): string | null {
  const m = tag.match(new RegExp(`${nome}\\s*=\\s*["']([^"']+)["']`, 'i'))
  return m ? m[1] : null
}

/** Immagine di anteprima dichiarata dalla pagina (og:image o twitter:image). */
export function immagineDichiarata(html: string, base: string): string | null {
  for (const tag of html.match(/<meta\b[^>]*>/gi) ?? []) {
    const chiave = (attributo(tag, 'property') || attributo(tag, 'name') || '').toLowerCase()
    if (!['og:image', 'og:image:url', 'og:image:secure_url', 'twitter:image', 'twitter:image:src'].includes(chiave)) continue
    const contenuto = attributo(tag, 'content')
    if (!contenuto) continue
    try { return new URL(contenuto.replace(/&amp;/g, '&'), base).toString() } catch { /* prova il prossimo */ }
  }
  return null
}

export interface LocandinaTrovata {
  url: string        // indirizzo originale dell'immagine
  pagina: string     // pagina ufficiale da cui viene
  tipo: string
  dati: Buffer
}

// Le immagini caricate sui siti WordPress & simili hanno l'anno nel percorso
// (/uploads/2024/12/...): se è troppo vecchio rispetto all'evento, è una foto
// d'archivio o la locandina di un'edizione passata.
function annoTroppoVecchio(img: string, annoEvento: number): boolean {
  const m = new URL(img).pathname.match(/\/(20\d{2})\//)
  return !!m && Number(m[1]) < annoEvento - 1
}

async function daPagina(pagina: string, scadenza: number, annoEvento: number, riferimenti: string[]): Promise<LocandinaTrovata | null> {
  if (!/^https?:\/\//.test(pagina) || dominioEscluso(pagina) || Date.now() > scadenza) return null
  // i link di reindirizzamento di Google si controllano dopo, sull'indirizzo finale
  const reindirizzamento = pagina.includes('grounding-api-redirect')
  if (!reindirizzamento && !dominioPlausibile(pagina, riferimenti)) return null
  try {
    const r = await fetch(pagina, { headers: { 'user-agent': UA }, redirect: 'follow', signal: AbortSignal.timeout(8000) })
    if (!r.ok || !(r.headers.get('content-type') ?? '').includes('html')) return null
    const finale = r.url || pagina
    if (dominioEscluso(finale) || !dominioPlausibile(finale, riferimenti)) return null
    pagina = finale
    const html = (await r.text()).slice(0, 1_500_000)
    const img = immagineDichiarata(html, r.url || pagina)
    if (!img || dominioEscluso(img) || NOMI_SOSPETTI.test(new URL(img).pathname) || annoTroppoVecchio(img, annoEvento)) return null
    if (Date.now() > scadenza) return null

    const ri = await fetch(img, { headers: { 'user-agent': UA }, redirect: 'follow', signal: AbortSignal.timeout(10000) })
    if (!ri.ok) return null
    const tipo = (ri.headers.get('content-type') ?? '').split(';')[0].trim().toLowerCase()
    if (!TIPI_ACCETTATI[tipo]) return null
    const dati = Buffer.from(await ri.arrayBuffer())
    if (dati.length < MIN_BYTE || dati.length > MAX_BYTE) return null
    return { url: img, pagina, tipo, dati }
  } catch {
    return null
  }
}

/** Cerca la locandina sul sito ufficiale e poi sulla pagina fonte. */
export async function cercaLocandina(
  c: { sitoUfficiale?: string; fonteRicerca?: string; dataInizio?: string; titolo?: string; luogoNome?: string },
  scadenza: number,
): Promise<LocandinaTrovata | null> {
  const annoEvento = Number((c.dataInizio || '').slice(0, 4)) || new Date().getFullYear()
  const riferimenti = [c.titolo, c.luogoNome].filter((t): t is string => !!t)
  const pagine = [...new Set([c.sitoUfficiale, c.fonteRicerca].filter((p): p is string => !!p))]
  for (const p of pagine) {
    const trovata = await daPagina(p, scadenza, annoEvento, riferimenti)
    if (trovata) return trovata
  }
  return null
}

/** Carica la locandina su Supabase Storage e ne restituisce l'URL pubblico. */
export async function caricaLocandina(sb: AdminClient, l: LocandinaTrovata, nome: string): Promise<string | null> {
  const base = nome.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'evento'
  const percorso = `${CARTELLA_LOCANDINE_AUTOMATICHE}${base}-${Date.now().toString(36)}.${TIPI_ACCETTATI[l.tipo]}`
  const { error } = await sb.storage.from('eventi-immagini').upload(percorso, l.dati, { contentType: l.tipo, upsert: false })
  if (error) {
    console.error('[ricerca-eventi] caricamento locandina:', error.message)
    return null
  }
  return sb.storage.from('eventi-immagini').getPublicUrl(percorso).data.publicUrl
}

/** true se l'immagine è stata presa in automatico dalla ricerca (da controllare). */
export function eLocandinaAutomatica(url: string | null | undefined): boolean {
  return !!url && url.includes(`/eventi-immagini/${CARTELLA_LOCANDINE_AUTOMATICHE}`)
}
