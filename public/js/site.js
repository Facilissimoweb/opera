// Interazioni leggere del sito: filtri del flusso, lightbox, player video su richiesta.
(() => {
	const doc = document;
	const plural = (n, singolare, plurale) => `${n} ${n === 1 ? singolare : plurale}`;

	// ---------------------------------------------------------------
	// 0. Menu mobile (hamburger con aria-expanded)
	// ---------------------------------------------------------------
	const siteHeader = doc.querySelector("[data-site-header]");
	const navToggle = doc.querySelector("[data-nav-toggle]");

	if (siteHeader && navToggle) {
		const isNavOpen = () => navToggle.getAttribute("aria-expanded") === "true";

		const setNav = (open) => {
			siteHeader.classList.toggle("nav-open", open);
			doc.body.classList.toggle("nav-open", open);
			navToggle.setAttribute("aria-expanded", String(open));
			navToggle.setAttribute("aria-label", open ? "Chiudi il menu" : "Apri il menu");
		};

		navToggle.addEventListener("click", () => setNav(!isNavOpen()));

		doc.addEventListener("click", (event) => {
			if (event.target.closest("[data-nav-scrim], #site-nav a")) {
				setNav(false);
			}
		});

		doc.addEventListener("keydown", (event) => {
			if (event.key === "Escape" && isNavOpen()) {
				setNav(false);
				navToggle.focus();
			}
		});

		window.matchMedia("(min-width: 60rem)").addEventListener("change", (event) => {
			if (event.matches) {
				setNav(false);
			}
		});
	}

	// ---------------------------------------------------------------
	// 0b. Immagini in apertura a rotazione (hero di home e laboratorio)
	// ---------------------------------------------------------------
	for (const carousel of doc.querySelectorAll("[data-slides]")) {
		const slides = [...carousel.querySelectorAll("[data-slide]")];
		if (slides.length < 2) {
			continue;
		}

		const dots = [...carousel.querySelectorAll("[data-slide-to]")];
		const toggle = carousel.querySelector("[data-slides-toggle]");
		const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
		const intervallo = 6000;
		let current = 0;
		let timer = null;
		let userPaused = false;
		let mouseInside = false;
		let focusInside = false;

		const show = (index) => {
			current = (index + slides.length) % slides.length;
			slides.forEach((slide, i) => slide.classList.toggle("is-active", i === current));
			dots.forEach((dot, i) => dot.setAttribute("aria-current", String(i === current)));
		};

		const stop = () => {
			window.clearInterval(timer);
			timer = null;
		};

		const start = () => {
			stop();
			if (userPaused || mouseInside || focusInside || reduceMotion.matches || doc.hidden) {
				return;
			}
			timer = window.setInterval(() => show(current + 1), intervallo);
		};

		const syncToggle = () => {
			if (!toggle) {
				return;
			}
			toggle.hidden = reduceMotion.matches;
			toggle.setAttribute("aria-pressed", String(userPaused));
			toggle.textContent = userPaused ? "Riprendi" : "Pausa";
		};

		dots.forEach((dot, i) => {
			dot.addEventListener("click", () => {
				show(i);
				start();
			});
		});

		if (toggle) {
			toggle.addEventListener("click", () => {
				userPaused = !userPaused;
				// Un clic esplicito su «Riprendi» riparte subito, anche con mouse o fuoco sopra.
				mouseInside = false;
				focusInside = false;
				syncToggle();
				start();
			});
		}

		carousel.addEventListener("mouseenter", () => {
			mouseInside = true;
			stop();
		});
		carousel.addEventListener("mouseleave", () => {
			mouseInside = false;
			start();
		});
		carousel.addEventListener("focusin", () => {
			focusInside = true;
			stop();
		});
		carousel.addEventListener("focusout", (event) => {
			if (!carousel.contains(event.relatedTarget)) {
				focusInside = false;
				start();
			}
		});
		doc.addEventListener("visibilitychange", start);
		reduceMotion.addEventListener("change", () => {
			syncToggle();
			start();
		});
		syncToggle();
		start();
	}

	// ---------------------------------------------------------------
	// 1. Filtri per medium (home)
	// ---------------------------------------------------------------
	const filterBar = doc.querySelector("[data-filter-bar]");
	const stream = doc.querySelector("[data-stream]");

	if (filterBar && stream) {
		const buttons = [...filterBar.querySelectorAll("[data-filter]")];
		const cards = [...stream.querySelectorAll("[data-categoria]")];
		const status = filterBar.querySelector("[data-filter-status]");
		const empty = stream.querySelector("[data-stream-empty]");

		const applyFilter = (filter, label) => {
			let visibili = 0;

			for (const card of cards) {
				const mostra = filter === "tutti" || card.dataset.categoria === filter;
				card.hidden = !mostra;
				if (mostra) {
					visibili += 1;
				}
			}

			if (empty) {
				empty.hidden = visibili !== 0;
			}

			if (status) {
				status.textContent = filter === "tutti"
					? `${plural(visibili, "lavoro", "lavori")} nel flusso`
					: `${plural(visibili, "lavoro", "lavori")} in ${label}`;
			}
		};

		const selectFilter = (button) => {
			for (const item of buttons) {
				item.setAttribute("aria-pressed", String(item === button));
			}

			applyFilter(button.dataset.filter, button.dataset.filterLabel || button.textContent.trim());
		};

		filterBar.addEventListener("click", (event) => {
			const button = event.target.closest("[data-filter]");
			if (!button) {
				return;
			}

			selectFilter(button);
		});

		// Filtro iniziale da indirizzo, es. /?cat=quadri#flusso (link dall'Archivio)
		const cat = new URLSearchParams(window.location.search).get("cat");
		if (cat) {
			const button = buttons.find((item) => item.dataset.filter === cat);
			if (button) {
				selectFilter(button);
			}
		}
	}

	// ---------------------------------------------------------------
	// 2. Lightbox con <dialog> nativo (senza JS i link aprono l'immagine)
	// ---------------------------------------------------------------
	const dialog = doc.getElementById("lightbox");

	if (dialog && typeof dialog.showModal === "function") {
		const image = dialog.querySelector("[data-lightbox-img]");
		const caption = dialog.querySelector("[data-lightbox-caption]");
		const meta = dialog.querySelector("[data-lightbox-meta]");
		const closeButton = dialog.querySelector("[data-lightbox-close]");

		doc.addEventListener("click", (event) => {
			const trigger = event.target.closest("[data-lightbox]");
			if (!trigger) {
				return;
			}

			event.preventDefault();
			const source = trigger.querySelector("img");

			image.src = trigger.getAttribute("href") || (source && source.currentSrc) || "";
			image.alt = trigger.dataset.alt || (source && source.alt) || "";
			caption.textContent = trigger.dataset.caption || "";
			meta.textContent = trigger.dataset.meta || "";

			dialog.showModal();
			doc.documentElement.classList.add("lightbox-open");
		});

		if (closeButton) {
			closeButton.addEventListener("click", () => dialog.close());
		}

		// Clic sullo sfondo scuro: chiude
		dialog.addEventListener("click", (event) => {
			if (event.target === dialog) {
				dialog.close();
			}
		});

		dialog.addEventListener("close", () => {
			doc.documentElement.classList.remove("lightbox-open");
			image.removeAttribute("src");
		});
	}

	// ---------------------------------------------------------------
	// 3. Video: il player (iframe) si carica solo al clic sulla copertina
	// ---------------------------------------------------------------
	doc.addEventListener("click", (event) => {
		const facade = event.target.closest("[data-video]");
		if (!facade) {
			return;
		}

		const embed = facade.dataset.video;
		if (!embed) {
			return;
		}

		event.preventDefault();
		const frame = facade.closest("[data-video-frame]");
		if (!frame) {
			return;
		}

		const iframe = doc.createElement("iframe");
		const separator = embed.includes("?") ? "&" : "?";
		iframe.src = `${embed}${separator}autoplay=1`;
		iframe.title = facade.dataset.title || "Video";
		iframe.className = "video-iframe";
		iframe.loading = "eager";
		iframe.allow = "autoplay; fullscreen; picture-in-picture; encrypted-media";
		iframe.setAttribute("allowfullscreen", "");
		iframe.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");

		frame.replaceChildren(iframe);
		iframe.focus();
	});

	// ---------------------------------------------------------------
	// 4. Ricerca nel sito (pagina /cerca/)
	// ---------------------------------------------------------------
	const searchForm = doc.querySelector("[data-search-form]");

	if (searchForm) {
		const input = searchForm.querySelector("[data-search-input]");
		const results = doc.querySelector("[data-search-results]");
		const status = doc.querySelector("[data-search-status]");
		const empty = doc.querySelector("[data-search-empty]");
		let indice = null;

		const normalizza = (s) =>
			String(s || "")
				.normalize("NFD")
				.replace(/[\u0300-\u036f]/g, "")
				.toLowerCase();

		const paroleDi = (s) =>
			normalizza(s)
				.replace(/[^a-z0-9]+/g, " ")
				.trim()
				.split(/\s+/)
				.filter(Boolean);

		const caricaIndice = () => {
			if (indice) {
				return Promise.resolve(indice);
			}
			return fetch("/cerca-indice.json")
				.then((risposta) => risposta.json())
				.then((voci) => {
					indice = voci.map((voce) => ({
						...voce,
						_cerca: {
							titolo: normalizza(voce.title),
							tags: normalizza((voce.tags || []).join(" ")),
							testo: normalizza(`${voce.estratto || ""} ${voce.testo || ""}`),
						},
					}));
					return indice;
				});
		};

		const mostraRisultati = (voci, query) => {
			if (!results) {
				return;
			}
			results.replaceChildren();

			const q = query.trim();
			if (!q) {
				if (status) status.textContent = "Scrivi una parola per cercare.";
				if (empty) empty.hidden = true;
				return;
			}

			if (status) {
				status.textContent = voci.length === 1 ? `1 risultato per «${q}»` : `${voci.length} risultati per «${q}»`;
			}
			if (empty) empty.hidden = voci.length !== 0;

			for (const voce of voci) {
				const li = doc.createElement("li");
				li.className = "search-result";

				const meta = doc.createElement("p");
				meta.className = "search-result-meta";
				const cat = doc.createElement("span");
				cat.className = "search-result-cat";
				cat.textContent = voce.categoria || "";
				meta.append(cat, ` · ${voce.anno}`);

				const titolo = doc.createElement("h2");
				titolo.className = "search-result-title";
				const link = doc.createElement("a");
				link.href = voce.url;
				link.textContent = voce.title;
				titolo.append(link);

				const testo = voce.estratto || voce.testo || "";
				const estratto = doc.createElement("p");
				estratto.className = "search-result-excerpt";
				estratto.textContent = testo.length > 170 ? `${testo.slice(0, 167).trimEnd()}…` : testo;

				li.append(meta, titolo, estratto);
				results.append(li);
			}
		};

		const cerca = (query) => {
			const parole = paroleDi(query);
			if (!parole.length) {
				mostraRisultati([], query);
				return Promise.resolve();
			}

			return caricaIndice()
				.then((voci) => {
					const trovati = [];
					for (const voce of voci) {
						let punteggio = 0;
						let ok = true;
						for (const parola of parole) {
							if (voce._cerca.titolo.includes(parola)) punteggio += 4;
							else if (voce._cerca.tags.includes(parola)) punteggio += 3;
							else if (voce._cerca.testo.includes(parola)) punteggio += 1;
							else {
								ok = false;
								break;
							}
						}
						if (ok) trovati.push({ voce, punteggio });
					}
					trovati.sort((a, b) => b.punteggio - a.punteggio);
					mostraRisultati(trovati.map((t) => t.voce), query);
				})
				.catch(() => {
					if (status) status.textContent = "Ricerca non disponibile, per ora.";
				});
		};

		const aggiornaIndirizzo = (query) => {
			const url = new URL(window.location.href);
			if (query.trim()) url.searchParams.set("q", query.trim());
			else url.searchParams.delete("q");
			window.history.replaceState({}, "", url);
		};

		let attesa;
		if (input) {
			input.addEventListener("input", () => {
				window.clearTimeout(attesa);
				attesa = window.setTimeout(() => {
					cerca(input.value);
					aggiornaIndirizzo(input.value);
				}, 180);
			});
		}

		searchForm.addEventListener("submit", (event) => {
			event.preventDefault();
			if (input) {
				cerca(input.value);
				aggiornaIndirizzo(input.value);
			}
		});

		const iniziale = new URLSearchParams(window.location.search).get("q");
		if (iniziale && input) {
			input.value = iniziale;
			cerca(iniziale);
		} else {
			caricaIndice().catch(() => {});
		}
	}
})();
