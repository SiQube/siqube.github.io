import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { categories, categoryById } from "./src/data/categories.js";
import { SCHOLAR_PROFILE, SELF, primaryLink, publications, scholarSearch } from "./src/data/publications.js";
import { LAB_GUIDELINES_URL } from "./src/data/thesisTemplate.js";

// ---------------------------------------------------------------------------------------------
// Findability (build only). index.html gets, generated from src/data so it never goes stale:
//  1. JSON-LD structured data: the Person, the WebSite, this ProfilePage and every publication
//     as a ScholarlyArticle (search engines, knowledge panels, AI search).
//  2. A static, semantic copy of the essentials inside #root (bio, supervision, research threads,
//     the full publication list) for crawlers and link previewers that don't run JavaScript.
//     The inline script in index.html hides it from the first paint in browsers that will run the
//     app, and React's createRoot() replaces it on mount, so it never flashes.
// Title, description, Open Graph and Twitter tags live in index.html; the JSON-LD reuses the
// <title> and meta description from there.
// ---------------------------------------------------------------------------------------------

const SITE_URL = "https://david.reich.ai/";
const NAME = "David R. Reich";
const EMAIL = "davidrobert.reich@uzh.ch";
const PERSON_ID = `${SITE_URL}#person`;
const WEBSITE_ID = `${SITE_URL}#website`;
const PAGE_ID = `${SITE_URL}#webpage`;

const PROFILES = [
	["Google Scholar", SCHOLAR_PROFILE],
	["ORCID", "https://orcid.org/0000-0002-3524-3788"],
	["GitHub", "https://github.com/siqube"],
	["LinkedIn", "https://www.linkedin.com/in/david-r-reich-6a148b166/"],
];

const BIO =
	"I am a PhD researcher in machine learning for eye movements in reading and human-centered NLP at the University of Zurich (Digital Linguistics Lab) and the University of Potsdam. I study what the behavioral signals of reading reveal about readers and texts, and how to model them: models that read eye movements to understand the reader, models that generate them to simulate one, the eye-tracking-while-reading corpora and benchmarks they are built on, and open-source tools such as pymovements. My supervisors are Prof. Dr. Lena A. Jäger and Dr. Paul Prasse, with guidance from Prof. Dr. Tobias Scheffer; during my PhD I did a research internship at Adobe. I hold Bachelor’s and Master’s degrees in Mathematics from Freie Universität Berlin and Technische Universität Berlin.";

const UNIVERSITY = (name, url, extra = {}) => ({ "@type": "CollegeOrUniversity", name, url, ...extra });

const PERSON = {
	"@type": "Person",
	"@id": PERSON_ID,
	name: NAME,
	alternateName: "David Robert Reich",
	givenName: "David",
	additionalName: "Robert",
	familyName: "Reich",
	identifier: { "@type": "PropertyValue", propertyID: "ORCID", value: "0000-0002-3524-3788" },
	jobTitle: "PhD researcher",
	description:
		"PhD researcher in machine learning for eye movements in reading and human-centered NLP at the University of Zurich and the University of Potsdam.",
	disambiguatingDescription:
		"Machine learning researcher working on eye movements in reading: eye tracking, scanpath models, eye-tracking corpora, gaze and language models.",
	url: SITE_URL,
	image: `${SITE_URL}david.jpg`,
	email: `mailto:${EMAIL}`,
	affiliation: [
		UNIVERSITY("University of Zurich", "https://www.uzh.ch/", { department: { "@type": "Organization", name: "Digital Linguistics Lab" } }),
		UNIVERSITY("University of Potsdam", "https://www.uni-potsdam.de/"),
	],
	alumniOf: [
		UNIVERSITY("Freie Universität Berlin", "https://www.fu-berlin.de/"),
		UNIVERSITY("Technische Universität Berlin", "https://www.tu.berlin/"),
	],
	knowsAbout: [
		"Machine learning",
		"Eye tracking",
		"Eye movements in reading",
		"Scanpath modeling",
		"Eye-tracking corpora",
		"Natural language processing",
		"Language models",
		"Psycholinguistics",
		"Cognitive modeling",
		"Interpretability",
	],
	sameAs: PROFILES.map(([, url]) => url),
};

// Link keys in the order the site shows them; unknown keys go last.
const LINK_LABELS = { paper: "Paper", doi: "DOI", pdf: "PDF", arxiv: "arXiv", preprint: "Preprint", openreview: "OpenReview", code: "Code", project: "Project" };
const LINK_ORDER = Object.keys(LINK_LABELS);
const linkRank = (key) => (LINK_ORDER.includes(key) ? LINK_ORDER.indexOf(key) : LINK_ORDER.length);
const linkLabel = (key) => LINK_LABELS[key] ?? key.charAt(0).toUpperCase() + key.slice(1);

/** The paper's own main link, without the site's Google Scholar search fallback. */
function mainLink(p) {
	const url = primaryLink(p);
	return url === scholarSearch(p.title) ? undefined : url;
}

const ENTITIES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const esc = (value) => String(value).replace(/[&<>"']/g, (c) => ENTITIES[c]);
const unesc = (value) => value.replace(/&(amp|lt|gt|quot|#39);/g, (m) => Object.keys(ENTITIES).find((c) => ENTITIES[c] === m));
const link = (href, text) => `<a href="${esc(href)}">${esc(text)}</a>`;

// ---------- JSON-LD ----------

function scholarlyArticle(p) {
	const url = mainLink(p);
	const sameAs = [...new Set(["doi", "paper", "arxiv", "preprint"].map((k) => p.links[k]).filter((u) => u && u !== url))];
	const preprint = /preprint/i.test(p.venue);
	return {
		"@type": "ScholarlyArticle",
		"@id": `${SITE_URL}#pub-${p.id}`,
		name: p.title,
		// "…" marks omitted middle authors in consortium papers: not a person.
		author: p.authors
			.filter((name) => name !== "…")
			.map((name) => (name === SELF ? { "@type": "Person", "@id": PERSON_ID, name: NAME } : { "@type": "Person", name })),
		...(p.year && { datePublished: String(p.year) }),
		...(preprint ? { creativeWorkStatus: "Preprint" } : { isPartOf: { "@type": "CreativeWork", name: p.venue } }),
		...(url && { url }),
		...(sameAs.length > 0 && { sameAs }),
		...(p.abstract && { abstract: p.abstract }),
		keywords: p.categories.map((id) => categoryById[id]?.title).filter(Boolean),
	};
}

function structuredData({ title, description }) {
	return {
		"@context": "https://schema.org",
		"@graph": [
			{
				"@type": "WebSite",
				"@id": WEBSITE_ID,
				url: SITE_URL,
				name: NAME,
				alternateName: ["David Robert Reich", "david.reich.ai"],
				...(description && { description }),
				inLanguage: "en",
				publisher: { "@id": PERSON_ID },
			},
			{
				"@type": "ProfilePage",
				"@id": PAGE_ID,
				url: SITE_URL,
				name: title,
				isPartOf: { "@id": WEBSITE_ID },
				mainEntity: { "@id": PERSON_ID },
				about: { "@id": PERSON_ID },
				inLanguage: "en",
				dateModified: new Date().toISOString(),
			},
			PERSON,
			...publications.map(scholarlyArticle),
		],
	};
}

// Inside <script>, "</script>" or "<!--" in a string would end the block early: escape < > &.
const scriptJson = (data) =>
	JSON.stringify(data).replace(/[<>&\u2028\u2029]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, "0")}`);

// ---------- Static fallback ----------

function publicationItem(p) {
	const url = mainLink(p);
	const title = url ? link(url, p.title) : esc(p.title);
	const authors = p.authors.map((a) => (a === SELF ? `<strong>${esc(a)}</strong>` : esc(a))).join(", ");
	const note = p.authorsNote ? ` ${esc(p.authorsNote)}` : "";
	const venue = `<em>${esc(p.venue)}</em>${p.year ? `, ${p.year}` : ""}`;
	const more = Object.entries(p.links)
		.filter(([, href]) => href && href !== url)
		.sort(([a], [b]) => linkRank(a) - linkRank(b))
		.map(([key, href]) => link(href, linkLabel(key)))
		.join(" · ");
	const sentence = (s) => (s.endsWith(".") ? s : `${s}.`); // "… et al." already ends one
	return `<li id="pub-${esc(p.id)}"><cite>${title}</cite>. ${sentence(authors + note)} ${venue}.${more ? ` ${more}` : ""}</li>`;
}

function publicationList() {
	const groups = new Map();
	// Newest first; preprints without a year on top. The sort is stable, so the data order holds within a year.
	for (const p of [...publications].sort((a, b) => (b.year ?? 9999) - (a.year ?? 9999))) {
		const key = p.year ?? "Preprints";
		if (!groups.has(key)) groups.set(key, []);
		groups.get(key).push(p);
	}
	return [...groups].map(([year, items]) => `<h3>${esc(year)}</h3>\n<ol>\n${items.map(publicationItem).join("\n")}\n</ol>`).join("\n");
}

function staticSite() {
	const mail = link(`mailto:${EMAIL}`, EMAIL);
	const profiles = PROFILES.map(([label, url]) => link(url, label)).join(" · ");
	const threads = categories.map((c) => `<li><strong>${esc(c.title)}.</strong> ${esc(c.description)}</li>`).join("\n");
	return `<div id="static-site">
<header>
<p class="eyebrow">Machine learning · Eye tracking · Reading</p>
<h1>${esc(NAME)}</h1>
<p class="lede">I teach machines to read <em>how people read</em>.</p>
</header>
<main>
<section aria-labelledby="static-about">
<h2 id="static-about">About</h2>
<p>${esc(BIO)}</p>
<p>${mail} · ${profiles}</p>
</section>
<section aria-labelledby="static-supervision">
<h2 id="static-supervision">Theses and student projects</h2>
<p>I supervise projects and theses at the University of Zurich, in the Digital Linguistics Lab. There are three ways to start:</p>
<ul>
<li><strong>Bring your own idea:</strong> pitch it at the lab's ${link(LAB_GUIDELINES_URL, "weekly student supervision meeting")}.</li>
<li><strong>Extend my research:</strong> want to build on one of my papers? E-mail me at ${mail} before you start.</li>
<li><strong>Get an idea from me:</strong> I'm happy to suggest one, from small projects to team projects and theses. E-mail me at ${mail}.</li>
</ul>
<p>Ideas are cheap, especially in the age of AI; turning one into interesting research is what counts. So even with an idea from me, expect to do much of the work on the specifics yourself. Please attach your CV and transcript of records; the ${link("/thesis-request-template.md", "thesis request template")} lists what to include. Looking for a student assistant position? Ask me.</p>
</section>
<section aria-labelledby="static-research">
<h2 id="static-research">Research</h2>
<ul>
${threads}
</ul>
</section>
<section aria-labelledby="static-publications">
<h2 id="static-publications">Publications</h2>
<p>All papers and preprints, newest first. Also on ${link(SCHOLAR_PROFILE, "Google Scholar")}.</p>
${publicationList()}
</section>
</main>
</div>`;
}

// Only seen without JavaScript (the hiding rule for everyone else is in index.html).
const STATIC_SITE_CSS = [
	'#static-site{box-sizing:border-box;max-width:50rem;margin:0 auto;padding:3.5rem 1.25rem 5rem;font:1.0625rem/1.6 "Source Serif 4",Georgia,serif;color:#14110B}',
	'#static-site h1,#static-site h2,#static-site h3,#static-site .eyebrow{margin:0;font-family:"Big Shoulders Display",Impact,"Arial Narrow",sans-serif;font-weight:800;line-height:.9;text-transform:uppercase}',
	"#static-site h1{font-size:clamp(3.5rem,13vw,7rem)}",
	"#static-site h2{margin:3rem 0 1rem;font-size:2.25rem}",
	"#static-site h3{margin:2rem 0 .75rem;font-size:1.5rem;color:#002FA7}",
	"#static-site .eyebrow{margin-bottom:.75rem;font-size:.875rem;font-weight:700;letter-spacing:.25em;color:#002FA7}",
	"#static-site .lede{margin:1rem 0 0;font-size:1.5rem}",
	"#static-site p{margin:0 0 1rem}",
	"#static-site ul,#static-site ol{margin:0;padding:0;list-style:none}",
	"#static-site li{margin:0 0 .9rem}",
	"#static-site a,#static-site .lede em{color:#002FA7}",
	"#static-site a{text-decoration:underline;text-underline-offset:.15em}",
	"#static-site cite{font-style:normal;font-weight:600}",
	"#static-site strong{font-weight:600}",
].join("");

function findability() {
	let logger;
	return {
		name: "findability",
		apply: "build",
		configResolved(config) {
			logger = config.logger;
		},
		transformIndexHtml: {
			order: "post",
			handler(html) {
				const pick = (re) => {
					const m = html.match(re);
					return m ? unesc(m[1].trim()) : undefined;
				};
				const title = pick(/<title>([^<]*)<\/title>/i) ?? NAME;
				const description = pick(/<meta\s+name="description"\s+content="([^"]*)"/i);

				const root = /<div id="root">\s*<\/div>/;
				if (root.test(html)) html = html.replace(root, () => `<div id="root">${staticSite()}</div>`);
				else logger.warn('[findability] <div id="root"></div> not found in index.html: static fallback not injected.');

				return {
					html,
					tags: [
						{ tag: "style", children: STATIC_SITE_CSS, injectTo: "head" },
						{ tag: "script", attrs: { type: "application/ld+json" }, children: scriptJson(structuredData({ title, description })), injectTo: "head" },
					],
				};
			},
		},
	};
}

export default defineConfig({
	plugins: [react(), findability()],
	base: "/",
});
