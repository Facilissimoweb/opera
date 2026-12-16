export default function(eleventyConfig) {
	// Tutte le opere e le note, dalla più recente alla più vecchia
	eleventyConfig.addCollection("opere", (collectionApi) => {
		return collectionApi
			.getFilteredByTag("opera")
			.sort((a, b) => b.date - a.date);
	});

	// Materiali di laboratorio: studi in corso, bozzetti, note di lavorazione
	eleventyConfig.addCollection("laboratorio", (collectionApi) => {
		return collectionApi
			.getFilteredByTag("opera")
			.filter((item) => item.data.laboratorio === true)
			.sort((a, b) => b.date - a.date);
	});

	// Poesie, dalla più recente alla più vecchia
	eleventyConfig.addCollection("poesie", (collectionApi) => {
		return collectionApi
			.getFilteredByTag("poesia")
			.sort((a, b) => b.date - a.date);
	});

	// Flusso della home: opere, note e poesie, dalla più recente alla più vecchia
	eleventyConfig.addCollection("flusso", (collectionApi) => {
		return [
			...collectionApi.getFilteredByTag("opera"),
			...collectionApi.getFilteredByTag("poesia"),
		].sort((a, b) => b.date - a.date);
	});

	// Archivio completo: opere, note e poesie, dalla più recente alla più vecchia
	eleventyConfig.addCollection("archivio", (collectionApi) => {
		return [
			...collectionApi.getFilteredByTag("opera"),
			...collectionApi.getFilteredByTag("poesia"),
		].sort((a, b) => b.date - a.date);
	});

	// Opere scelte per l'apertura della home
	eleventyConfig.addCollection("evidenza", (collectionApi) => {
		return collectionApi
			.getFilteredByTag("opera")
			.filter((item) => item.data.in_evidenza === true)
			.sort((a, b) => b.date - a.date);
	});
}
