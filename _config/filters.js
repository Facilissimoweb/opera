import { DateTime } from "luxon";
import MarkdownIt from "markdown-it";

const markdown = new MarkdownIt({ html: false });

const toDate = (dateObj, zone) =>
	DateTime.fromJSDate(dateObj, { zone: zone || "utc" }).setLocale("it");

// Estrae l'URL di incorporamento (embed) da un link YouTube o Vimeo.
// Restituisce una stringa vuota se il link non è riconosciuto.
function videoEmbed(url) {
	if (!url || typeof url !== "string") {
		return "";
	}

	const youtube = url.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/);
	if (youtube) {
		return `https://www.youtube-nocookie.com/embed/${youtube[1]}?rel=0`;
	}

	const vimeo = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
	if (vimeo) {
		return `https://player.vimeo.com/video/${vimeo[1]}?dnt=1`;
	}

	return "";
}

export default function(eleventyConfig) {
	// Date in italiano, es. "20 novembre 2026" oppure "novembre 2026"
	eleventyConfig.addFilter("readableDate", (dateObj, format, zone) => {
		return toDate(dateObj, zone).toFormat(format || "d MMMM yyyy");
	});

	eleventyConfig.addFilter("htmlDateString", (dateObj) => {
		return DateTime.fromJSDate(dateObj, { zone: "utc" }).toFormat("yyyy-LL-dd");
	});

	eleventyConfig.addFilter("anno", (dateObj) => {
		return DateTime.fromJSDate(dateObj, { zone: "utc" }).year;
	});

	// Get the first `n` elements of a collection.
	eleventyConfig.addFilter("head", (array, n) => {
		if (!Array.isArray(array) || array.length === 0) {
			return [];
		}
		if (n < 0) {
			return array.slice(n);
		}
		return array.slice(0, n);
	});

	eleventyConfig.addFilter("getKeys", (target) => Object.keys(target));

	// Immagini di apertura: accetta una lista o una stringa, scarta voci vuote e doppioni
	eleventyConfig.addFilter("immaginiHero", (valore) => {
		const voci = Array.isArray(valore) ? valore : valore ? [valore] : [];
		return [...new Set(voci.map((voce) => String(voce || "").trim()).filter(Boolean))];
	});

	// Tag interni da non mostrare nelle schede
	eleventyConfig.addFilter("filterTagList", (tags) => {
		return (tags || []).filter((tag) => ["all", "opera", "poesia", "posts"].indexOf(tag) === -1);
	});

	// Opere di una categoria, nell'ordine della collezione
	eleventyConfig.addFilter("byCategoria", (items, categoria) => {
		return (items || []).filter((item) => item.data.categoria === categoria);
	});

	// Raggruppa le opere per anno, dal più recente al più vecchio
	eleventyConfig.addFilter("byYear", (items = []) => {
		const gruppi = new Map();
		for (const item of items) {
			const anno = DateTime.fromJSDate(item.date, { zone: "utc" }).year;
			if (!gruppi.has(anno)) {
				gruppi.set(anno, []);
			}
			gruppi.get(anno).push(item);
		}
		return [...gruppi.entries()]
			.sort((a, b) => b[0] - a[0])
			.map(([anno, opere]) => ({ anno, items: opere }));
	});

	eleventyConfig.addFilter("videoEmbed", videoEmbed);

	// Opere collegate: converte i titoli (o i nomi file, o gli URL) in link.
	// Maiuscole, minuscole, accenti e punteggiatura non contano.
	const normalizza = (s) =>
		String(s || "")
			.normalize("NFD")
			.replace(/[\u0300-\u036f]/g, "")
			.toLowerCase()
			.replace(/[^a-z0-9]+/g, " ")
			.trim();

	const pulisciPercorso = (p) => String(p || "").replace(/\\/g, "/").replace(/^\.\//, "").trim();

	const mappaOpere = (items) => {
		const perTitolo = new Map();
		const perPercorso = new Map();
		for (const item of items || []) {
			const titolo = normalizza(item.data.title);
			const slug = normalizza(item.fileSlug);
			if (titolo) perTitolo.set(titolo, item);
			if (slug) perTitolo.set(slug, item);
			const percorso = pulisciPercorso(item.inputPath);
			if (percorso) perPercorso.set(percorso.toLowerCase(), item);
		}
		return { perTitolo, perPercorso };
	};

	const voceCollega = (voce, target) => {
		const testo = String(voce || "").trim();
		if (!testo) return false;
		if (/^(\/|https?:\/\/)/.test(testo)) {
			return testo === target.url;
		}
		return (
			pulisciPercorso(testo).toLowerCase() === pulisciPercorso(target.inputPath).toLowerCase() ||
			normalizza(testo) === normalizza(target.title) ||
			normalizza(testo) === normalizza(target.fileSlug)
		);
	};

	eleventyConfig.addFilter("collegatiOpere", (list, items, currentUrl, categorie) => {
		const voci = Array.isArray(list) ? list : list ? [list] : [];
		const { perTitolo, perPercorso } = mappaOpere(items);

		const risultati = [];
		for (const voce of voci) {
			const testo = String(voce || "").trim();
			if (!testo) continue;

			// Link diretto, per esempio /poesia/ o https://...
			if (/^(\/|https?:\/\/)/.test(testo)) {
				risultati.push({ url: testo, title: testo, meta: "" });
				continue;
			}

			// Riferimento scelto da Pages CMS: percorso del file, es. content/opere/soglia-n-4.md
			// (accetta anche i vecchi titoli scritti a mano)
			const item = perPercorso.get(pulisciPercorso(testo).toLowerCase()) || perTitolo.get(normalizza(testo));
			if (!item) {
				console.warn(`[opere collegate] Opera non trovata: "${testo}"`);
				continue;
			}
			if (item.url === currentUrl) continue;

			const cat = categorie && categorie[item.data.categoria];
			const anno = DateTime.fromJSDate(item.date, { zone: "utc" }).year;
			risultati.push({
				url: item.url,
				title: item.data.title,
				meta: [cat ? cat.label : item.data.categoria, anno].filter(Boolean).join(" · "),
			});
		}
		return risultati;
	});

	// «Citata da»: schede (opere e poesie) che hanno scelto questa opera
	eleventyConfig.addFilter("citataDa", (tutte, target, categorie) => {
		const risultati = [];
		for (const fonte of tutte || []) {
			if (!target || fonte.url === target.url) continue;
			const voci = Array.isArray(fonte.data.collegati)
				? fonte.data.collegati
				: fonte.data.collegati
					? [fonte.data.collegati]
					: [];
			if (!voci.some((voce) => voceCollega(voce, target))) continue;

			const cat = categorie && categorie[fonte.data.categoria];
			const anno = DateTime.fromJSDate(fonte.date, { zone: "utc" }).year;
			risultati.push({
				url: fonte.url,
				title: fonte.data.title,
				meta: [cat ? cat.label : fonte.data.categoria, anno].filter(Boolean).join(" · "),
			});
		}
		return risultati;
	});

	// Prime righe non vuote di una poesia, per l'anteprima nella scheda del flusso
	eleventyConfig.addFilter("primeRighe", (text, n = 3) => {
		if (!text) {
			return "";
		}
		return String(text)
			.split(/\r?\n/)
			.map((riga) => riga.trim())
			.filter(Boolean)
			.slice(0, n)
			.join("\n");
	});

	// Testo di una poesia: conserva gli a capo, strofe separate da riga vuota
	eleventyConfig.addFilter("versi", (text) => {
		if (!text) {
			return "";
		}
		const escape = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
		return String(text)
			.trim()
			.split(/\r?\n[ \t]*\r?\n/)
			.map((stanza) => `<p>${escape(stanza.trim()).split(/\r?\n/).join("<br>")}</p>`)
			.join("\n");
	});

	// Testo Markdown (usato per i testi modificabili da Pages CMS) reso in HTML
	eleventyConfig.addFilter("markdown", (text) => {
		return text ? markdown.render(String(text).trim()) : "";
	});
};
