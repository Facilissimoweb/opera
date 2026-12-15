// Le categorie del flusso. L'ordine di questo oggetto è l'ordine dei filtri.
// Per aggiungere un medium: aggiungi una voce qui e crea i contenuti con `categoria: chiave`.
export default {
	quadri: {
		label: "Quadri",
		singular: "Quadro",
		description: "Dipinti su tela e su carta: colore, materia e stratificazioni."
	},
	foto: {
		label: "Foto",
		singular: "Fotografia",
		description: "Immagini in bianco e nero e a colori, tra luce e ombra."
	},
	video: {
		label: "Video",
		singular: "Video",
		description: "Opere in movimento, performance e documenti di lavorazione."
	},
	diario: {
		label: "Diario / Note",
		shortLabel: "Diario",
		singular: "Nota",
		description: "Appunti di lavorazione, riflessioni e note tecniche."
	}
};
