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
