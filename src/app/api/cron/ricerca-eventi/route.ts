import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import { richiestaAutorizzata } from '@/lib/api-auth'
import { eseguiRicerca } from '@/lib/ricerca-eventi/esegui'

// ─── Ricerca automatica eventi (sostituisce il task pianificato di Cowork) ───
//
// Dal 24/12/2026 (sito su Netlify) la ricerca automatica gira nelle funzioni in
// netlify/functions, che hanno 15 minuti. Questa route usa la stessa logica
// (src/lib/ricerca-eventi/esegui.ts) e resta per lo sviluppo locale: su Netlify
// una richiesta normale viene interrotta molto prima della fine di una ricerca.
//
// Motore di ricerca: Gemini (gratuito) se è impostata GEMINI_API_KEY, altrimenti
// Claude (a pagamento, ANTHROPIC_API_KEY). Si può forzare con la variabile
// MOTORE_RICERCA_EVENTI=gemini|claude o con ?motore=gemini|claude.
//
// Per ogni comune: legge gli eventi già a DB (tutti gli stati, via service
// role), chiede al modello con ricerca web di trovare eventi reali nelle
// prossime ~6 settimane, scarta i candidati non validi o duplicati e inserisce
// il resto in coda di revisione ('in_revisione'). Nulla viene pubblicato.
//
// Auth: "Authorization: Bearer <CRON_SECRET>".
//
// Parametri (query string):
//   slot=N        posizione del comune nel gruppo di oggi (0-5)
//   comune=slug   forza un comune specifico (test/recuperi manuali)
//   gruppo=N      forza il gruppo (0-4) invece di quello calcolato
//   prova=1       dry-run: esegue la ricerca ma NON inserisce nulla
//   motore=gemini|claude  forza il motore di ricerca
//   modello=...   forza il modello Gemini (solo per prove)

export const dynamic = 'force-dynamic'
export const maxDuration = 300 // secondi

export async function GET(req: NextRequest) {
  if (!richiestaAutorizzata(req)) {
    return NextResponse.json({ ok: false, errore: 'Non autorizzato.' }, { status: 401 })
  }
  const { status, corpo } = await eseguiRicerca(await createAdminClient(), {
    params: new URL(req.url).searchParams,
    origine: 'manuale',
    durataMassima: maxDuration,
  })
  return NextResponse.json(corpo, { status })
}
