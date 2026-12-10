export type TipoGeoNodo = 'regione' | 'provincia' | 'comune' | 'quartiere'

export interface GeoNodo {
  id: string
  parentId: string | null
  tipo: TipoGeoNodo
  nome: string
  slug: string
  path: string
}

export interface Categoria {
  id: string
  nome: string
  slug: string
  icona: string
  colore: string
  ordinamento: number
}

export type StatoEvento    = 'bozza' | 'in_revisione' | 'approvato' | 'rifiutato' | 'sospeso' | 'scaduto'
export type StatoAttivita  = 'bozza' | 'pubblicato' | 'archiviato'
export type LivelloAttivita = 'facile' | 'medio' | 'esperto'

export interface Attivita {
  id: string
  titolo: string
  slug: string
  descrizioneBreve: string | null
  descrizione: string | null
  quando: string | null
  target: string | null
  gratuito: boolean
  prezzoMin: number | null
  prezzoMax: number | null
  durata: string | null
  livello: LivelloAttivita | null
  sitoUfficiale: string | null
  emailContatto: string | null
  telefonoContatto: string | null
  urlPrenotazione: string | null
  /** URL della fonte pubblica da cui l'attività è stata individuata dalla
   *  procedura di ricerca automatica. Null per le attività inserite a mano
   *  o proposte direttamente dagli organizzatori. */
  fonteUrl: string | null
  immagineCopertura: string | null
  stato: StatoAttivita
  geoNodo: GeoNodo
  categorie: Categoria[]
  organizzatore: {
    id: string
    nome: string
    slug: string
  } | null
  /** Adatta all'inverno (metadata.inverno nel DB): compare in «Da fare in inverno». */
  inverno?: boolean
  /** Credito della foto (metadata.foto_credito): testo e link, mostrati sotto l'immagine. */
  fotoCredito?: { testo: string; url?: string } | null
  /** Esperienze proposte, mostrate come riquadri (metadata.esperienze). */
  esperienze?: Array<{ titolo: string; testo: string; durata?: string }>
  /** Testo al posto del prezzo, es. «Tariffe sulla piattaforma ufficiale» (metadata.nota_prezzo). */
  notaPrezzo?: string | null
  /** Altre foto (metadata.galleria), mostrate per intero sotto le esperienze, ognuna col suo credito. */
  galleria?: Array<{ url: string; alt: string; credito?: string }>
}

export interface Evento {
  id: string
  titolo: string
  slug: string
  descrizioneBreve: string | null
  descrizione: string | null
  // immagine diretta (legacy, non usare per nuovi contenuti)
  immagineCopertura: string | null
  // immagine da media_assets — unica fonte autorizzata
  mediaAssetUrl: string | null
  mediaAssetAlt: string | null
  luogoNome: string | null
  indirizzo: string | null
  lat: number | null
  lng: number | null
  dataInizio: string
  dataFine: string | null
  tuttoIlGiorno: boolean
  gratuito: boolean
  prezzoMin: number | null
  prezzoMax: number | null
  // Prezzo testo libero (script festival), fallback quando prezzoMin è null
  prezzoTesto: string | null
  urlBiglietti: string | null
  sitoUfficiale: string | null
  /** URL della fonte pubblica da cui l'evento è stato individuato dalla
   *  procedura di ricerca automatica. Null per gli eventi inseriti a mano
   *  o pubblicati direttamente dagli organizzatori. */
  fonteRicerca?: string | null
  emailContatto: string | null
  telefonoContatto: string | null
  urlPrenotazione: string | null
  stato: StatoEvento
  // Scelto manualmente in admin per la sezione "In primo piano" della homepage
  inEvidenza: boolean
  // Testo esteso opzionale per la card "In primo piano"; se null si usa descrizione
  testoArticolo: string | null
  geoNodo: GeoNodo
  categorie: Categoria[]
  organizzatore: {
    id: string
    nome: string
    slug: string
    logoUrl: string | null
  }
}
