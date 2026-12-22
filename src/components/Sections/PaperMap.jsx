import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import { categories } from "../../data/categories";
import { paperMap } from "../../data/paperMap";
import { publications } from "../../data/publications";
import { useFinePointer, useMediaQuery, useReducedMotion } from "../../hooks/useReducedMotion";
import { seededRandom } from "../../lib";

const byId = Object.fromEntries(publications.map((p) => [p.id, p]));
const mapById = Object.fromEntries(paperMap.map((p) => [p.id, p]));
const short = (t) => t.split(":")[0];
const ease = (t) => 1 - (1 - t) ** 3;
// Reading order, left to right: the order of the dots for assistive tech, and Home/End.
const reading = [...paperMap].sort((a, b) => a.x - b.x || a.y - b.y);
const ARROWS = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] };

/** Ask the publication list to open a paper (it listens for this event). */
function openPaper(id) {
	window.dispatchEvent(new CustomEvent("drr-open-paper", { detail: id }));
}

export default function PaperMap() {
	const wide = useMediaQuery("(min-width: 768px)");
	const reduced = useReducedMotion();
	const fine = useFinePointer();
	const W = wide ? 1000 : 600;
	const H = wide ? 560 : 640;
	const PAD = 24;
	const uid = useId();
	const keysId = `${uid}-keys`;
	const nearId = `${uid}-near`;

	const ref = useRef(null);
	const svgRef = useRef(null);
	const dotRefs = useRef({});
	const pointerType = useRef("mouse");
	const [progress, setProgress] = useState(reduced ? 1 : 0);
	const [scale, setScale] = useState(1); // CSS px per viewBox unit
	const [hovered, setHovered] = useState(null); // under a mouse or pen
	const [tapped, setTapped] = useState(null); // first tap on a touch screen: show it, a second tap opens it
	const [focused, setFocused] = useState(null); // keyboard focus
	const [current, setCurrent] = useState(reading[0].id); // the map's one Tab stop (roving focus)
	const [dismissed, setDismissed] = useState(null); // tooltip closed with Escape
	const [chipHover, setChipHover] = useState(null);
	const [picked, setPicked] = useState(null);
	const active = chipHover || picked;
	const shown = hovered || tapped || focused;

	// Points drift from a random scatter into their embedding positions as the map scrolls into view.
	useEffect(() => {
		if (reduced) {
			setProgress(1);
			return undefined;
		}
		let id = 0;
		const update = () => {
			id = 0;
			const r = ref.current?.getBoundingClientRect();
			if (!r) return;
			const vh = window.innerHeight;
			setProgress(Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.75))));
		};
		const onScroll = () => {
			if (!id) id = requestAnimationFrame(update);
		};
		update();
		window.addEventListener("scroll", onScroll, { passive: true });
		window.addEventListener("resize", onScroll);
		return () => {
			window.removeEventListener("scroll", onScroll);
			window.removeEventListener("resize", onScroll);
			cancelAnimationFrame(id);
		};
	}, [reduced]);

	// The rendered size, so hit areas and the focus ring can be sized in screen pixels.
	useEffect(() => {
		const el = svgRef.current;
		if (!el) return undefined;
		const measure = () => setScale(el.getBoundingClientRect().width / W || 1);
		measure();
		const ro = new ResizeObserver(measure);
		ro.observe(el);
		return () => ro.disconnect();
	}, [W]);

	// A tap elsewhere on the page dismisses a tapped dot.
	useEffect(() => {
		if (!tapped) return undefined;
		const off = (e) => {
			if (!ref.current?.contains(e.target)) setTapped(null);
		};
		document.addEventListener("pointerdown", off);
		return () => document.removeEventListener("pointerdown", off);
	}, [tapped]);

	// Escape closes the tooltip (until another dot is shown).
	useEffect(() => {
		setDismissed(null);
		if (!shown) return undefined;
		const onKey = (e) => {
			if (e.key === "Escape") setDismissed(shown);
		};
		document.addEventListener("keydown", onKey);
		return () => document.removeEventListener("keydown", onKey);
	}, [shown]);

	const start = useMemo(() => {
		const rand = seededRandom("scatter");
		return Object.fromEntries(paperMap.map((p) => [p.id, { x: rand(), y: rand() }]));
	}, []);

	const t = ease(progress);
	const pos = (p) => {
		const s = start[p.id];
		const x = s.x + (p.x - s.x) * t;
		const y = s.y + (p.y - s.y) * t;
		return { x: PAD + x * (W - 2 * PAD), y: PAD + y * (H - 2 * PAD) };
	};
	const px = 1 / scale; // one screen pixel in viewBox units
	const hitR = Math.max(18, 12.5 * px); // hit areas at least 25 px across, whatever the size of the map

	const counts = useMemo(
		() => Object.fromEntries(categories.map((c) => [c.id, publications.filter((p) => p.categories.includes(c.id)).length])),
		[],
	);
	const hp = shown && shown !== dismissed ? mapById[shown] : null;
	const hpos = hp ? pos(hp) : null;
	const fpos = focused ? pos(mapById[focused]) : null;
	// Draw highlighted and hovered dots last so they sit on top.
	const order = [...paperMap].sort((a, b) => {
		const rank = (p) => (p.id === shown ? 2 : active && byId[p.id].categories.includes(active) ? 1 : 0);
		return rank(a) - rank(b);
	});

	/** The dot nearest to a pointer event, if it is within a hit radius. */
	const dotAt = (e) => {
		const r = svgRef.current.getBoundingClientRect();
		const x = ((e.clientX - r.left) / r.width) * W;
		const y = ((e.clientY - r.top) / r.height) * H;
		let best = null;
		let bestD = hitR;
		for (const p of paperMap) {
			const q = pos(p);
			const d = Math.hypot(q.x - x, q.y - y);
			if (d <= bestD) {
				bestD = d;
				best = p.id;
			}
		}
		return best;
	};

	/** The nearest dot in an arrow key's direction, favouring dots straight ahead over ones off to the side. */
	const neighbour = (id, dx, dy) => {
		const a = pos(mapById[id]);
		let best = null;
		let bestScore = Infinity;
		for (const p of paperMap) {
			if (p.id === id) continue;
			const b = pos(p);
			const along = (b.x - a.x) * dx + (b.y - a.y) * dy;
			if (along <= 0) continue;
			const score = along + 2 * Math.abs((b.x - a.x) * dy - (b.y - a.y) * dx);
			if (score < bestScore) {
				bestScore = score;
				best = p.id;
			}
		}
		return best;
	};

	const moveTo = (id) => {
		setCurrent(id);
		dotRefs.current[id]?.focus();
	};

	const onKeyDown = (e) => {
		const id = e.target.getAttribute?.("data-paper");
		if (!id || e.altKey || e.ctrlKey || e.metaKey) return;
		if (e.key === "Enter" || e.key === " ") {
			e.preventDefault();
			openPaper(id);
			return;
		}
		let next;
		if (ARROWS[e.key]) next = neighbour(id, ...ARROWS[e.key]);
		else if (e.key === "Home") next = reading[0].id;
		else if (e.key === "End") next = reading[reading.length - 1].id;
		else return;
		e.preventDefault(); // arrows move within the map, not the page
		if (next) moveTo(next);
	};

	const onClick = (e) => {
		// Clicks from assistive tech or a keyboard have no position: use the dot that got them.
		const id = e.detail === 0 ? e.target.closest?.("[data-paper]")?.getAttribute("data-paper") : dotAt(e);
		if (pointerType.current === "touch" && e.detail !== 0) {
			// First tap shows the paper and its nearest neighbours; a second tap on the same dot opens it.
			if (id && id === tapped) {
				setTapped(null);
				openPaper(id);
			} else setTapped(id);
			if (id) setCurrent(id);
			return;
		}
		if (!id) return;
		setCurrent(id);
		openPaper(id);
	};

	let hint = null;
	let tip = null;
	if (hp) {
		if (shown === tapped && !hovered) hint = "Tap again to open";
		else if (shown === focused && !hovered) hint = "Arrow keys move · Enter opens";
		// Beside the dot where there is room (left of it in the right part of the map), else above or below it.
		const cw = W * scale;
		const tw = Math.min(288, cw - 16);
		const x = hpos.x * scale;
		const y = hpos.y * scale;
		const right = x + 18 + tw <= cw - 8;
		const left = x - 18 - tw >= 8;
		const side = hpos.x > W * 0.6 ? (left ? -1 : right ? 1 : 0) : right ? 1 : left ? -1 : 0;
		tip = side
			? { width: tw, left: side > 0 ? x + 18 : x - 18 - tw, top: y, transform: `translateY(${hpos.y > H * 0.55 ? "calc(-100% + 10px)" : "-10px"})` }
			: { width: tw, left: Math.min(Math.max(8, x - tw / 2), cw - tw - 8), top: y, transform: `translateY(${hpos.y > H * 0.5 ? "calc(-100% - 24px)" : "24px"})` };
	}

	return (
		<div className="mx-auto w-full max-w-[1600px] px-5 py-24 md:px-10 md:py-32">
			<div className="grid gap-6 md:grid-cols-12 md:items-end">
				<div className="md:col-span-7">
					<p className="eyebrow">Machine learning on my own papers</p>
					<h2 className="display mt-4 text-[13vw] leading-[0.9] md:text-[6.5rem]">
						Papers in embedding space<span className="text-ikb-600">.</span>
					</h2>
				</div>
				<p className="font-serif text-lg text-ink-soft md:col-span-5">
					Each dot is a paper. I embedded every title and abstract with a sentence transformer
					(all-mpnet-base-v2) and projected the embeddings to 2D with t-SNE. Papers about similar things land
					close together. Pick a thread to light it up.
				</p>
			</div>

			<div className="mt-10 flex flex-wrap gap-2" role="group" aria-label="Highlight a research thread">
				{categories.map((c) => {
					const on = picked === c.id;
					return (
						<button
							key={c.id}
							type="button"
							aria-pressed={on}
							onClick={() => setPicked(on ? null : c.id)}
							onPointerEnter={() => setChipHover(c.id)}
							onPointerLeave={() => setChipHover(null)}
							className={`rounded-full border px-3 py-1.5 font-display text-xs font-bold uppercase tracking-widest transition-colors ${
								on || chipHover === c.id ? "border-ikb-600 bg-ikb-600 text-cosmic-latte-100" : "border-ink/25 hover:border-ink"
							}`}
						>
							{c.short} · {counts[c.id]}
						</button>
					);
				})}
			</div>

			<div ref={ref} className="relative mt-6 rounded-3xl border border-ink/15 bg-cosmic-latte-50">
				<p id={keysId} className="sr-only">
					Arrow keys move to the nearest paper in that direction, Home and End to the first and last. Enter opens the
					paper in the publication list.
				</p>
				<svg
					ref={svgRef}
					viewBox={`0 0 ${W} ${H}`}
					className="block h-auto w-full"
					role="group"
					aria-label="Map of all papers by topic similarity"
					aria-describedby={keysId}
					onPointerDown={(e) => {
						pointerType.current = e.pointerType;
					}}
					onPointerMove={(e) => {
						if (e.pointerType !== "touch") setHovered(dotAt(e));
					}}
					onPointerLeave={() => setHovered(null)}
					// A click shouldn't move focus to whichever hit area is on top; the click picks the nearest dot.
					onMouseDown={(e) => e.preventDefault()}
					onClick={onClick}
					onKeyDown={onKeyDown}
				>
					{hp &&
						hp.neighbors.map((nid) => {
							const np = pos(mapById[nid]);
							return <line key={nid} x1={hpos.x} y1={hpos.y} x2={np.x} y2={np.y} stroke="#002FA7" strokeWidth="2" strokeDasharray="4 4" opacity="0.6" />;
						})}
					<g pointerEvents="none">
						{order.map((p) => {
							const { x, y } = pos(p);
							const lit = active ? byId[p.id].categories.includes(active) : false;
							const isShown = shown === p.id;
							const isNeighbor = hp?.neighbors.includes(p.id);
							const fill = isShown || lit ? "#002FA7" : isNeighbor ? "#3356BF" : "#14110B";
							const dim = active && !lit && !isShown && !isNeighbor;
							return (
								<circle
									key={p.id}
									cx={x}
									cy={y}
									r={isShown ? 11 : lit ? 8.5 : 6.5}
									fill={fill}
									fillOpacity={dim ? 0.15 : 1}
									stroke="#FFFCF4"
									strokeWidth="2"
									style={{ transition: "r 200ms, fill 200ms, fill-opacity 200ms" }}
								/>
							);
						})}
						{fpos && <circle cx={fpos.x} cy={fpos.y} r={11 + 5 * px} fill="none" stroke="#002FA7" strokeWidth={2.5 * px} />}
					</g>
					{/* The dots as buttons, one Tab stop for the whole map: invisible hit areas over the drawn dots. */}
					{reading.map((p) => {
						const { x, y } = pos(p);
						const paper = byId[p.id];
						return (
							<g
								key={p.id}
								ref={(el) => {
									dotRefs.current[p.id] = el;
								}}
								role="button"
								tabIndex={p.id === current ? 0 : -1}
								data-paper={p.id}
								aria-label={`${paper.title} (${paper.venueShort}${paper.year ? ` ${paper.year}` : ""}). Open in the publication list.`}
								aria-describedby={hp?.id === p.id ? nearId : undefined}
								onFocus={(e) => {
									setCurrent(p.id);
									setFocused(e.currentTarget.matches(":focus-visible") ? p.id : null);
								}}
								onBlur={() => setFocused(null)}
								data-cursor="open"
								className="cursor-pointer outline-none"
							>
								<circle cx={x} cy={y} r={hitR} fill="transparent" />
							</g>
						);
					})}
				</svg>

				{hp && (
					<div className="pointer-events-none absolute z-10 rounded-2xl bg-ink p-4 text-cosmic-latte-100 shadow-2xl" style={tip}>
						<p className="font-display text-[0.75rem] font-bold uppercase tracking-[0.2em] text-ikb-200">
							{byId[hp.id].venueShort} {byId[hp.id].year}
						</p>
						<p className="mt-1 font-serif text-base leading-snug">{byId[hp.id].title}</p>
						<div id={nearId}>
							<p className="mt-3 font-display text-[0.75rem] font-bold uppercase tracking-[0.2em] text-cosmic-latte-100/60">Nearest papers</p>
							<ul className="mt-1 space-y-0.5 font-serif text-sm text-cosmic-latte-100/80">
								{hp.neighbors.map((n) => (
									<li key={n}>
										<span aria-hidden="true">· </span>
										{byId[n].shortTitle || short(byId[n].title)}
									</li>
								))}
							</ul>
						</div>
						{hint && (
							<p className="mt-3 font-display text-[0.75rem] font-bold uppercase tracking-[0.2em] text-ikb-200" aria-hidden="true">
								{hint}
							</p>
						)}
					</div>
				)}
			</div>
			<p className="mt-3 font-serif text-sm italic text-ink-muted">
				{fine ? "Click a dot to open the paper." : "Tap a dot to see its nearest papers, and tap it again to open the paper."}{" "}
				Distances within a cluster are meaningful; distances between clusters less so (that's t-SNE).
			</p>
		</div>
	);
}
