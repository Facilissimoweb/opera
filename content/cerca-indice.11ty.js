// Indice della ricerca: un file JSON con tutte le opere e le poesie.
// Cerca per titolo, testo, presentazione e parole chiave.
const stripHtml = (html) =>
	String(html || "")
		.replace(/<script[\s\S]*?<\/script>/gi, " ")
		.replace(/<style[\s\S]*?<\/style>/gi, " ")
		.replace(/<[^>]+>/g, " ")
		.replace(/&nbsp;/g, " ")
		.replace(/&amp;/g, "&")
		.replace(/&lt;/g, "<")
		.replace(/&gt;/g, ">")
		.replace(/&quot;/g, '"')
		.replace(/&#39;/g, "'")
		.replace(/\s+/g, " ")
		.trim();

const TAG_INTERNI = ["all", "opera", "poesia", "posts"];

// Accorcia un testo per l'anteprima del risultato (circa 170 caratteri).
const accorcia = (testo, max = 170) => {
	const t = String(testo || "").trim();
	return t.length > max ? `${t.slice(0, max - 1).trimEnd()}…` : t;
};

export default class CercaIndice {
	data() {
		return {
			permalink: "/cerca-indice.json",
			eleventyExcludeFromCollections: true,
		};
	}

	render({ collections, categorie }) {
		const voci = (collections.flusso || []).map((item) => {
			const d = item.data;
			const cat = categorie && categorie[d.categoria];
			const isPoesia = d.categoria === "poesia";
			const tags = (d.tags || []).filter((tag) => TAG_INTERNI.indexOf(tag) === -1);

			const testoPoesia = isPoesia ? String(d.testo || "") : "";
			const righePoesia = testoPoesia
				.split(/\r?\n/)
				.map((riga) => riga.trim())
				.filter(Boolean);

			const corpo = isPoesia ? testoPoesia : stripHtml(item.templateContent);
			const testo = stripHtml([d.estratto, corpo, isPoesia ? "" : d.note_processo].filter(Boolean).join(" "));

			// Se manca la frase di presentazione, il risultato mostra l'inizio del testo.
			const estratto = isPoesia
				? righePoesia.slice(0, 3).join(" · ")
				: d.estratto
					? accorcia(d.estratto)
					: accorcia(corpo);

			return {
				url: item.url,
				title: d.title,
				categoria: cat ? cat.label : d.categoria,
				anno: new Date(item.date).getUTCFullYear(),
				estratto,
				tags,
				testo,
			};
		});

		return JSON.stringify(voci);
	}
}
