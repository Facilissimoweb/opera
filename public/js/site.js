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
})();
