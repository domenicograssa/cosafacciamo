import type { SupabaseClient } from '@supabase/supabase-js'
import { cercaLocandina, caricaLocandina } from './locandina'
import { inserisciCandidati, slugify, type EventoCandidato } from '@/lib/eventi-proposti'
import { GRUPPI, GRUPPI_PROVINCIA_PALERMO, TUTTI_I_COMUNI, gruppoDiOggi, gruppoPalermoDiOggi, oggiRoma, type Comune } from './rotazione'
import { cercaEventiConClaude } from './claude'
import { cercaEventiConGemini } from './gemini'
import { paroleTitolo, similarita } from './similarita'
import { registraRicerca } from './registro'

// ─── Ricerca automatica eventi: la logica, senza dipendenze da Next ───
// Usata da netlify/functions/ricerca-eventi-background.mts (quella automatica)
// e dalla route /api/cron/ricerca-eventi. Qui non si possono importare next/*
// né usare revalidatePath: la funzione Netlify gira fuori da Next. Non serve:
// gli eventi nascono 'in_revisione' e le pagine admin sono sempre dinamiche.

export interface OpzioniRicerca {
  /** Query string della chiamata: slot, comune, gruppo, prova, motore, modello. */
  params: URLSearchParams
  origine: 'cron' | 'manuale'
  /** Secondi a disposizione prima che la piattaforma interrompa la funzione. */
  durataMassima: number
}

const GIORNI_FINESTRA = 42
const LUNGHEZZA_MINIMA_DESCRIZIONE = 400

function aggiungiGiorni(iso: string, giorni: number): string {
  const d = new Date(`${iso}T12:00:00Z`)
  d.setUTCDate(d.getUTCDate() + giorni)
  return d.toISOString().slice(0, 10)
}

function normalizzaUrl(u: string): string {
  return u.trim().toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/^www\./, '')
    .replace(/#.*$/, '')
    .replace(/\/+$/, '')
}

function distanzaGiorni(a: string, b: string): number {
  return Math.abs(new Date(`${a}T12:00:00Z`).getTime() - new Date(`${b}T12:00:00Z`).getTime()) / 86400000
}

interface Scarto { titolo: string; motivo: string }

/**
 * Verifica indipendente della fonte: il server apre la pagina e controlla che
 * esista (HTTP 200), che parli del 2026 e che contenga buona parte delle
 * parole significative del titolo. Serve quando il motore di ricerca non
 * restituisce gli URL visti (es. Gemini) e blocca comunque le fonti inventate.
 * Pagine non leggibili dal server (es. Facebook/Instagram) non passano: in
 * dubbio si scarta.
 */
async function verificaPaginaFonte(url: string, titolo: string): Promise<string | null> {
  try {
    const res = await fetch(url, {
      redirect: 'follow',
      signal: AbortSignal.timeout(10000),
      headers: { 'user-agent': 'Mozilla/5.0 (compatible; moesco-verifica-fonti/1.0; +https://www.moesco.it)' },
    })
    if (!res.ok) return `pagina fonte non raggiungibile (HTTP ${res.status})`
    const html = (await res.text()).slice(0, 2_000_000)
    const testo = slugify(html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' '))
    if (!testo.includes('2026')) return 'la pagina fonte non menziona il 2026'
    const parole = [...paroleTitolo(titolo)]
    if (parole.length) {
      const trovate = parole.filter(p => testo.includes(p)).length
      if (trovate / parole.length < 0.6) return `la pagina fonte non contiene il titolo (${trovate}/${parole.length} parole)`
    }
    return null
  } catch (e) {
    return `pagina fonte non leggibile (${e instanceof Error ? e.name : 'errore'})`
  }
}

async function valida(
  c: EventoCandidato,
  oggi: string,
  fine: string,
  urlVisti: Set<string>,
  esistenti: Array<{ titolo: string; data: string }>,
  giaAccettati: EventoCandidato[],
): Promise<string | null> {
  if (!c.titolo?.trim()) return 'titolo mancante'
  if (!/^\d{4}-\d{2}-\d{2}$/.test(c.dataInizio || '')) return 'dataInizio non valida'
  if (c.dataFine && !/^\d{4}-\d{2}-\d{2}$/.test(c.dataFine)) return 'dataFine non valida'
  if (c.oraInizio && !/^\d{2}:\d{2}$/.test(c.oraInizio)) return 'oraInizio non valida'
  if (c.oraFine && !/^\d{2}:\d{2}$/.test(c.oraFine)) return 'oraFine non valida'
  if (c.dataInizio < oggi || c.dataInizio > fine) return `data ${c.dataInizio} fuori finestra`
  if (c.dataFine && c.dataFine < c.dataInizio) return 'dataFine precedente a dataInizio'
  if ((c.descrizione?.length ?? 0) < LUNGHEZZA_MINIMA_DESCRIZIONE) return 'descrizione troppo corta'
  if (!/^https?:\/\//.test(c.fonteRicerca || '')) return 'fonteRicerca mancante o non è un URL'

  for (const e of esistenti) {
    const sim = similarita(c.titolo, e.titolo)
    if (sim >= 0.8 || (sim >= 0.5 && distanzaGiorni(c.dataInizio, e.data) <= 3)) {
      return `duplicato di "${e.titolo}" (${e.data})`
    }
  }
  for (const a of giaAccettati) {
    if (similarita(c.titolo, a.titolo) >= 0.6 && distanzaGiorni(c.dataInizio, a.dataInizio) <= 3) {
      return `doppione interno di "${a.titolo}"`
    }
  }

  // La fonte deve essere un URL effettivamente visto nei risultati di ricerca
  // oppure una pagina reale che il server riesce ad aprire e che parla
  // davvero dell'evento: blocca le fonti inventate.
  const fonte = normalizzaUrl(c.fonteRicerca)
  const vista = [...urlVisti].some(u => {
    const n = normalizzaUrl(u)
    return n === fonte || n.split('?')[0] === fonte.split('?')[0]
  })
  if (!vista) {
    const problema = await verificaPaginaFonte(c.fonteRicerca, c.titolo)
    if (problema) return problema
  }
  return null
}

export async function eseguiRicerca(
  sb: SupabaseClient,
  { params, origine, durataMassima }: OpzioniRicerca,
): Promise<{ status: number; corpo: Record<string, unknown> }> {
  const inizio = Date.now()
  const prova = params.get('prova') === '1'
  const oggi = oggiRoma().iso
  const fine = aggiungiGiorni(oggi, GIORNI_FINESTRA)

  // ── Scelta del comune ──
  let comune: Comune | undefined
  let gruppo: number | null = null
  let slot: number | null = null
  const slugForzato = params.get('comune')
  if (slugForzato) {
    comune = TUTTI_I_COMUNI.find(c => c.slug === slugForzato)
    if (!comune) return { status: 400, corpo: { ok: false, errore: `Comune "${slugForzato}" non in rotazione.` } }
  } else {
    // Slot 0-5: provincia di Trapani + Palermo città; slot 6-11: resto della provincia di Palermo.
    slot = Number(params.get('slot') ?? '0')
    const palermitano = slot >= 6
    const elenco = palermitano ? GRUPPI_PROVINCIA_PALERMO : GRUPPI
    const gruppoParam = params.get('gruppo')
    gruppo = gruppoParam != null ? Number(gruppoParam) : (palermitano ? gruppoPalermoDiOggi() : gruppoDiOggi())
    if (!Number.isInteger(gruppo) || gruppo < 0 || gruppo >= elenco.length) {
      return { status: 400, corpo: { ok: false, errore: 'Parametro gruppo non valido.' } }
    }
    comune = elenco[gruppo][palermitano ? slot - 6 : slot]
    if (!comune) {
      // Il gruppo di oggi ha meno comuni di questo slot: niente da fare,
      // ma si registra comunque che il cron è passato.
      await registraRicerca(sb, {
        origine, esito: 'nessun_comune', gruppo, slot, prova, durata_ms: Date.now() - inizio,
      })
      return { status: 200, corpo: { ok: true, gruppo, slot, messaggio: 'Nessun comune per questo slot oggi.' } }
    }
  }

  // ── Dedup: eventi già a DB per il comune, TUTTI gli stati (service role) ──
  const { data: geo } = await sb
    .from('geo_nodi').select('id').eq('slug', comune.slug).eq('tipo', 'comune').maybeSingle()
  if (!geo) {
    return { status: 500, corpo: { ok: false, errore: `Comune "${comune.slug}" non trovato in geo_nodi.` } }
  }
  const geoId = (geo as { id: string }).id
  const { data: righe } = await sb
    .from('eventi').select('titolo, data_inizio')
    .eq('geo_nodo_id', geoId)
    .gte('data_inizio', aggiungiGiorni(oggi, -60))
  const esistenti = ((righe ?? []) as Array<{ titolo: string; data_inizio: string }>)
    .map(r => ({ titolo: r.titolo, data: r.data_inizio.slice(0, 10) }))

  const { data: cat } = await sb.from('categorie').select('slug, nome').eq('attiva', true)
  const categorie = (cat ?? []) as Array<{ slug: string; nome: string }>

  // ── Ricerca (timeout interno per restare sotto durataMassima) ──
  const motore = (params.get('motore') || process.env.MOTORE_RICERCA_EVENTI?.trim()
    || (process.env.GEMINI_API_KEY ? 'gemini' : 'claude')) === 'claude' ? 'claude' : 'gemini'
  const modelloParam = params.get('modello')?.trim()
  const modelloForzato = modelloParam && /^[a-z0-9.\-]{3,60}$/.test(modelloParam) ? modelloParam : undefined
  const timeout = AbortSignal.timeout((durataMassima - 25) * 1000)
  // Al modello si passano solo gli eventi da oggi in poi: con l'elenco completo
  // (Palermo ne ha ~90 negli ultimi 60 giorni) Gemini concludeva che non c'era
  // nulla da cercare e rispondeva senza fare ricerche (2/11/2026). Il controllo
  // dei doppioni in valida() usa comunque l'elenco completo.
  const contesto = { comune, oggiIso: oggi, fineFinestraIso: fine, eventiEsistenti: esistenti.filter(e => e.data >= oggi), categorie }
  let esito
  try {
    esito = motore === 'claude'
      ? await cercaEventiConClaude(contesto, timeout)
      : await cercaEventiConGemini(contesto, timeout, modelloForzato)
  } catch (e) {
    const errore = e instanceof Error ? e.message : String(e)
    console.error(`[ricerca-eventi] ${motore} ${comune.slug}: ${errore}`)
    await registraRicerca(sb, {
      origine, esito: 'errore', comune: comune.slug, gruppo, slot, motore, prova,
      durata_ms: Date.now() - inizio, errore,
    })
    return { status: 502, corpo: { ok: false, motore, comune: comune.slug, errore } }
  }

  // ── Validazione e dedup dei candidati ──
  const slugValidi = new Set(categorie.map(c => c.slug))
  const accettati: EventoCandidato[] = []
  const scartati: Scarto[] = []
  for (const c of esito.candidati) {
    const motivo = await valida(c, oggi, fine, esito.urlVisti, esistenti, accettati)
    if (motivo) { scartati.push({ titolo: c.titolo || '(senza titolo)', motivo }); continue }
    if (c.categorieSlugs) c.categorieSlugs = c.categorieSlugs.filter(s => slugValidi.has(s))
    accettati.push(c)
  }

  // ── Locandina, quando esiste (non obbligatoria) ──
  // Si cerca solo se resta tempo: la funzione ha un limite di durataMassima.
  const scadenzaLocandine = inizio + (durataMassima - 40) * 1000
  const locandine: Array<{ titolo: string; immagine: string; pagina: string }> = []
  for (const c of accettati) {
    if (Date.now() > scadenzaLocandine) break
    const trovata = await cercaLocandina(c, scadenzaLocandine)
    if (!trovata) continue
    if (prova) {
      locandine.push({ titolo: c.titolo, immagine: trovata.url, pagina: trovata.pagina })
      continue
    }
    const url = await caricaLocandina(sb, trovata, c.titolo)
    if (url) {
      c.immagineCopertina = url
      locandine.push({ titolo: c.titolo, immagine: url, pagina: trovata.pagina })
    }
  }

  // ── Inserimento in coda di revisione ──
  let risultati: Awaited<ReturnType<typeof inserisciCandidati>>['risultati'] = []
  if (!prova && accettati.length) {
    try {
      const r = await inserisciCandidati(sb, accettati)
      risultati = r.risultati
    } catch (e) {
      const errore = e instanceof Error ? e.message : String(e)
      await registraRicerca(sb, {
        origine, esito: 'errore', comune: comune.slug, gruppo, slot, motore, prova,
        ricerche_web: esito.ricercheWeb, proposti: accettati.length, scartati: scartati.length,
        durata_ms: Date.now() - inizio, errore: `inserimento: ${errore}`,
      })
      return { status: 500, corpo: { ok: false, comune: comune.slug, errore } }
    }
  }

  const report = {
    ok: true,
    prova,
    motore,
    comune: comune.slug,
    gruppo,
    finestra: `${oggi} → ${fine}`,
    ricercheWeb: esito.ricercheWeb,
    token: { input: esito.tokenInput, output: esito.tokenOutput },
    proposti: prova ? accettati.map(a => ({ titolo: a.titolo, data: a.dataInizio, fonte: a.fonteRicerca })) : risultati,
    scartati,
    locandine,
    note: esito.note,
    diagnostica: esito.diagnostica,
  }
  console.log(`[ricerca-eventi] ${JSON.stringify(report)}`)
  await registraRicerca(sb, {
    origine, esito: 'ok', comune: comune.slug, gruppo, slot, motore, prova,
    ricerche_web: esito.ricercheWeb,
    proposti: accettati.length,
    inseriti: prova ? 0 : risultati.filter(r => r.ok).length,
    scartati: scartati.length,
    durata_ms: Date.now() - inizio,
    dettaglio: {
      proposti: report.proposti, scartati, locandine, note: esito.note,
      query: (esito.diagnostica as { query?: unknown } | undefined)?.query,
      tentativi: (esito.diagnostica as { tentativi?: unknown } | undefined)?.tentativi,
    },
  })
  return { status: 200, corpo: report }
}
