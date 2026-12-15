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
| `content/` | Pagine e contenuti in Markdown/Nunjucks (`index.njk`, `laboratorio.njk`, `archivio.njk`, `info.md`, `404.njk`) |
| `content/opere/` | Un file `.md` per ogni opera, foto, video o nota del diario |
| `_data/metadata.js` | Nome del sito, descrizione, URL, autore, email, immagine social |
| `_data/categorie.js` | Categorie del flusso (Quadri, Foto, Video, Diario / Note) e relative descrizioni |
| `_config/filters.js` | Filtri Nunjucks: date in italiano, filtro per categoria, raggruppamento per anno, embed video |
| `_config/collections.js` | Collezioni `opere`, `laboratorio`, `evidenza` |
| `_includes/layouts/` | Layout: `base.njk`, `home.njk`, `page.njk`, `opera.njk` |
| `_includes/partials/` | Partial: scheda nel flusso, filtri, elenco, player video |
| `css/index.css` | Stili del sito (inclusi inline nella build) |
| `public/img/opere/` | Immagini delle opere (servite su `/img/opere/...`) |
| `public/js/site.js` | Filtri, lightbox e caricamento video al clic |
| `vercel.json` | Routing con barra finale, build e cache |
| `.pages.yml` | Configurazione di Pages CMS: campi modificabili dal browser e cartella immagini |

## Aggiungere contenuti dal browser (Pages CMS)

Il sito si gestisce dal browser con [Pages CMS](https://app.pagescms.org/) (gratuito), senza toccare il codice:

1. Apri <https://app.pagescms.org/> e accedi con GitHub usando l'account che ha accesso al repository `Facilissimoweb/opera`.
2. Installa l'app GitHub di Pages CMS solo sul repository `Facilissimoweb/opera`.
3. Apri il progetto: trovi **Opere e note**, **Pagina Home**, **Pagina Laboratorio**, **Pagina Info** e la libreria **Immagini**.
4. Per pubblicare un lavoro scegli **Opere e note → New entry**, compila i campi, carica l'immagine nel campo **Immagine** e salva. Ogni salvataggio crea un commit su `main`; Vercel ricostruisce il sito in circa un minuto.

Con **Pagina Home** cambi i testi della home senza toccare il codice: sopratitolo, titolo grande, testo di apertura, testi dei due pulsanti, titoli e sopratitoli delle due sezioni e testi e indirizzi dei link. I testi stanno in `content/index.njk`, nella parte tra le due righe `---` (front matter).

Solo gli utenti GitHub con accesso in scrittura al repository possono accedere come manager. Non invitare collaboratori se il sito deve restare gestito solo da te. La configurazione dei campi è in [.pages.yml](.pages.yml).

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
immagine_alt: "Descrizione dell'immagine per l'accessibilità."
note_processo: "Note di lavorazione mostrate nella scheda."
tags: [olio, studio]
---

Testo esteso in Markdown: riflessioni, dettagli, storia dell'opera.
```

- **Foto e quadri**: basta `immagine`; si apre nel lightbox al clic.
- **Video**: aggiungi `video: "https://vimeo.com/ID"` oppure un link YouTube, più `durata`, `formato` e un'immagine di copertina in `immagine`. Il player si carica solo al clic.
- **Diario / Note**: solo testo (oppure `immagine` se serve). Senza immagine la scheda diventa una citazione tipografica.
- **Bozze**: aggiungi `draft: true`; in locale è visibile, nella build di produzione viene esclusa.

## Sostituire le immagini

Le immagini attuali in `public/img/opere/` sono segnaposto. Carica le tue foto dal campo **Immagine** di Pages CMS (finiscono in `public/img/opere/`), oppure sostituisci i file mantenendo lo stesso nome. Formati consigliati: JPG o WebP, lato lungo 1200–1600 px.

## Dati personali e contatti

Nome, descrizione ed email di contatto (`mariateresarogani@gmail.com`) sono in `_data/metadata.js`. L'email compare nella pagina Info.

## Deploy su Vercel

Il progetto è collegato al repository GitHub: ogni push sul branch `main` pubblica in produzione su <https://opera-flame.vercel.app/>. Build: `npm run build`, cartella di output: `_site` (già configurati in `vercel.json`).
