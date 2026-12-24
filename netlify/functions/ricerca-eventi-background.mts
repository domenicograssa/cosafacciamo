import { createClient } from '@supabase/supabase-js'
import { richiestaAutorizzata } from '../../src/lib/api-auth'
import { eseguiRicerca } from '../../src/lib/ricerca-eventi/esegui'

// Ricerca eventi per UN comune. Il nome finisce in "-background": Netlify
// risponde subito 202 e la lascia girare fino a 15 minuti. L'esito non torna a
// chi chiama: si legge su /admin/registro-ricerche.
// Prova senza inserire nulla (stessi parametri della vecchia route):
//   curl -X POST -H "Authorization: Bearer $CRON_SECRET" \
//     "https://www.moesco.it/.netlify/functions/ricerca-eventi-background?comune=erice&prova=1"
export default async (req: Request) => {
  if (!richiestaAutorizzata(req)) {
    console.error('[ricerca-eventi] richiesta non autorizzata')
    return
  }
  const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
  const { status, corpo } = await eseguiRicerca(sb, {
    params: new URL(req.url).searchParams,
    origine: req.headers.get('x-moesco-origine') === 'cron' ? 'cron' : 'manuale',
    durataMassima: 600,
  })
  if (status !== 200) console.error('[ricerca-eventi]', status, JSON.stringify(corpo))
}
