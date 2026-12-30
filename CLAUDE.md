# moesco — istruzioni per Claude Code

Portale eventi e attività della provincia di Trapani (+ Palermo città): **www.moesco.it**.
**Zona coperta: provincia di Trapani e intera provincia di Palermo** (città e tutti i comuni,
frazioni comprese). Decisione di Domenico del 30/12/2026, dopo un breve ritorno ai soli Trapani
+ Palermo città nello stesso giorno: i 37 eventi della provincia di Palermo sospesi quel giorno
sono di nuovo `approvato`. Dal 30/12/2026 la ricerca automatica copre anche gli altri 81 comuni palermitani
(`GRUPPI_PROVINCIA_PALERMO` in `rotazione.ts`, turistici in testa; nodi `geo_nodi` creati quel giorno).
Proprietario: Domenico Grassa. Questo file raccoglie il contesto e le regole imparate
sul campo fino al 30/9/2026 (prima il lavoro si faceva con Cowork). Tienilo aggiornato
quando una decisione o una lezione nuova vale anche per le sessioni future.

## Come lavorare con Domenico

- Rispondi sempre in **italiano**, in modo chiaro e senza gergo inutile.
- Domenico non è uno sviluppatore: quando deve fare qualcosa lui (Vercel, Google AI
  Studio, Supabase, GitHub), guidalo **passo passo**, un'azione per volta, dicendo
  esattamente dove cliccare e cosa deve vedere.
- Segreti (chiavi API, `CRON_SECRET`, token): non chiedergli mai di incollarli in chat
  né di mandare screenshot che li mostrano. Se servono in un comando, fai in modo che
  li legga da `.env.local` o li copi negli appunti (`… | tr -d '\n' | pbcopy`).
- Prima di azioni irreversibili o visibili al pubblico (push in produzione, modifiche
  massive al DB, pubblicazione di eventi) chiedi conferma.

## Stack

- **Next.js 16** (App Router, React 19, Tailwind 4) in `src/`. `next.config.ts` ha
  `typescript.ignoreBuildErrors: true`: il repo ha errori TS preesistenti sparsi, quindi
  per verificare le tue modifiche lancia `npx tsc --noEmit` e guarda **solo** gli errori
  nei file che hai toccato.
- **Supabase** (Postgres + Auth + Storage), progetto `irtewoirgrberzlvsxso`.
  Client in `src/lib/supabase/server.ts`: `createClient()` (utente, rispetta RLS) e
  `createAdminClient()` (service role, bypassa RLS, solo server-side).
- **Netlify** (piano gratuito, progetto `shiny-parfait-4e68fd`): dal 24/12/2026 il sito è
  qui. Deploy automatico a ogni push su `main`, configurazione in `netlify.toml`.
  Il vecchio progetto **Vercel** (`cosafacciamo`) è sospeso: vedi «Passaggio a Netlify».
- Repo GitHub: `domenicograssa/cosafacciamo`.
- Email: Resend, mittente `info@moesco.it`. Traduzione EN: DeepL (`src/lib/traduzione.ts`).

### Variabili d'ambiente (Vercel → Settings → Environment Variables)
`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`,
`CRON_SECRET`, `GEMINI_API_KEY`, `GEMINI_MODEL` (= `gemini-3.5-flash-lite`),
`DEEPL_API_KEY`, `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `NOTIFICA_EMAIL`, `ADMIN_EMAIL`.
Modello di riferimento: `.env.local.example`. Dopo aver cambiato una variabile su Vercel
serve un nuovo deploy (Redeploy o push). Attenzione agli "a capo" finali nei valori:
Vercel li rifiuta nelle intestazioni HTTP (successo il 29/9/2026 con `CRON_SECRET`).

### Sessioni cloud di Claude Code (claude.ai/code, dal 1/10/2026)

- Ambiente cloud **"Moesco"**: rete *Personalizzata* con `www.moesco.it` e
  `irtewoirgrberzlvsxso.supabase.co` (+ elenco predefinito dei gestori di pacchetti).
  Altri siti (es. `gibellina2026.it`) sono bloccati finché Domenico non li aggiunge.
- Le chiavi sono **Credenziali API** dell'ambiente: il proxy le aggiunge da solo alle
  richieste, Claude non le vede e non ci sono variabili d'ambiente da leggere.
  - `moesco CRON` → host `www.moesco.it`, `Authorization: Bearer <CRON_SECRET>`.
    Basta chiamare gli endpoint di servizio senza header.
  - `Supabase moesco` → host Supabase, `Authorization: Bearer <service_role legacy JWT>`.
    L'header `apikey` va passato a mano con la chiave **anon pubblica** (è nel bundle JS
    del sito, es. pagina `/accedi`): con le due insieme la richiesta gira come service role.
    La chiave nuova `sb_secret_…` NON funziona qui: il modulo forza il prefisso "Bearer".
- I valori dei segreti su Vercel sono di tipo *Secret*: non si possono rileggere. Se
  serve un valore, va rigenerato (es. `openssl rand -hex 32 | tr -d '\n' | pbcopy`),
  messo su Vercel + credenziale Claude, poi Redeploy. `CRON_SECRET` è stata rigenerata il 1/10/2026 e di nuovo il 27/12/2026 per Netlify:
  Claude può scriverla da solo con il connettore Netlify (`manage-env-vars`, contesto
  production, segreta); Domenico la incolla nella credenziale «moesco CRON»; poi serve una pubblicazione.
- In modalità "Auto" il classificatore blocca letture/scritture sul DB di produzione:
  Domenico deve passare ad "Accetta modifiche" e approvare i comandi.
- Vercel Hobby: **le anteprime falliscono se il commit è firmato da un autore non
  membro del team** (es. "Claude"). Il merge della PR su GitHub crea un commit firmato
  da Domenico e la produzione si pubblica regolarmente. Per evitare le email di errore,
  `vercel.json` disattiva le anteprime dei rami `claude/*` (`git.deploymentEnabled`).
- Vercel Hobby: **4 ore di CPU al mese** (Fluid Active CPU), oltre il limite il sito viene
  sospeso; a ottobre-novembre 2026 il consumo era di 6-7 minuti al giorno (~80% del mese).
  Fino al 6/11/2026 tutte le pagine erano dinamiche perché il layout leggeva la lingua
  con `headers()`. Ora le pagine pubbliche stanno in `src/app/[lang]/` (il middleware
  riscrive `/x` in `/it/x`, `/en/x` resta com'è, `/it/x` fa redirect a `/x`) e sono
  statiche con `revalidate`; admin, dashboard e accedi stanno in `src/app/(servizio)/`
  (secondo layout radice, solo italiano). Regole per non tornare indietro:
  - nelle pagine pubbliche la lingua si prende con `langDaParams(params)`; **mai**
    `getLang()`, `headers()`, `cookies()` o `searchParams` lato server (rendono la pagina
    dinamica). `getLang()` resta solo per le Server Action. I filtri di `/eventi`
    (`?comune=`, `?q=`…) li legge `EventiList` nel browser.
  - per invalidare usa `revalidatePath` da `@/lib/cache` (percorso visibile, es.
    `/eventi/slug`: invalida sia `/it/…` sia `/en/…`), non quello di `next/cache`.
  - dopo `next build` controlla nella tabella delle rotte che le pagine pubbliche siano
    `●` (statiche) e non `ƒ`.
  `Vercel-CDN-Cache-Control` in `next.config.ts` NON funziona su route dinamiche (provato
  il 6/11/2026). Il robots.txt blocca i crawler che non portano visite. Le ricerche
  complete su 26 comuni lanciate a mano consumano CPU: non abusarne.
- **Sospensione del 24/12/2026**: account Vercel messo in pausa (tutto il sito in 402
  `DEPLOYMENT_DISABLED`) per aver superato le 4 ore di CPU. Si sblocca solo passando a Pro
  o aspettando 30 giorni (23/1/2027): nessuna modifica al codice lo riattiva. Vercel avvisa
  per email al 75% e al 100%, poi sospende dopo 24 ore: a quelle email bisogna reagire subito.
  Per ridurre i consumi `revalidate` è salito a 1 ora (homepage), 6 ore (elenchi e località),
  24 ore (schede, sitemap, llms.txt) e i file statici non passano più dal middleware.
  Non riabbassare questi tempi: le modifiche dal pannello aggiornano le pagine da sole; dopo
  modifiche dirette su Supabase va chiamato `/api/revalidate?path=…`, altrimenti la scheda
  resta vecchia fino a 24 ore.
- **Passaggio a Netlify** (24/12/2026): dominio principale `www.moesco.it`, `moesco.it` fa
  redirect. DNS su Aruba: record A `@` → `75.2.60.5` (prima Vercel, `76.76.21.21`). Mai
  cambiare i nameserver né attivare Netlify DNS: c'è la posta `info@moesco.it`.
  Le variabili d'ambiente stanno in Netlify → Project configuration → Environment variables
  (stessi nomi elencati sopra); dopo averle cambiate serve un nuovo deploy. Il 24/12/2026
  c'erano solo le tre di Supabase. Senza `ADMIN_EMAIL` il pannello è chiuso a tutti, senza
  `CRON_SECRET` gli endpoint di servizio rifiutano tutto: è voluto, non tornare ai vecchi
  ripieghi (prima, senza `ADMIN_EMAIL`, entrava nel pannello chiunque avesse un account).
  **Crediti Netlify** (dal 26/12/2026 piano **Personal** a pagamento: 1.000 crediti al mese
  invece dei 300 del piano gratuito; ciclo dal 7 al 6; 891 disponibili il 30/12/2026; a zero il sito va in pausa;
  saldo su app.netlify.com → team domenicograssa → Billing / Usage, non leggibile dal connettore): ogni pubblicazione su `main` ne costa 15, il traffico 20 per GB. Il 25/12/2026 ne
  erano già usati 236, di cui 195 per 13 pubblicazioni. Quindi: un solo push su `main` per
  gruppo di modifiche, provando prima sul ramo. Per ridurre il traffico i link usano
  `@/components/ui/Link` (senza precaricamento) e **mai** `next/link` direttamente; le
  immagini in `public/` vanno ridotte prima di aggiungerle (max 1200×1600, qualità 76).
  Il progetto Vercel si riattiva il 23/1/2027 con i suoi vecchi cron: va scollegato o
  cancellato prima, altrimenti le ricerche partono due volte.
- Vercel Hobby: **ottimizzazione immagini disattivata** (`images.unoptimized: true` in
  `next.config.ts`, 8/12/2026): aveva esaurito le 100.000 «cache writes» e il 75% delle
  5.000 «transformations» gratuite. Non riattivarla senza controllare Usage su Vercel.
- **Tipografia** (8/12/2026, richiesta di Domenico): titoli h1/h2 in Fraunces
  (`--font-titoli`), testi in Inter (`--font-testo`), caricati in `ShellSito.tsx`.
  Regola: peso normale per il discorso, grassetto solo per l'accento. Homepage
  sfoltita: 6 località in copertina + «Tutte le località», una sola «Prossimi eventi».
- Vercel Hobby: i **log runtime durano 1 ora**. Per vedere l'esito della ricerca
  automatica: Settings → Cron Jobs → Run sullo slot, poi Logs entro l'ora.

## Pubblicare il codice (git)

- **Mai `git add -A` / `git add .`**: nella cartella restano file di lavoro da non
  pubblicare (`batch*-jsonstring.txt`, `i18n-eventi-batch*.sql`,
  `public/eventi/test-write-check.txt`, `_tmp-*.mjs`…). Aggiungi sempre i percorsi espliciti.
  Lo script `../git-push.sh` fa `git add -A` con un messaggio fisso: non usarlo.
- Il remoto riceve commit da più postazioni: prima del push fai sempre
  `git pull --rebase` (il repo non ha `pull.rebase` configurato, un `git pull` secco si ferma).
  Se ci sono modifiche locali non committate, verifica prima se sono già sul remoto
  (`git fetch` + confronto) invece di scartarle alla cieca.
- Se compaiono lock (`.git/index.lock`, `HEAD.lock`), rimuovili con `rm -f` prima di riprovare.
- **Raggruppa i deploy**: un commit a fine lavoro o per gruppo di modifiche correlate,
  non un push per ogni ritocco. Le modifiche ai **dati** (Supabase) non richiedono deploy:
  il sito legge dal DB.
- Il remoto `origin` ha un token GitHub fine-grained scritto nell'URL (scadenza prevista
  6/11/2026). Se il push fallisce con 401 il token è scaduto: Domenico deve generarne uno
  nuovo (GitHub → Settings → Developer settings → Fine-grained tokens, solo repo
  `cosafacciamo`, Contents read/write). Meglio ancora: passare a un credential helper
  e togliere il token dall'URL.

## Modello dati (essenziale)

- **`geo_nodi`**: gerarchia geografica unica (`regione` → `provincia` → `comune` →
  `quartiere`) con `path` tipo `/sicilia/trapani/castelvetrano/`. Dettagli in
  `../architettura-geografica.md`.
  - ⚠️ Lo slug `trapani` esiste **due volte** (provincia e comune): filtra sempre anche
    per `tipo` (`tipo=eq.comune`), altrimenti prendi il nodo sbagliato. Il 22/9/2026 un
    dedup fatto senza filtro ha inserito Le Vie dei Tesori in quattro copie.
  - Le frazioni turistiche sono nodi `quartiere` con nome composto, es.
    "Castelvetrano - Selinunte" (slug `castelvetrano-selinunte`). Quando ne crei una,
    aggiungi la foto anche in `COMUNE_FOTO` (`src/data/comuni-immagini.ts`).
- **`eventi`**: `stato` ∈ `bozza | in_revisione | approvato | rifiutato | sospeso | scaduto`.
  Il sito pubblico mostra solo `approvato`. `slug_precedenti` conserva i vecchi slug
  (redirect permanente da `/eventi/[slug]`). `descrizione` = i fatti; `testo_articolo` =
  il racconto redazionale (sezione «Il racconto» e vetrina in homepage).
  Categorie via tabella ponte `eventi_categorie`. La categoria famiglie è `famiglie`:
  il doppione `per-famiglie` è stato unito e disattivato il 2/10/2026.
- Doppioni: il 2/10/2026 ne sono stati tolti 9 (stato `rifiutato` via
  `/api/approva-eventi`, nota "Doppione rimosso nella pulizia del 2/10/2026"). Nascono
  quando la ricerca propone lo stesso evento con un titolo diverso: in revisione
  controlla sempre luogo + data prima di approvare. Rifiutare un evento manda
  un'email all'organizzatore (anche a quello tecnico "Redazione moesco").
- **`attivita`**: esperienze/cose da fare (`/cosa-fare`), stato pubblico `pubblicato`.
  Da novembre a marzo in cima a `/cosa-fare` compare «Da fare in inverno» (dal 8/12/2026):
  mostra le attività con `metadata.inverno = true` (29 segnate a mano: degustazioni,
  corsi di cucina, saline, trekking, Mozia; escluse barche in mare aperto, sub, SUP).
  Nuova attività adatta all'inverno → aggiungi `"inverno": true` nel suo `metadata`.
  Altri campi in `metadata` (dal 10/12/2026, componente `SchedaAttivita.tsx`):
  `foto_credito {testo, url}` (credito sotto la foto, obbligatorio per foto concesse dalle
  aziende), `esperienze [{titolo, testo, durata}]` (riquadri), `nota_prezzo` (testo al posto
  del prezzo), `galleria [{url, alt, credito}]` (altre foto, mostrate intere; Gorghi Tondi ne ha 4
  di Walter Parrinello in `public/attivita/gorghi-tondi-*`). L'organizzatore tecnico «Redazione moesco» non viene mostrato.
  **Anteprima riservata** di una scheda in bozza: `https://www.moesco.it/anteprima/cosa-fare/<id>`
  (noindex, in robots.txt, legge con la service role). Si usa per far approvare le schede
  alle aziende prima di pubblicarle (Gorghi Tondi, 10/12/2026).
  **Consenso foto** (dicembre 2026): foto prese dai siti delle aziende solo dopo il loro sì
  per email. Saline Culcasi ha concesso 4 foto (in `public/attivita/saline-culcasi-*`);
  «Rituale dell'Oro Bianco» non è più proposto: scheda archiviata e redirect 301 in
  `next.config.ts`; la foto `featured/7.jpg` delle Saline non va mai usata.
- **Deployment Storage di Vercel** (10 GB sul piano Hobby, al 75% l'8/12/2026): ogni deploy
  è una copia completa di ~1.800 pagine. Raggruppa le pubblicazioni; oltre il limite Vercel
  cancella da solo i deploy più vecchi (il sito resta online).
- **RLS**: con la chiave anon si vedono solo gli eventi `approvato`. Per leggere o
  modificare righe in altri stati serve la service role (`SUPABASE_SERVICE_ROLE_KEY` in
  `.env.local`), passata sia come `apikey` sia come `Authorization: Bearer`.
- Cambi di stato degli eventi: usa `aggiornaStatoEventoCore` (`src/lib/eventi-stato.ts`),
  che gestisce email, organizzatore e invalidazione cache. Non fare UPDATE diretti sullo stato.

## Endpoint di servizio (auth: `Authorization: Bearer <CRON_SECRET>`, vedi `src/lib/api-auth.ts`)

- `POST /api/proponi-eventi` — inserisce eventi candidati, **sempre** `in_revisione`,
  organizzatore tecnico `ricerca-automatica-moesco`, `fonteRicerca` obbligatoria.
  Logica condivisa in `src/lib/eventi-proposti.ts`.
- `POST /api/approva-eventi` — cambia stato a eventi elencati per id.
- `POST /api/proponi-attivita` — come proponi-eventi ma per `attivita` (stato `bozza`).
- `GET /api/revalidate?path=…` — invalida la cache ISR (`path` ripetibile; in POST risponde 405).
- `POST /.netlify/functions/ricerca-eventi-background` — ricerca automatica eventi (sotto).

## Ricerca automatica eventi (dal 30/9/2026)

Sostituisce il vecchio task pianificato di Cowork. File:
`netlify/functions/ricerca-eventi-{cron,background}.mts`, `src/lib/ricerca-eventi/esegui.ts`
(la logica) e `{rotazione,gemini,claude}.ts` nella stessa cartella.

- **Quando**: `ricerca-eventi-cron` (funzione pianificata, max 30 s) lun/mer/ven, 12 slot orari
  (04–09 UTC Trapani + Palermo città, 10–15 UTC resto della provincia di Palermo in 14 gruppi da 6), avvia `ricerca-eventi-background` (max 15 minuti), un comune per chiamata.
  Il codice usato da queste funzioni non può importare `next/*`. Il `matcher` di
  `src/middleware.ts` deve escludere `/.netlify/`, altrimenti le funzioni danno 404 (25/12/2026). Rotazione di 26 comuni in 5 gruppi:
  `indice_gruppo = ((settimana_ISO − 1) × 3 + run) % 5`, con run lun=0, mer=1, ven=2.
- **Motore**: Gemini con ricerca Google tramite la **Interactions API**
  (`POST /v1beta/interactions`, `tools: [{type:'google_search'}]`, `response_format`
  con schema JSON). La vecchia `generateContent` con i modelli 3.x **non eseguiva la
  ricerca** e Gemini rispondeva a memoria dichiarando il falso: non tornarci.
  Claude (`ANTHROPIC_API_KEY`) resta come alternativa: `?motore=claude` o
  `MOTORE_RICERCA_EVENTI=claude`.
- **Costi**: la ricerca Google con i modelli Gemini 3.x NON è nel piano gratuito. Domenico
  ha attivato la fatturazione su Google AI Studio: account a consumo (Tier 1, pagamento
  posticipato, tetto di spesa 220 €), non prepagato; 5.000 ricerche/mese sono incluse.
  Controllo spesa: aistudio.google.com → Spesa.
- **Controlli prima dell'inserimento** (non allentarli): data nella finestra di 42 giorni,
  descrizione ≥ 400 caratteri, dedup contro tutti gli eventi del comune (tutti gli stati)
  e interno al lotto, e fonte verificata: o URL citato dal motore, oppure la pagina
  aperta dal server deve esistere, menzionare il 2026 e contenere ≥ 60% delle parole del titolo.
- **Prova senza inserire nulla**:
  POST a `https://www.moesco.it/.netlify/functions/ricerca-eventi-background?comune=<slug>&prova=1`
  con `Authorization: Bearer <CRON_SECRET>`. Risponde subito 202: l'esito si legge su
  `/admin/registro-ricerche`. La route `/api/cron/ricerca-eventi` serve solo in locale. Parametri utili:
  `gruppo=`, `slot=`, `motore=`, `modello=`. Il registro contiene `proposti` e `scartati`
  con motivo.
- I risultati si approvano a mano su `/admin/da-approvare` (dal 4/10/2026): una scheda per
  evento con fonte, avvisi di doppione/evento passato e bottoni Approva/Rifiuta.
- **Registro ricerche** (dal 1/11/2026): ogni chiamata alla route lascia una riga in
  `ricerche_eventi_log` (tabella creata da `registro-ricerche.sql`, solo service role),
  visibile su `/admin/registro-ricerche` con origine `cron` (intestazione `x-moesco-origine`) o
  `manuale`. È l'unico modo per sapere se il cron gira: i log di Vercel durano un'ora.
  Se la scrittura fallisce la ricerca prosegue comunque (`src/lib/ricerca-eventi/registro.ts`).
- **Locandina, quando esiste** (dal 2/12/2026, `src/lib/ricerca-eventi/locandina.ts`): per ogni
  evento accettato il server legge og:image dal sito ufficiale o dalla pagina fonte, esclude
  testate, portali, biglietterie e social, loghi/stemmi, immagini < 40 KB e foto d'archivio
  (anno nel percorso troppo vecchio); accetta solo siti di enti pubblici o il cui nome richiama
  l'evento o il luogo (dal 2/12/2026, dopo una foto presa da una testata locale), e la carica su Supabase Storage (`eventi-immagini/ricerca/`).
  Non è obbligatoria. In `/admin/da-approvare` compare in anteprima con l'avviso «trovata in
  automatico» e il bottone «Togli questa immagine».
- **Locandine mandate da Domenico**: vanno bene quelle ufficiali (Comune, teatro, organizzatore).
  Si possono caricare su Supabase Storage (`eventi-immagini/locandine/…`, URL pubblico nel campo
  `immagine_copertina`): compaiono subito, senza PR né deploy. `public/eventi/` resta valido.
  Controlla sempre data e giorno della settimana sulla locandina: il 1/12/2026 così sono emersi
  «Le serve» al posto di «Tre donne alte» e date sbagliate di EricèNatale e «La forma consumata».
- Gli scartati per fonte («non menziona il 2026», «non raggiungibile») vanno ricontrollati
  a mano: spesso l'evento è vero. Ma verifica sempre il **giorno della settimana**: il
  22/10/2026 «sabato 25 ottobre» era un articolo del 2025 (nel 2026 il 25/10 è domenica).

## Facebook (Metricool)

- La pagina Facebook di moesco è collegata a Metricool (brand `7344883`, fuso Europe/Rome),
  raggiungibile dal connettore Metricool delle sessioni Claude.
- Piano **gratuito: 20 pubblicazioni al mese**. Superato il limite i post vanno in errore
  fino al mese dopo (successo il 24/10/2026). Programma al massimo 18 post al mese.
- **Prima di programmare, leggi il calendario** (`getScheduledPosts`): il 10/10 e il
  20/10/2026 erano stati caricati due calendari uguali e sono usciti post doppi. I doppioni
  non si possono cancellare dal connettore: si trasformano in bozza (`draft: true`).
- Nei testi, link completi `https://www.moesco.it/...`; solo fatti presenti nella scheda
  dell'evento.

## Regole editoriali (valgono per qualunque inserimento di eventi/attività)

- **MAI INVENTARE.** Ogni evento deve avere una fonte reale, verificabile e con data 2026
  esplicita. Meglio zero eventi che uno incerto. Nel giugno 2026 uno script SQL ha
  pubblicato ~19 eventi inventati (`../bonifica-eventi-inventati-2026.sql`): mai
  inserimenti massivi via SQL con stato `approvato`.
- Trappole sulle fonti: portali con **anno riciclato** (vivasicilia.com, enjoysicilia.it,
  siciliainfesta.com: controlla "Start Date/End Date", non il titolo); **sagr.it** genera
  date 2026 per estrapolazione ("Text generated with AI"), vale solo come indizio;
  **giorno della settimana**: le sagre sono quasi sempre sabato/domenica, date
  domenica-lunedì fanno pensare a date traslate; i **festival in più città** vanno inseriti
  con le date della singola città.
- **Descrizioni ricche**, richiesta forte e ripetuta di Domenico: 3-5 paragrafi con storia
  ed edizione, programma e orari, ospiti, organizzatori, luoghi, prezzi e prenotazioni,
  atmosfera. Solo fatti confermati dalle fonti.
- Pubblicazione diretta (stato `approvato`) consentita solo se la descrizione è ricca e la
  fonte è primaria (sito del Comune, sito ufficiale evento/teatro) letta direttamente;
  altrimenti `in_revisione`.
- **Immagini**: mai foto prese da testate o portali (balarm, vivasicilia, itacanotizie…).
  Solo foto di Domenico, con diritti chiari o da Wikimedia Commons (verificate). Le
  locandine vanno in `public/eventi/` con percorso relativo nel campo immagine.
- `testo_articolo`: taglio da rivista, un dettaglio concreto in apertura, contesto sul
  luogo, niente enfasi promozionale.

## Note tecniche varie

- **Christmas edition** (dal 30/11/2026): striscia, lucine e neve si accendono da sole dal
  30 novembre al 6 gennaio (Epifania) di ogni anno, ora italiana. La neve cade **solo nella
  sezione «Natale» della homepage** (richiesta di Domenico del 3/12/2026), non su tutto il sito (`src/components/layout/NataleDecorazioni.tsx`,
  CSS in fondo a `globals.css`). La data la controlla il browser, non il server (le pagine
  sono statiche). Per spegnerla prima o cambiare periodo: modifica `SCRIPT_NATALE`.

- **Capodanno in piazza** (dal 26/12/2026): sezione temporanea della homepage, sopra «Natale».
  Compare dal 20 dicembre alle 6 del 1° gennaio e mostra da sola gli eventi approvati che
  iniziano la notte del 31 e hanno «Capodanno» o «San Silvestro» nel titolo o nella
  descrizione breve (`getEventiCapodanno`, `src/components/home/CapodannoInPiazza.tsx`).

- Nei form admin (`/admin/eventi/[slug]/modifica` ecc.) i campi sono React controllati:
  se li compili via browser automatizzato, simula digitazione vera, non impostare il valore.
- Il cambio del titolo di un evento rigenera lo slug e salva il vecchio in `slug_precedenti`:
  i post Facebook usano slug scritti a mano, quindi i vecchi link devono continuare a funzionare.
- `/llms.txt` (`src/app/llms.txt/route.ts`): presentazione del sito per gli assistenti AI
  (ChatGPT porta visite: 11 utenti su 37 a settembre 2026), con comuni, categorie e
  prossimi eventi approvati presi dal DB. Se cambiano le sezioni del sito, aggiornalo.
- Accessibilità: barriere note e non ancora risolte sono elencate in
  `/dichiarazione-accessibilita` (aria-live sui filtri, alt delle locandine). Se ne risolvi
  una, aggiorna anche quella pagina.
