import { IdAttributePlugin, InputPathToUrlTransformPlugin, HtmlBasePlugin } from "@11ty/eleventy";
import { feedPlugin } from "@11ty/eleventy-plugin-rss";
import pluginNavigation from "@11ty/eleventy-navigation";

import pluginFilters from "./_config/filters.js";
import pluginCollections from "./_config/collections.js";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";

const metadata = JSON.parse(readFileSync(new URL("./_data/metadata.json", import.meta.url), "utf8"));

/** @param {import("@11ty/eleventy").UserConfig} eleventyConfig */
export default async function(eleventyConfig) {
	// Bozze: visibili in locale (serve/watch), escluse dalla build di produzione.
	// Vedi anche _data/eleventyDataSchema.js
	eleventyConfig.addPreprocessor("drafts", "*", (data) => {
		if (data.draft) {
			data.title = `${data.title} (bozza)`;
		}

		if (data.draft && process.env.ELEVENTY_RUN_MODE === "build") {
			return false;
		}
	});

	// Copia il contenuto di `public` nella root del sito: /img, /js, /favicon.svg
	eleventyConfig.addPassthroughCopy({ "./public/": "/" });
	eleventyConfig.addPassthroughCopy("./content/feed/pretty-atom-feed.js");

	// Ricarica in sviluppo quando cambiano stili e script
	eleventyConfig.addWatchTarget("css/**/*.css");
	eleventyConfig.addWatchTarget("public/js/**/*.js");

	// Server di sviluppo: in ascolto su tutte le interfacce (utile anche in ambienti cloud)
	eleventyConfig.setServerOptions({
		host: "0.0.0.0",
	});

	// Bundle CSS: gli stili vengono inclusi inline nel <head> (zero richieste extra)
	eleventyConfig.addBundle("css", {
		toFileDirectory: "dist",
		bundleHtmlContentFromSelector: "style",
	});

	// Plugin ufficiali
	eleventyConfig.addPlugin(pluginNavigation);
	eleventyConfig.addPlugin(HtmlBasePlugin);
	eleventyConfig.addPlugin(InputPathToUrlTransformPlugin);

	// Feed Atom generato dalle opere
	eleventyConfig.addPlugin(feedPlugin, {
		type: "atom",
		outputPath: "/feed/feed.xml",
		script: "pretty-atom-feed.js",
		collection: {
			name: "opere",
			limit: 20,
		},
		metadata: {
			language: metadata.language,
			title: metadata.title,
			subtitle: metadata.description,
			base: metadata.url,
			author: metadata.author,
		},
	});

	// Filtri e collezioni del progetto
	eleventyConfig.addPlugin(pluginFilters);
	eleventyConfig.addPlugin(pluginCollections);

	// Ancora automatica sui titoli di sezione (link condivisibili alle sezioni)
	eleventyConfig.addPlugin(IdAttributePlugin, {
		selector: "h2",
	});

	eleventyConfig.addShortcode("currentYear", () => new Date().getFullYear());

	// Versione automatica dei file in `public/`: cambia quando cambia il contenuto.
	eleventyConfig.addFilter("assetVersion", (file) => {
		const content = readFileSync(new URL(`./public/${file}`, import.meta.url));
		return createHash("sha1").update(content).digest("hex").slice(0, 8);
	});
};

export const config = {
	templateFormats: ["md", "njk", "html", "liquid", "11ty.js"],

	markdownTemplateEngine: "njk",
	htmlTemplateEngine: "njk",

	dir: {
		input: "content",
		includes: "../_includes",
		data: "../_data",
		output: "_site"
	}
};
