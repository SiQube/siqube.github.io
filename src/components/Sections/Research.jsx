import React, { useEffect, useRef, useState } from "react";
import { categories } from "../../data/categories";
import { publications } from "../../data/publications";
import { getLenis } from "../../hooks/useLenis";
import { useMediaQuery, useReducedMotion } from "../../hooks/useReducedMotion";
import CategoryMotif from "../CategoryMotif";

const counts = Object.fromEntries(categories.map((c) => [c.id, publications.filter((p) => p.categories.includes(c.id)).length]));

// Keyboard focus ring around a whole card (same ring as the site-wide :focus-visible), drawn when its button has focus.
// Browsers without :has() keep the site-wide ring on the button itself instead.
const CARD_FOCUS = "has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-[3px] has-[:focus-visible]:outline-ikb-600";

/** Smooth-scroll the page to an absolute position (a number, so no scroll-margin or scroll-padding applies). */
function scrollPageTo(y) {
	const lenis = getLenis();
	if (!lenis) {
		window.scrollTo({ top: y, behavior: "smooth" });
		return;
	}
	// Resync first if a native scroll (e.g. the browser bringing the focused element into view) left Lenis stale.
	if (!lenis.isScrolling && Math.abs(lenis.animatedScroll - window.scrollY) > 1) lenis.scrollTo(window.scrollY, { immediate: true });
	lenis.scrollTo(y, { duration: 0.9 });
}

/**
 * One research thread. The heading stays plain text; the "Explore papers" button stretches over the whole card
 * (its ::after covers it), so the card still clicks anywhere without putting the heading inside a button.
 */
function Panel({ category, index, onSelect, grid }) {
	return (
		<article
			className={`group relative flex shrink-0 snap-center flex-col justify-between overflow-hidden rounded-3xl border border-ink/15 bg-cosmic-latte-50 p-6 text-left transition-colors duration-500 hover:bg-ink hover:text-cosmic-latte-100 md:p-8 ${CARD_FOCUS} ${
				grid ? "min-h-[36rem] gap-6" : "h-[min(72vh,640px)] w-[82vw] md:w-[30rem]"
			}`}
		>
			<div className="flex items-start justify-between">
				<span
					aria-hidden="true"
					className="display text-[7rem] leading-none text-transparent [-webkit-text-stroke:2px_#14110B] group-hover:[-webkit-text-stroke:2px_#99A7DC] md:text-[9rem]"
				>
					{String(index + 1).padStart(2, "0")}
				</span>
				<span className="mt-3 rounded-full border border-current px-3 py-1 font-display text-xs font-bold uppercase tracking-widest">
					{counts[category.id]} papers
				</span>
			</div>

			<CategoryMotif motif={category.motif} className="mx-auto h-32 w-full max-w-[18rem] transition-transform duration-500 group-hover:scale-105 md:h-40" />

			<div>
				<h3 className="display text-4xl md:text-5xl">{category.title}</h3>
				<p className="mt-3 font-serif text-base leading-snug opacity-75">{category.description}</p>
				<button
					type="button"
					onClick={() => onSelect(category.id)}
					data-cursor="view"
					className="mt-4 block text-left font-display text-sm font-bold uppercase tracking-widest text-ikb-600 after:absolute after:inset-0 after:rounded-3xl group-hover:text-ikb-200 supports-[selector(:has(*))]:outline-none"
				>
					Explore papers <span aria-hidden="true">→</span>
					<span className="sr-only">: {category.title}</span>
				</button>
			</div>
		</article>
	);
}

export default function Research({ onSelectCategory }) {
	const wrap = useRef(null);
	const track = useRef(null);
	const bar = useRef(null);
	const [dist, setDist] = useState(0);
	const wide = useMediaQuery("(min-width: 768px)");
	const reduced = useReducedMotion();
	const pinned = wide && !reduced;
	// With reduced motion on a wide screen there is no scroll-driven track: show the cards as a wrapping grid
	// (a sideways strip with a hidden scrollbar can't be moved with a mouse wheel).
	const grid = wide && reduced;

	useEffect(() => {
		if (!pinned) {
			if (track.current) track.current.style.transform = "";
			return undefined;
		}
		const measure = () => setDist(Math.max(0, track.current.scrollWidth - document.documentElement.clientWidth));
		measure();
		window.addEventListener("resize", measure);
		document.fonts?.ready.then(measure);
		return () => window.removeEventListener("resize", measure);
	}, [pinned]);

	useEffect(() => {
		if (!pinned) return undefined;
		let id = 0;
		const update = () => {
			id = 0;
			const rect = wrap.current.getBoundingClientRect();
			const total = rect.height - window.innerHeight;
			const p = total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 0;
			track.current.style.transform = `translate3d(${-p * dist}px,0,0)`;
			if (bar.current) bar.current.style.transform = `scaleX(${p})`;
		};
		const onScroll = () => {
			if (!id) id = requestAnimationFrame(update);
		};
		update();
		window.addEventListener("scroll", onScroll, { passive: true });
		return () => {
			window.removeEventListener("scroll", onScroll);
			cancelAnimationFrame(id);
		};
	}, [pinned, dist]);

	// The pinned track only moves with the page's vertical scroll (its frame clips but never scrolls), so when
	// keyboard focus lands on a card, scroll the page to where scrolling down first shows all of that card (for
	// the first card that is the start, with the intro; the browser's own scroll into view knows nothing of this).
	const onTrackFocus = (e) => {
		if (!pinned || !dist || !e.target.matches(":focus-visible")) return;
		const item = [...track.current.children].find((c) => c.contains(e.target));
		if (!item) return;
		const x = item.getBoundingClientRect().left - track.current.getBoundingClientRect().left;
		const margin = 40;
		const shift = Math.min(x - margin, x + item.offsetWidth + margin - document.documentElement.clientWidth);
		const top = wrap.current.getBoundingClientRect().top + window.scrollY;
		const total = wrap.current.offsetHeight - window.innerHeight;
		scrollPageTo(top + (Math.min(dist, Math.max(0, shift)) / dist) * total);
	};

	let trackClass = "flex items-center no-scrollbar snap-x snap-mandatory overflow-x-auto pb-4 pt-2";
	if (pinned) trackClass = "flex w-max items-center will-change-transform";
	else if (grid) trackClass = "grid md:grid-cols-2 xl:grid-cols-3";

	return (
		<div ref={wrap} className="relative" style={pinned ? { height: `calc(100vh + ${dist}px)` } : undefined}>
			<div className={pinned ? "sticky top-0 flex h-screen flex-col justify-center overflow-clip" : "py-24"}>
				<div ref={track} onFocus={onTrackFocus} className={`gap-6 px-5 md:px-10 ${trackClass}`}>
					<div
						className={
							grid
								? "col-span-full flex flex-col pb-6"
								: "flex w-[82vw] shrink-0 snap-center flex-col justify-center pr-6 md:w-[36rem]"
						}
					>
						<p className="eyebrow">Research</p>
						<h2 className="display mt-4 text-[17vw] md:text-[8.5rem]">
							Ten threads<span className="text-ikb-600">,</span>
							<br />
							one signal<span className="text-ikb-600">.</span>
						</h2>
						<p className="mt-6 max-w-md font-serif text-xl leading-snug text-ink-soft">
							Everything here starts from the same small movements of the eye across a line of text. Pick a thread to
							filter the publication list.
						</p>
						{!grid && (
							<p className="mt-8 font-display text-sm font-bold uppercase tracking-[0.25em] text-ink-muted">
								{pinned ? "Scroll →" : "Swipe →"}
							</p>
						)}
					</div>

					{categories.map((c, i) => (
						<Panel key={c.id} category={c} index={i} onSelect={onSelectCategory} grid={grid} />
					))}

					<button
						type="button"
						onClick={() => onSelectCategory(null)}
						data-cursor="all"
						className={`flex shrink-0 snap-center flex-col items-start justify-end rounded-3xl bg-ikb-600 p-8 text-left text-cosmic-latte-100 transition-colors hover:bg-ink ${
							grid ? "min-h-[20rem] self-stretch" : "h-[min(72vh,640px)] w-[82vw] md:w-[26rem]"
						}`}
					>
						<span className="display text-[9rem] leading-[0.8]">All</span>
						<span className="display text-6xl">
							papers <span aria-hidden="true">→</span>
						</span>
					</button>
				</div>

				{pinned && (
					<div className="mx-5 mt-8 h-0.5 bg-ink/10 md:mx-10">
						<div ref={bar} className="h-full origin-left bg-ikb-600" style={{ transform: "scaleX(0)" }} />
					</div>
				)}
			</div>
		</div>
	);
}
