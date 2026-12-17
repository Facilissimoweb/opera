# Opera — Laboratorio artistico e diario multimediale

Sito statico in [Eleventy 3](https://www.11ty.dev/) per un laboratorio artistico e un diario d'arte: quadri, fotografie, video, note di lavorazione e studi in corso nello stesso flusso cronologico. Il sito è pubblicato su Vercel: <https://opera-flame.vercel.app/>.

## Comandi

```bash
npm install       # installa le dipendenze
npm run start     # sviluppo locale con live reload (http://localhost:8080)
npm run build     # build di produzione nella cartella _site/
```

## Struttura

| Percorso | Contenuto |
| --- | --- |
| `content/` | Pagine e contenuti in Markdown/Nunjucks (`index.njk`, `laboratorio.njk`, `archivio.njk`, `cerca.njk`, `info.md`, `404.njk`) |
| `content/opere/` | Un file `.md` per ogni opera, foto, video o nota del diario |
| `content/poesie/` | Un file `.md` per ogni poesia (sezione Poesia, pagina `/poesia/`) |
| `_data/metadata.json` | Nome del sito, descrizione, URL, autore, email, immagine social, testi e link del piè di pagina |
| `_data/categorie.json` | Categorie del flusso (Quadri, Mixed media digitale, Foto, Video, Audio, Diario / Note, Poesia) e relative descrizioni |
| `_config/filters.js` | Filtri Nunjucks: date in italiano, filtro per categoria, raggruppamento per anno, embed video, Markdown in HTML |
| `_config/collections.js` | Collezioni `opere`, `laboratorio`, `evidenza`, `poesie`, `archivio` |
| `_includes/layouts/` | Layout: `base.njk`, `home.njk`, `page.njk`, `opera.njk`, `poesia.njk` |
| `_includes/partials/` | Partial: scheda nel flusso, filtri, elenco, player video e audio |
| `css/index.css` | Stili del sito (inclusi inline nella build) |
| `public/img/opere/` | Immagini delle opere (servite su `/img/opere/...`) |
| `public/audio/` | File audio delle opere (serviti su `/audio/...`) |
| `public/js/site.js` | Filtri, lightbox, caricamento video al clic e ricerca |
| `public/robots.txt` | Blocca i motori di ricerca: il sito è privato e non va indicizzato |
| `vercel.json` | Routing con barra finale, build e cache |
| `.pages.yml` | Configurazione di Pages CMS: campi modificabili dal browser e cartella immagini |

## Aggiungere contenuti dal browser (Pages CMS)

Il sito si gestisce dal browser con [Pages CMS](https://app.pagescms.org/) (gratuito), senza toccare il codice:

1. Apri <https://app.pagescms.org/> e accedi con GitHub usando l'account che ha accesso al repository `Facilissimoweb/opera`.
2. Installa l'app GitHub di Pages CMS solo sul repository `Facilissimoweb/opera`.
3. Apri il progetto: trovi **Opere e note**, **Poesie**, **Pagina Home**, **Pagina Laboratorio**, **Pagina Archivio**, **Pagina Poesia**, **Pagina Cerca**, **Pagina Info**, **Impostazioni sito**, **Categorie** e le librerie **Immagini** e **Audio**.
4. Per pubblicare un lavoro scegli **Opere e note → New entry**, compila i campi, carica l'immagine nel campo **Immagine** (e il file nel campo **File audio** se la categoria è Audio) e salva. Per una poesia scegli **Poesie → New entry** e incolla il testo nel campo **Poesia**. Ogni salvataggio crea un commit su `main`; Vercel ricostruisce il sito in circa un minuto.

Cosa cambi dalle voci del browser:

- **Pagina Home**: immagini in apertura (una o più, in rotazione automatica), sopratitolo, titolo grande, testo di apertura (anche su più paragrafi), testi dei due pulsanti, titoli e sopratitoli delle due sezioni e testi e indirizzi dei link. I testi stanno in `content/index.njk`, nel front matter.
- **Pagina Laboratorio**: titolo, sopratitolo, frase di apertura, immagini in apertura (una o più, in rotazione automatica), paragrafo introduttivo e testo quando l'elenco è vuoto (`content/laboratorio.njk`).
- **Pagina Archivio**: titolo, sopratitolo, frase di apertura e testo quando l'archivio è vuoto (`content/archivio.njk`).
- **Pagina Poesia**: titolo, sopratitolo, frase di apertura e testo quando non ci sono poesie (`content/poesia.njk`).
- **Pagina Cerca**: titolo, sopratitolo, frase di apertura, testo suggerimento nella casella e testo quando non ci sono risultati (`content/cerca.njk`).
- **Poesie**: titolo, data, testo della poesia, nota facoltativa, opere collegate e bozza (`content/poesie/`). Gli a capo restano com'è scritti; una riga vuota separa le strofe. Ogni poesia compare anche nel flusso della home, con il filtro **Poesia**, e nell'archivio.
- **Impostazioni sito**: nome, tagline, descrizione, autore, email, immagine social, riga e link del piè di pagina (`_data/metadata.json`).
- **Categorie**: nomi, nomi brevi, nomi singolari e descrizioni delle categorie, compresa Poesia (`_data/categorie.json`).

Solo gli utenti GitHub con accesso in scrittura al repository possono accedere come manager. Non invitare collaboratori se il sito deve restare gestito solo da te. La configurazione dei campi è in [.pages.yml](.pages.yml).

## Immagini in apertura (home e Laboratorio)

Si caricano dal campo **Immagini in apertura (hero)** di Pages CMS. Da file si scrive `immagini_hero: ["/img/opere/a.jpg", "/img/opere/b.jpg"]` nel front matter di `content/index.njk` o `content/laboratorio.njk`. Il campo accetta una lista o una singola immagine; voci vuote e doppioni vengono scartati.

- Con una sola immagine resta ferma. Con più immagini ruotano da sole ogni 6 secondi, con pallini per sceglierne una e il pulsante **Pausa / Riprendi**.
- La rotazione si ferma da sola quando il mouse passa sopra l'immagine o quando il fuoco della tastiera entra nei controlli, e riparte quando escono. Un clic su **Riprendi** riparte subito, anche con mouse o fuoco ancora sopra.
- Con «riduci movimento» attivo nel sistema la rotazione non parte da sola e il pulsante Pausa non compare.
- Senza JavaScript si vede solo la prima immagine.
- In home, se il campo è vuoto resta l'opera in evidenza (`in_evidenza: true`). In Laboratorio, se il campo è vuoto, la pagina resta senza immagine in apertura.

## Aggiungere un'opera o una nota (da file)

In alternativa puoi creare un file in `content/opere/`, ad esempio `content/opere/nuovo-dipinto.md`:

```yaml
---
title: "Titolo dell'opera"
date: 2026-12-10            # data di pubblicazione (decide l'ordine nel flusso)
categoria: quadri           # quadri | foto | video | diario
stato: finito               # finito | in corso (mostra il badge "In corso")
laboratorio: false          # true per includerla nella pagina Laboratorio
in_evidenza: false          # true per usarla come immagine di apertura in home
estratto: "Una frase di presentazione per le schede e i motori di ricerca."
tecnica: "Olio su tela"
dimensioni: "80 × 60 cm"
immagine: "/img/opere/nuovo-dipinto.jpg"
# Galleria (foto, quadri, video): la prima è la copertina se immagine manca
# immagini: ["/img/opere/foto-1.jpg", "/img/opere/foto-2.jpg"]
immagine_alt: "Descrizione dell'immagine per l'accessibilità."
note_processo: "Note di lavorazione mostrate nella scheda."
tags: [olio, studio]
# Opere collegate: percorsi di altre opere (oppure titoli o indirizzi come /poesia/)
# collegati: ["content/opere/soglia-n-4.md", "content/opere/cortile-in-nebbia.md"]
---

Testo esteso in Markdown: riflessioni, dettagli, storia dell'opera.
```

- **Foto (progetto fotografico)**: un file `.md` è un progetto fotografico, con un titolo e più foto. In Pages CMS carica le foto nel campo **Galleria**: la prima diventa la copertina nel flusso, le altre compaiono nella galleria della scheda. Da file aggiungi `immagini: ["/img/opere/a.jpg", "/img/opere/b.jpg"]` (e `immagine` facoltativa per la copertina). Ogni foto si apre nel lightbox al clic.
- **Quadri**: `immagine` è l'immagine principale e si apre nel lightbox al clic. Puoi aggiungere altre immagini nel campo **Galleria** (`immagini`): compaiono sotto la scheda, per esempio dettagli o altri quadri della serie.
- **Video**: aggiungi `video: "https://vimeo.com/ID"` oppure un link YouTube, più `durata`, `formato` e un'immagine di copertina in `immagine`. Il player si carica solo al clic. Puoi aggiungere altre immagini nel campo **Galleria** (`immagini`): compaiono sotto la scheda, per esempio fotogrammi o immagini di scena.
- **Audio**: usa `categoria: audio` e aggiungi `audio: "/audio/nome-file.mp3"`, più `durata` e `formato` se servono. `immagine` è facoltativa e diventa la copertina del player.
- **Diario / Note**: solo testo (oppure `immagine` se serve). Senza immagine la scheda diventa una citazione tipografica.
- **Opere collegate**: in Pages CMS scegli le opere dal campo **Opere collegate**: si apre l'elenco delle opere esistenti e cerchi per titolo. Ogni opera scelta diventa un link nella scheda, con categoria e anno. Un'opera non può collegarsi a se stessa. Pages CMS salva il percorso del file (per esempio `content/opere/soglia-n-4.md`); da file puoi scrivere `collegati: ["content/opere/soglia-n-4.md"]`. Funzionano ancora anche i titoli scritti a mano e gli indirizzi come `/poesia/` o un link completo. Un collegamento che non corrisponde a nessuna opera viene saltato e segnalato nel momento della build. Anche le poesie hanno il campo **Opere collegate**: scegli le opere dallo stesso elenco e compaiono come link sotto la poesia. Se un'opera (o una poesia) sceglie un'altra opera, nella scheda dell'opera scelta compare il blocco **Citata da** con i link a chi la cita.
- **Bozze**: aggiungi `draft: true`; in locale è visibile, nella build di produzione viene esclusa.

## Ricerca nel sito

La pagina `/cerca/` (voce **Cerca** nel menu) trova opere e poesie per titolo, testo e parole chiave. Le parole si cercano in tutte le schede del flusso: titolo, frase di presentazione, testo esteso, note di processo, testo della poesia e parole chiave. Maiuscole e accenti non contano. I risultati mostrano titolo, categoria, anno e un estratto; si apre la scheda con un clic. Se una voce non ha la frase di presentazione, l'estratto mostra l'inizio del testo (fino a circa 170 caratteri).

La ricerca funziona nel browser, senza servizi esterni. A ogni build il file `content/cerca-indice.11ty.js` crea `/cerca-indice.json` con tutte le opere e le poesie. Non devi fare nulla: quando aggiungi o modifichi un contenuto, la ricerca si aggiorna da sola.

## Aggiungere una poesia (da file)

Crea un file in `content/poesie/`, ad esempio `content/poesie/titolo.md`:

```yaml
---
title: "Titolo della poesia"
date: 2026-12-15            # data di pubblicazione
testo: |
  Prima riga della poesia
  Seconda riga della poesia

  Dopo una riga vuota inizia la strofa successiva.
nota: "Una riga di commento, se serve."
# Opere collegate alla poesia (percorsi o titoli delle opere)
# collegati: ["content/opere/bianco-e-nero-in-inverno.md"]
---
```

Il campo `testo` è obbligatorio. Il corpo del file non serve. Per una bozza aggiungi `draft: true`.

## Caricare o sostituire i file audio

I file audio delle opere sono in `public/audio/`. Per aggiungerne uno, imposta **Categoria / Medium** su **Audio** e carica il file nel campo **File audio**. Il file finisce in `public/audio/` e il campo si compila da solo con `/audio/nome-file.mp3`. Puoi caricare file anche dalla libreria **Audio** nella barra laterale. Formati ammessi: MP3, M4A, OGG, WAV. Meglio MP3, sotto i 50 MB. Su GitHub ogni file deve restare sotto i 100 MB.

Da file basta il campo `audio: "/audio/nome-file.mp3"` con `categoria: audio`. `immagine` è facoltativa e diventa la copertina del player. La scheda mostra il player audio; il suono parte solo quando premi play.

## Caricare o sostituire le immagini

Le immagini delle opere sono in `public/img/opere/`. Per aggiungerne di nuove, caricale dal campo **Immagine** o dal campo **Galleria** di Pages CMS (finiscono in `public/img/opere/`). Per cambiarne una, sostituisci il file mantenendo lo stesso nome, oppure carica una nuova immagine e aggiorna il campo **Immagine** o **Galleria** della scheda. Formati ammessi per il caricamento: JPG, JPEG, JPE, JFIF, PNG, WebP, GIF, AVIF e BMP. JFIF è una variante di JPEG: il browser la mostra come una normale foto. Formati consigliati: JPG o WebP, lato lungo 1200–1600 px.

Per rinominare un'immagine nella libreria **Immagini** di Pages CMS, scrivi il nuovo nome con l'estensione finale (per esempio `nuovo-nome.jpg` o `nuovo-nome.jfif`). Senza estensione Pages CMS dà errore. Dopo la rinomina, riapri le schede che usano quella immagine e sceglila di nuovo: Pages CMS non aggiorna i collegamenti da solo. Le cartelle non si possono rinominare.

## Dati personali e contatti

Nome, descrizione ed email di contatto (`mariateresarogani@gmail.com`) sono in `_data/metadata.json`. L'email compare nella pagina Info.

## Sito privato (non indicizzato)

Il sito non deve comparire nei motori di ricerca. Tre protezioni sono attive:

- `public/robots.txt` chiede a tutti i motori di ricerca di non visitare il sito.
- Il tag `meta robots` con `noindex, nofollow` è in ogni pagina (`_includes/layouts/base.njk`).
- `vercel.json` manda l'intestazione `X-Robots-Tag: noindex, nofollow` su ogni risposta.

Per rendere il sito pubblico e indicizzabile, togli queste tre protezioni.

## Deploy su Vercel

Il progetto è collegato al repository GitHub: ogni push sul branch `main` pubblica in produzione su <https://opera-flame.vercel.app/>. Build: `npm run build`, cartella di output: `_site` (già configurati in `vercel.json`).
