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

## Aggiungere un'opera o una nota

Crea un file in `content/opere/`, ad esempio `content/opere/nuovo-dipinto.md`:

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

Le immagini attuali in `public/img/opere/` sono segnaposto. Carica le tue foto con lo stesso nome di file indicato nel frontmatter, oppure aggiorna il campo `immagine`. Formati consigliati: JPG o WebP, lato lungo 1200–1600 px.

## Dati personali e contatti

Modifica `_data/metadata.js` con nome, email reale e descrizione. L'indirizzo attuale (`studio@opera.example`) è un segnaposto.

## Deploy su Vercel

Il progetto è collegato al repository GitHub: ogni push sul branch `main` pubblica in produzione su <https://opera-flame.vercel.app/>. Build: `npm run build`, cartella di output: `_site` (già configurati in `vercel.json`).
