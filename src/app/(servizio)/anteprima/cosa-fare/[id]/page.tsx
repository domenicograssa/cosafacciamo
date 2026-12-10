import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { getAttivitaPerAnteprima } from '@/lib/queries/attivita'
import SchedaAttivita from '@/components/activities/SchedaAttivita'

// ─── Anteprima riservata di una scheda «Cosa fare» non pubblicata ──────────
// Serve a mandare l'anteprima a un'azienda prima della pubblicazione (prima
// volta: Tenuta Gorghi Tondi, 10/12/2026). L'indirizzo contiene l'id della
// scheda (UUID, non indovinabile), non è collegato da nessuna parte, è
// escluso da robots.txt e la pagina dichiara noindex. Mostra anche le bozze.

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Anteprima scheda',
  robots: { index: false, follow: false, nocache: true },
}

export default async function AnteprimaAttivita({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const attivita = await getAttivitaPerAnteprima(id)
  if (!attivita) notFound()

  return (
    <>
      <div className="bg-sky-700 text-white text-sm">
        <p className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5">
          <strong>Anteprima riservata</strong> — questa scheda {attivita.stato === 'pubblicato' ? 'è pubblicata' : 'non è ancora pubblicata'} su moesco.it.
          Il testo e l&apos;immagine sono quelli che compariranno nella pagina pubblica.
        </p>
      </div>
      <SchedaAttivita
        attivita={attivita}
        correlate={[]}
        lang="it"
        paginaUrl={`https://www.moesco.it/cosa-fare/${attivita.slug}`}
      />
    </>
  )
}
