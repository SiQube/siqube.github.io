import React, { useEffect, useMemo, useRef, useState } from "react";
import { categories, categoryById } from "../../data/categories";
import { SCHOLAR_PROFILE, SELF, publications, scholarSearch } from "../../data/publications";
import { useCountUp } from "../../hooks/useCountUp";
import { useFinePointer } from "../../hooks/useReducedMotion";
import LostScanpath from "../eggs/LostScanpath";
import { scrollToId } from "../../hooks/useLenis";

const LINK_LABELS = [
	["paper", "Paper"],
	["doi", "DOI"],
	["pdf", "PDF"],
	["arxiv", "arXiv"],
	["preprint", "Preprint"],
	["openreview", "OpenReview"],
	["code", "Code"],
	["project", "Project"],
];

const catCounts = Object.fromEntries(categories.map((c) => [c.id, publications.filter((p) => p.categories.includes(c.id)).length]));
const years = [...new Set(publications.map((p) => p.year).filter(Boolean))].sort((a, b) => b - a);
const featured = publications.filter((p) => p.featured);

function sortKey(p) {
	return p.year ?? 9999;
}

function Authors({ authors, note }) {
	return (
		<span>
			{authors.map((a, i) => (
				<React.Fragment key={`${i}-${a}`}>
					{a === SELF ? <strong className="font-semibold text-ikb-600">{a}</strong> : a}
					{i < authors.length - 1 ? ", " : ""}
				</React.Fragment>
			))}
			{note ? ` ${note}` : ""}
		</span>
	);
}

function LinkPills({ paper }) {
	const entries = LINK_LABELS.filter(([k]) => paper.links[k]);
	const short = paper.shortTitle || paper.title.split(":")[0];
	const hasPaper = ["paper", "doi", "arxiv", "pdf"].some((k) => paper.links[k]);
	return (
		<div className="flex flex-wrap gap-2">
			{entries.map(([k, label]) => (
				<a
					key={k}
					href={paper.links[k]}
					target="_blank"
					rel="noopener noreferrer"
					aria-label={`${label}: ${short} (opens in a new tab)`}
					className={`pill ${k === "code" ? "border-ikb-600 text-ikb-600" : ""}`}
					data-cursor={k === "code" ? "code" : "open"}
				>
					{k === "code" && (
						<svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
							<path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.89 1.53 2.34 1.09 2.91.83.09-.65.35-1.09.64-1.34-2.22-.25-4.56-1.11-4.56-4.95 0-1.09.39-1.99 1.03-2.69-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.03a9.5 9.5 0 0 1 5 0c1.91-1.3 2.75-1.03 2.75-1.03.55 1.38.2 2.4.1 2.65.64.7 1.03 1.6 1.03 2.69 0 3.85-2.34 4.7-4.57 4.94.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2z" />
						</svg>
					)}
					{label} ↗
				</a>
			))}
			{!hasPaper && (
				<a
					href={scholarSearch(paper.title)}
					target="_blank"
					rel="noopener noreferrer"
					aria-label={`Find “${short}” on Google Scholar (opens in a new tab)`}
					className="pill"
					data-cursor="find"
				>
					Find on Scholar ↗
				</a>
			)}
		</div>
	);
}

function FeaturedCard({ paper, onOpen }) {
	const title = paper.shortTitle || paper.title.split(":")[0];
	return (
		<article className="group relative aspect-[4/3] w-full overflow-hidden rounded-3xl bg-ink text-left text-cosmic-latte-100 sm:aspect-[4/5]">
			{paper.image.startsWith("/previews/") ? (
				// A figure from the paper: show it whole on white instead of cropping it to the card.
				<div className="absolute inset-0 bg-white p-4 pb-32">
					<img src={paper.image} alt="" className="h-full w-full object-contain object-top transition-transform duration-700 group-hover:scale-105" />
				</div>
			) : (
				<img src={paper.image} alt="" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
			)}
			<div className="absolute inset-0 bg-gradient-to-t from-ink from-20% via-ink/70 via-45% to-transparent to-75%" />
			<div className="absolute inset-x-0 bottom-0 p-5">
				<p className="font-display text-xs font-bold uppercase tracking-[0.2em] text-ikb-200">
					{paper.venueShort} {paper.year}
				</p>
				<h3 className="display mt-2 text-3xl hyphens-auto sm:text-xl md:text-2xl lg:text-3xl">{title}</h3>
			</div>
			{/* The whole card is the button; the heading stays outside it. */}
			<button
				type="button"
				onClick={() => onOpen(paper.id)}
				data-cursor="read"
				aria-label={`${title}: show in the publication list`}
				// The card clips overflow, so draw the focus ring inside it.
				className="absolute inset-0 rounded-3xl focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-cosmic-latte-100"
			/>
		</article>
	);
}

export default function Publications({ selected, setSelected }) {
	const [query, setQuery] = useState("");
	const [year, setYear] = useState("all");
	const [codeOnly, setCodeOnly] = useState(false);
	const [open, setOpen] = useState(null);

	const filtered = useMemo(() => {
		const q = query.trim().toLowerCase();
		return publications
			.filter((p) => selected.length === 0 || p.categories.some((c) => selected.includes(c)))
			.filter((p) => year === "all" || (year === "preprint" ? p.year == null : p.year === Number(year)))
			.filter((p) => !codeOnly || p.links.code)
			.filter(
				(p) =>
					!q ||
					p.title.toLowerCase().includes(q) ||
					p.venue.toLowerCase().includes(q) ||
					p.authors.some((a) => a.toLowerCase().includes(q)),
			)
			.sort((a, b) => sortKey(b) - sortKey(a));
	}, [selected, query, year, codeOnly]);

	const shown = useCountUp(filtered.length);
	const [hovered, setHovered] = useState(null);
	const fine = useFinePointer();
	const previewRef = useRef(null);
	const listRef = useRef(null);
	const chipsRef = useRef(null);
	const [moreChips, setMoreChips] = useState(false);

	// The thread chips scroll sideways when they don't fit: fade the right edge while more are hidden there.
	useEffect(() => {
		const el = chipsRef.current;
		if (!el) return undefined;
		const check = () => setMoreChips(el.scrollLeft + el.clientWidth < el.scrollWidth - 2);
		check();
		el.addEventListener("scroll", check, { passive: true });
		const ro = new ResizeObserver(check);
		ro.observe(el);
		return () => {
			el.removeEventListener("scroll", check);
			ro.disconnect();
		};
	}, []);

	// Floating Figure-1 preview over the list. It sits in the list's right-hand column and follows the pointer
	// vertically, so it never covers the title being read; over that column it moves to the pointer's left.
	useEffect(() => {
		if (!fine) return undefined;
		const WIDTH = 256; // the venue + toggle columns: 11rem + 2rem + two 1.5rem gaps
		const target = { x: 0, y: 0 };
		const pos = { x: 0, y: 0 };
		let id = 0;
		const move = (e) => {
			target.x = e.clientX;
			target.y = e.clientY;
		};
		const loop = () => {
			const list = listRef.current?.getBoundingClientRect();
			let x = list ? list.right - WIDTH : target.x + 28;
			if (target.x > x - 24) x = target.x - WIDTH - 36;
			const y = Math.min(Math.max(target.y - 100, 80), window.innerHeight - 250);
			pos.x += (x - pos.x) * 0.15;
			pos.y += (y - pos.y) * 0.15;
			if (previewRef.current) previewRef.current.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
			id = requestAnimationFrame(loop);
		};
		window.addEventListener("pointermove", move);
		id = requestAnimationFrame(loop);
		return () => {
			window.removeEventListener("pointermove", move);
			cancelAnimationFrame(id);
		};
	}, [fine]);
	const showHover = hovered && hovered.preview && hovered.id !== open;
	const filtersActive = selected.length > 0 || query || year !== "all" || codeOnly;

	const toggleCat = (id) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

	const openPaper = (id) => {
		setSelected([]);
		setQuery("");
		setYear("all");
		setCodeOnly(false);
		const collapsing = open !== null && open !== id;
		setOpen(id);
		const aim = () => {
			scrollToId(`pub-${id}`, -window.innerHeight / 3);
			// Keyboard users continue from the opened paper (no second scroll; no ring after a mouse click).
			document.getElementById(`pub-${id}`)?.querySelector("button[aria-expanded]")?.focus({ preventScroll: true });
		};
		if (!collapsing) {
			setTimeout(aim, 60);
			return;
		}
		// Another open row is closing and shifts this one while it collapses: aim once it has finished.
		const list = listRef.current;
		let started = false;
		let done = false;
		const isRows = (e) => e.propertyName === "grid-template-rows";
		const onStart = (e) => {
			if (isRows(e)) started = true;
		};
		const onEnd = (e) => {
			if (isRows(e)) finish();
		};
		const finish = () => {
			if (done) return;
			done = true;
			list?.removeEventListener("transitionstart", onStart);
			list?.removeEventListener("transitionend", onEnd);
			aim();
		};
		list?.addEventListener("transitionstart", onStart);
		list?.addEventListener("transitionend", onEnd);
		setTimeout(() => !started && finish(), 600); // no collapse animation ran
		setTimeout(finish, 3000); // never wait longer than this
	};

	// The paper map (and anything else) can open a paper by dispatching "drr-open-paper".
	const openRef = useRef(openPaper);
	openRef.current = openPaper;
	useEffect(() => {
		const on = (e) => openRef.current(e.detail);
		window.addEventListener("drr-open-paper", on);
		return () => window.removeEventListener("drr-open-paper", on);
	}, []);

	let lastYear;

	return (
		<div className="mx-auto w-full max-w-[1600px] px-5 py-24 md:px-10 md:py-36">
			<div className="flex flex-wrap items-end justify-between gap-6">
				<div>
					<p className="eyebrow">Publications</p>
					<h2 className="display mt-4 text-[18vw] md:text-[11rem]">
						Every paper<span className="text-ikb-600">.</span>
					</h2>
				</div>
				<p className="max-w-sm font-serif text-lg text-ink-soft">
					{publications.length} papers and preprints, sorted into ten threads. I add papers by hand, so this list may lag
					behind;{" "}
					<a href={SCHOLAR_PROFILE} target="_blank" rel="noopener noreferrer" className="text-ikb-600 underline underline-offset-4">
						Google Scholar ↗
					</a>{" "}
					has the latest.
				</p>
			</div>

			{!filtersActive && (
				<div className="mt-14">
					<p className="font-display text-xs font-bold uppercase tracking-[0.25em] text-ink-muted">Featured</p>
					<div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
						{featured.map((p) => (
							<FeaturedCard key={p.id} paper={p} onOpen={openPaper} />
						))}
					</div>
				</div>
			)}

			{/* Filters */}
			<div className="relative z-20 -mx-5 mt-14 md:sticky md:top-16 border-y border-ink/10 bg-cosmic-latte-100/90 px-5 py-4 backdrop-blur-md md:-mx-10 md:px-10">
				<div
					ref={chipsRef}
					className={`no-scrollbar -m-1.5 flex gap-2 overflow-x-auto p-1.5 pb-2.5 ${moreChips ? "[mask-image:linear-gradient(to_right,black_85%,transparent)]" : ""}`}
					data-lenis-prevent-wheel
				>
					<button
						type="button"
						onClick={() => setSelected([])}
						className={`shrink-0 rounded-full border px-4 py-1.5 font-display xl:px-3 text-xs font-bold uppercase tracking-widest transition-colors ${
							selected.length === 0 ? "border-ink bg-ink text-cosmic-latte-100" : "border-ink/20 hover:border-ink"
						}`}
					>
						All · {publications.length}
					</button>
					{categories.map((c) => {
						const on = selected.includes(c.id);
						return (
							<button
								key={c.id}
								type="button"
								onClick={() => toggleCat(c.id)}
								aria-pressed={on}
								title={c.title}
								className={`shrink-0 rounded-full border px-4 py-1.5 font-display xl:px-3 text-xs font-bold uppercase tracking-widest transition-colors ${
									on ? "border-ikb-600 bg-ikb-600 text-cosmic-latte-100" : "border-ink/20 hover:border-ikb-600 hover:text-ikb-600"
								}`}
							>
								{categoryById[c.id].number} {c.short} · {catCounts[c.id]}
							</button>
						);
					})}
				</div>
				<div className="mt-3 flex flex-wrap items-center gap-3">
					<label className="relative flex-1 min-w-[12rem]">
						<span className="sr-only">Search publications</span>
						<input
							type="search"
							value={query}
							onChange={(e) => setQuery(e.target.value)}
							placeholder="Search title, author, venue…"
							className="w-full rounded-full border border-ink/20 bg-transparent px-4 py-2 font-serif text-base outline-none transition-colors placeholder:text-ink-muted focus:border-ikb-600"
						/>
					</label>
					<select
						value={year}
						onChange={(e) => setYear(e.target.value)}
						aria-label="Filter by year"
						className="rounded-full border border-ink/20 bg-transparent px-4 py-2 font-display text-sm font-bold uppercase tracking-widest outline-none focus:border-ikb-600"
					>
						<option value="all">All years</option>
						<option value="preprint">Preprints (no year)</option>
						{years.map((y) => (
							<option key={y} value={y}>
								{y}
							</option>
						))}
					</select>
					<button
						type="button"
						onClick={() => setCodeOnly((v) => !v)}
						aria-pressed={codeOnly}
						className={`rounded-full border px-4 py-2 font-display text-sm font-bold uppercase tracking-widest transition-colors ${
							codeOnly ? "border-ikb-600 bg-ikb-600 text-cosmic-latte-100" : "border-ink/20 hover:border-ikb-600"
						}`}
					>
						{"</>"} Has code
					</button>
					<p className="ml-auto font-display text-sm font-bold uppercase tracking-widest text-ink-muted">
						<span className="text-ink tabular-nums">{shown}</span> / {publications.length}
					</p>
					<p className="sr-only" aria-live="polite">
						{filtered.length} of {publications.length} papers shown
					</p>
				</div>
			</div>

			{/* List */}
			<ol ref={listRef} className="mt-2" onPointerLeave={() => setHovered(null)}>
				{filtered.map((p) => {
					const isOpen = open === p.id;
					const y = p.year ?? "Preprint";
					const newYear = y !== lastYear;
					lastYear = y;
					return (
						<li key={p.id} id={`pub-${p.id}`} className="border-b border-ink/10">
							{/* A div, not a button, so titles can be selected and copied. The + button is the keyboard control. */}
							<div
								onClick={() => {
									// Don't toggle when the click ended a text selection.
									if (window.getSelection()?.toString()) return;
									setOpen(isOpen ? null : p.id);
								}}
								onPointerEnter={() => setHovered(p)}
								data-cursor={isOpen ? "close" : "open"}
								className="group grid w-full cursor-pointer grid-cols-[3.5rem_1fr_auto] items-baseline gap-x-4 py-5 text-left md:grid-cols-[6rem_1fr_11rem_2rem] md:gap-x-6"
							>
								<span className={`display text-2xl md:text-4xl ${newYear ? "text-ink" : "text-ink/20"}`}>
									{typeof y === "number" ? `’${String(y).slice(2)}` : "Pre"}
								</span>
								<span>
									<span className="block cursor-text select-text font-serif text-lg leading-snug transition-colors duration-300 group-hover:text-ikb-600 md:text-2xl">
										{p.title}
									</span>
									<span className="mt-1 block font-serif text-sm text-ink-muted">
										{p.authors.slice(0, 4).join(", ")}
										{p.authors.length > 4 || p.authorsNote ? " et al." : ""}
									</span>
									<span className="mt-2 flex flex-wrap gap-1.5">
										{p.categories.map((c) => (
											<span key={c} className="rounded-full bg-ink/5 px-2 py-0.5 font-display text-[0.75rem] font-bold uppercase tracking-widest text-ink-muted">
												{categoryById[c].short}
											</span>
										))}
										{p.links.code && (
											<span className="rounded-full bg-ikb-50 px-2 py-0.5 font-display text-[0.75rem] font-bold uppercase tracking-widest text-ikb-600">
												{"</>"} code
											</span>
										)}
									</span>
								</span>
								<span className="hidden text-right font-display text-sm font-bold uppercase tracking-widest md:block">{p.venueShort}</span>
								<button
									type="button"
									onClick={(e) => {
										e.stopPropagation();
										setOpen(isOpen ? null : p.id);
									}}
									aria-expanded={isOpen}
									aria-label={`${isOpen ? "Hide" : "Show"} details for “${p.title}”`}
									className={`justify-self-end font-display text-3xl leading-none transition-transform duration-300 ${isOpen ? "rotate-45 text-ikb-600" : ""}`}
								>
									+
								</button>
							</div>

							<div className={`grid transition-[grid-template-rows] duration-500 ease-out ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
								{/* inert while collapsed, so keyboard focus skips the hidden links (React 18 needs the string form). */}
								<div className="overflow-hidden" inert={isOpen ? undefined : ""}>
									<div className={`grid gap-6 pb-8 md:gap-x-6 ${p.preview ? "md:grid-cols-[6rem_1fr_18rem]" : "md:grid-cols-[6rem_1fr]"}`}>
										<div className="hidden md:block" />
										<div className="space-y-4">
											<p className="font-serif text-base text-ink-soft">
												<Authors authors={p.authors} note={p.authorsNote} />
											</p>
											<p className="font-serif text-base italic">
												{p.venue}
												{p.year ? `, ${p.year}` : ""}
											</p>
											{p.abstract && <p className="max-w-3xl font-serif text-base leading-relaxed text-ink-soft">{p.abstract}</p>}
											<LinkPills paper={p} />
											<button
												type="button"
												onClick={() => window.dispatchEvent(new CustomEvent("drr-extend-paper", { detail: p.id }))}
												className="font-display text-xs font-bold uppercase tracking-widest text-ikb-600 transition-colors hover:text-ink"
											>
												Extend this in a thesis or project →
											</button>
										</div>
										{p.preview && (
											<figure className="self-start overflow-hidden rounded-xl border border-ink/10 bg-white p-2">
												{isOpen && <img src={p.preview} alt={p.previewFigure === 0 ? `Title page of “${p.title}”` : `Figure ${p.previewFigure ?? 1} of “${p.title}”`} loading="lazy" className="max-h-72 w-full object-contain" />}
												<figcaption className="px-1 pt-1 font-display text-[0.75rem] font-bold uppercase tracking-widest text-ink-muted">{p.previewFigure === 0 ? "Title page" : `Figure ${p.previewFigure ?? 1}`}</figcaption>
											</figure>
										)}
									</div>
								</div>
							</div>
						</li>
					);
				})}
			</ol>

			{filtered.length === 0 && (
				<div className="py-20 text-center">
					<LostScanpath />
					<p className="display text-5xl">No fixations here.</p>
					<button
						type="button"
						onClick={() => {
							setSelected([]);
							setQuery("");
							setYear("all");
							setCodeOnly(false);
						}}
						className="pill mt-6"
					>
						Reset filters
					</button>
				</div>
			)}

			{fine && (
				<div
					ref={previewRef}
					aria-hidden="true"
					className="pointer-events-none fixed left-0 top-0 z-30 w-64 overflow-hidden rounded-2xl border border-ink/10 bg-white p-2 shadow-2xl transition-[opacity,scale] duration-300"
					style={{ opacity: showHover ? 1 : 0, scale: showHover ? "1" : "0.85" }}
				>
					{hovered?.preview && <img src={hovered.preview} alt="" className="max-h-52 w-full object-contain" />}
				</div>
			)}
		</div>
	);
}
