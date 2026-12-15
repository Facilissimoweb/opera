export default {
	tags: ["opera"],
	layout: "layouts/opera.njk",
	eleventyComputed: {
		// Un'opera può avere solo l'elenco `immagini` (galleria):
		// la prima immagine diventa la copertina (campo `immagine`).
		immagine: (data) => data.immagine || (Array.isArray(data.immagini) && data.immagini.length ? data.immagini[0] : "")
	}
};
