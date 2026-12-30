import type { Config } from '@netlify/functions'

// Sveglia della ricerca eventi: lun/mer/ven, ogni ora dalle 04 alle 15 UTC, un
// comune per volta: slot 0-5 (04-09 UTC) provincia di Trapani + Palermo città,
// slot 6-11 (10-15 UTC) resto della provincia di Palermo. Le funzioni pianificate durano al massimo 30
// secondi, quindi questa avvia soltanto ricerca-eventi-background.
export default async () => {
  const segreto = process.env.CRON_SECRET?.trim()
  if (!segreto) throw new Error('CRON_SECRET non impostata su Netlify: ricerca non avviata.')
  const slot = new Date().getUTCHours() - 4
  if (slot < 0 || slot > 11) return
  const res = await fetch(`${process.env.URL}/.netlify/functions/ricerca-eventi-background?slot=${slot}`, {
    method: 'POST',
    headers: { authorization: `Bearer ${segreto}`, 'x-moesco-origine': 'cron' },
  })
  if (!res.ok) throw new Error(`Avvio ricerca non riuscito: HTTP ${res.status}`)
}

export const config: Config = { schedule: '0 4-15 * * 1,3,5' }
