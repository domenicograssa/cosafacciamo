'use client'

import { useState, useTransition } from 'react'
import { traduciEventiMancanti } from '@/app/actions/eventi'

// Bottone per l'admin: traduce con DeepL gli eventi approvati e non ancora
// conclusi che non hanno la versione inglese, un piccolo gruppo per volta. Si
// ferma quando un gruppo intero fallisce (es. caratteri mensili esauriti).
export default function TraduciMancantiBtn() {
  const [pending, startTransition] = useTransition()
  const [esito, setEsito] = useState<string | null>(null)

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          setEsito(null)
          startTransition(async () => {
            try {
              let tradotti = 0
              for (;;) {
                const r = await traduciEventiMancanti()
                tradotti += r.tradotti
                if (r.rimanenti === 0) {
                  setEsito(tradotti === 0
                    ? 'Nessun evento da tradurre: sono già tutti a posto.'
                    : `Fatto: ${tradotti} eventi tradotti.`)
                  return
                }
                if (r.tradotti === 0) {
                  setEsito(`Tradotti ${tradotti}, ne restano ${r.rimanenti}. Non riusciti: ${r.falliti.join(', ')}`)
                  return
                }
                setEsito(`Tradotti ${tradotti}, ne restano ${r.rimanenti}…`)
              }
            } catch (e) {
              setEsito(e instanceof Error ? e.message : 'Errore imprevisto')
            }
          })
        }}
        className="shrink-0 px-4 py-2 rounded-xl text-sm font-semibold bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 transition-colors"
      >
        {pending ? 'Traduzione in corso…' : '🌐 Traduci eventi mancanti (EN)'}
      </button>
      {esito && <p className="text-xs text-gray-500 max-w-xs text-right">{esito}</p>}
    </div>
  )
}
