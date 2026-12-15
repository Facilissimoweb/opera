export default {
	tags: ["opera"],
	layout: "layouts/opera.njk",
	eleventyComputed: {
		// Un progetto fotografico può avere solo l'elenco `immagini`:
		// la prima foto diventa la copertina (campo `immagine`).
		immagine: (data) => data.immagine || (Array.isArray(data.immagini) && data.immagini.length ? data.immagini[0] : "")
	}
};
