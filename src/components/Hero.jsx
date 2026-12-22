import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useScanpath } from "../hooks/useScanpath";
import { useFinePointer, useReducedMotion } from "../hooks/useReducedMotion";
import Socials from "./Socials";
import { toast } from "./eggs/Toast";

const REGRESSIONS_FOR_TOAST = 10;
const PROXY_PAPER = "https://doi.org/10.1145/3715669.3723113";
const CUI_DING = "https://cuierd.github.io/";

function MouseTrackingNote({ onClose }) {
	useEffect(() => {
		const key = (e) => e.key === "Escape" && onClose();
		window.addEventListener("keydown", key);
		return () => window.removeEventListener("keydown", key);
	}, [onClose]);
	const link = "text-ikb-200 underline underline-offset-4 hover:text-cosmic-latte-100";
	return (
		<div
			id="mouse-tracking-note"
			role="note"
			className="absolute left-4 right-4 top-14 z-20 rounded-2xl bg-ink p-5 font-serif text-base leading-snug text-cosmic-latte-100 shadow-2xl md:left-8 md:right-auto md:max-w-md"
		>
			<button type="button" onClick={onClose} aria-label="Close note" className="float-right ml-3 text-lg leading-none text-cosmic-latte-100/60 hover:text-cosmic-latte-100">
				×
			</button>
			This demo uses <strong>mouse tracking</strong>, not eye tracking: fixations are detected from where your pointer
			pauses. Mouse tracking is a scalable proxy for reading behaviour. So far I've only used it for{" "}
			<a href={PROXY_PAPER} target="_blank" rel="noopener noreferrer" className={link}>
				pre-training a gaze-based application
			</a>
			, but{" "}
			<a href={CUI_DING} target="_blank" rel="noopener noreferrer" className={link}>
				Cui Ding
			</a>{" "}
			is the real expert.
		</div>
	);
}
const WANDER_MS = 20000;

const TEXT =
	"Reading is never a straight line. Your eyes jump, pause on difficult words, skip the short ones and sometimes regress to check what they missed. Every pause, a fixation, leaves a trace of how the text was processed. I build machine learning models that read these traces to understand the reader, and models that write them to simulate one.";

function Stat({ label, value, unit }) {
	return (
		<div className="border-t border-ink/15 pt-2">
			<p className="font-display text-[0.75rem] font-bold uppercase tracking-[0.2em] text-ink-muted">{label}</p>
			<p className="display text-3xl tabular-nums md:text-4xl">
				{value}
				<span className="ml-0.5 text-base normal-case text-ink-muted">{unit}</span>
			</p>
		</div>
	);
}

export default function Hero({ onNavigate, ready }) {
	const words = useMemo(() => TEXT.split(" "), []);
	const containerRef = useRef(null);
	const wordEls = useRef([]);
	const sectionRef = useRef(null);
	const [inView, setInView] = useState(true);
	const reduced = useReducedMotion();
	const fine = useFinePointer();

	useEffect(() => {
		const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.05 });
		if (sectionRef.current) io.observe(sectionRef.current);
		return () => io.disconnect();
	}, []);

	const sp = useScanpath(containerRef, wordEls, words, { enabled: inView && !reduced });
	const { showStatic, startReplay } = sp;

	// Easter egg: after enough of your own regressions, a word of reassurance (once per visit).
	const lastFix = useRef(-1);
	const regressions = useRef(0);
	useEffect(() => {
		const last = sp.fixations[sp.fixations.length - 1];
		if (!last || last.id === lastFix.current) return;
		lastFix.current = last.id;
		if (sp.replaying || !last.regression) return;
		regressions.current += 1;
		if (regressions.current === REGRESSIONS_FOR_TOAST)
			toast("Lost? That was a regression. About 10–15% of saccades in reading go backwards. You're doing fine.");
	}, [sp.fixations, sp.replaying]);

	// Easter egg: sit still long enough and the text drifts out of focus, like a wandering mind.
	const [wandering, setWandering] = useState(false);
	useEffect(() => {
		if (!fine || !inView) return undefined;
		let last = performance.now();
		const wake = () => {
			last = performance.now();
			setWandering(false);
		};
		const t = setInterval(() => {
			if (performance.now() - last > WANDER_MS) setWandering(true);
		}, 1000);
		const evs = ["pointermove", "pointerdown", "keydown", "wheel", "scroll"];
		for (const ev of evs) window.addEventListener(ev, wake, { passive: true });
		return () => {
			clearInterval(t);
			for (const ev of evs) window.removeEventListener(ev, wake);
			setWandering(false);
		};
	}, [fine, inView]);
	const zoned = wandering && !sp.replaying;
	const [note, setNote] = useState(false);
	const closeNote = useCallback(() => setNote(false), []);
	const toggleNote = () => setNote((v) => !v);

	// Without a mouse (or with reduced motion) the paragraph shows a model scanpath instead.
	useEffect(() => {
		if (!ready) return undefined;
		if (reduced) {
			const t = setTimeout(showStatic, 300);
			return () => clearTimeout(t);
		}
		if (!fine) {
			const t = setTimeout(startReplay, 600);
			return () => clearTimeout(t);
		}
		return undefined;
	}, [ready, reduced, fine, showStatic, startReplay]);

	const fixCount = useMemo(() => {
		const m = new Map();
		for (const f of sp.fixations) if (f.word >= 0) m.set(f.word, (m.get(f.word) || 0) + 1);
		return m;
	}, [sp.fixations]);

	const n = sp.fixations.length;
	const r = (dur) => Math.min(26, 4 + Math.sqrt(dur) * 0.75);
	// Reduced motion shows the whole model scanpath at once: drawn faintly and under the words, so the text stays readable.
	const faint = reduced;

	return (
		<section id="home" ref={sectionRef} className="relative flex min-h-screen flex-col overflow-hidden pb-10 pt-24">
			<div className="mx-auto w-full max-w-[1600px] px-5 md:px-10">
				<p
					className="eyebrow transition-all duration-1000"
					style={{ opacity: ready ? 1 : 0, transform: ready ? "none" : "translateY(12px)" }}
				>
					Machine learning · Eye tracking · Reading
				</p>
				<h1 className="display mt-3 text-[19vw] text-ink md:whitespace-nowrap md:text-[11.2vw]" aria-label="David R. Reich">
					{["David R.", "Reich"].map((line, i) => (
						<span key={line} className="block overflow-hidden md:inline-block md:pb-[0.04em] md:pr-[0.22em] md:align-top">
							<span
								className="block transition-transform duration-[1100ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
								style={{ transform: ready ? "none" : "translateY(105%)", transitionDelay: `${i * 90}ms` }}
							>
								{line}
								{i === 1 && <span className="text-ikb-600">.</span>}
							</span>
						</span>
					))}
				</h1>

				<div className="mt-6 grid gap-10 lg:grid-cols-12">
					<div className="flex flex-col justify-between gap-8 lg:col-span-4">
						<div>
							<p className="font-serif text-2xl leading-snug md:text-3xl">
								I teach machines to read <em className="text-ikb-600">how people read</em>.
							</p>
							<p className="mt-4 max-w-md font-serif text-lg text-ink-soft">
								PhD researcher in machine learning for eye movements in reading, at the University of Potsdam and the
								University of Zurich.
							</p>
						</div>
						<div className="flex flex-wrap items-center gap-3">
							<button
								type="button"
								onClick={() => onNavigate("publications")}
								className="rounded-full bg-ink px-6 py-3 font-display text-sm font-bold uppercase tracking-widest text-cosmic-latte-100 transition-colors hover:bg-ikb-600"
							>
								Publications
							</button>
							<button
								type="button"
								onClick={() => onNavigate("thesis")}
								className="rounded-full border border-ink px-6 py-3 font-display text-sm font-bold uppercase tracking-widest transition-colors hover:border-ikb-600 hover:bg-ikb-600 hover:text-cosmic-latte-100"
							>
								Student supervision
							</button>
							<Socials className="ml-2" />
						</div>
					</div>

					<div className="lg:col-span-8">
						<div className="relative rounded-3xl border border-ink/15 bg-cosmic-latte-50/80 p-5 shadow-[0_30px_80px_-40px_rgba(20,17,11,0.35)] md:p-8">
							<div className="mb-5 flex flex-wrap items-center justify-between gap-3">
								<p className="flex items-center gap-2 font-display text-xs font-bold uppercase tracking-[0.2em]">
									<span className="relative flex h-2.5 w-2.5">
										<span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-regress opacity-60" />
										<span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-regress" />
									</span>
									{sp.replaying
										? sp.replayKind === "baseline"
											? "Replaying a baseline · fixate the next word"
											: "Replaying a model scanpath"
										: zoned
											? "Mind wandering detected"
											: fine ? "Gaze reader · your pointer is the eye tracker" : "Gaze reader"}
									<button
										type="button"
										onClick={toggleNote}
										aria-expanded={note}
										aria-controls="mouse-tracking-note"
										aria-label="About this demo: mouse tracking, not eye tracking"
										className="-my-[3px] -ml-[8.5px] -mr-[4.5px] inline-flex h-6 w-6 items-center justify-center text-lg leading-none text-ikb-600 hover:text-ink"
									>
										*
									</button>
								</p>
								<div className="flex gap-2">
									<button
										type="button"
										onClick={(e) => (reduced ? showStatic() : sp.startReplay(e.shiftKey ? "baseline" : "model"))}
										className="pill"
										data-cursor="play"
									>
										▶ Replay as model
									</button>
									<button type="button" onClick={sp.clear} className="pill">
										Clear
									</button>
								</div>
							</div>

							<div
								ref={containerRef}
								onPointerMove={fine ? sp.onPointerMove : undefined}
								onPointerLeave={fine ? sp.onPointerLeave : undefined}
								className="relative select-none font-serif text-xl leading-[2] md:text-[1.6rem] md:leading-[2.05]"
							>
								<p
									className={`transition-[filter,opacity] ${zoned ? "opacity-60 blur-[3px] duration-[4000ms]" : "duration-300"} ${faint ? "relative z-[1]" : ""}`}
								>
									{words.map((w, i) => {
										const active = sp.current?.word === i;
										const seen = fixCount.get(i) || 0;
										return (
											<React.Fragment key={`${w}-${i}`}>
												<span
													ref={(el) => {
														wordEls.current[i] = el;
													}}
													className={`rounded px-[1px] transition-colors duration-300 ${
														active ? "bg-ikb-600 text-cosmic-latte-100" : seen ? "text-ink" : "text-ink/60"
													}`}
												>
													{w}
												</span>{" "}
											</React.Fragment>
										);
									})}
								</p>

								{zoned && (
									<p className="pointer-events-none absolute inset-0 z-[2] flex items-center justify-center font-display text-sm font-bold uppercase tracking-[0.25em] text-ink">
										Mind wandering detected · move to come back
									</p>
								)}
								<svg className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
									{sp.fixations.slice(1).map((f, i) => {
										const p = sp.fixations[i];
										return (
											<line
												key={`s${f.id}`}
												x1={p.x}
												y1={p.y}
												x2={f.x}
												y2={f.y}
												stroke={f.regression ? "#D9480F" : "#002FA7"}
												strokeWidth={faint ? 1 : 1.5}
												strokeDasharray={f.regression ? "4 4" : undefined}
												opacity={faint ? 0.2 : 0.15 + 0.7 * ((i + 1) / n)}
											/>
										);
									})}
									{sp.current && sp.fixations.length > 0 && (
										<line
											x1={sp.fixations[n - 1].x}
											y1={sp.fixations[n - 1].y}
											x2={sp.current.x}
											y2={sp.current.y}
											stroke="#002FA7"
											strokeWidth="1.5"
											opacity="0.8"
										/>
									)}
									{sp.fixations.map((f, i) => (
										<g key={`f${f.id}`} opacity={faint ? 0.4 : 0.2 + 0.8 * ((i + 1) / n)}>
											<circle
												cx={f.x}
												cy={f.y}
												r={r(f.dur) * (faint ? 0.75 : 1)}
												fill={f.regression ? "#D9480F" : "#002FA7"}
												fillOpacity={faint ? 0.1 : 0.18}
												stroke={f.regression ? "#D9480F" : "#002FA7"}
												strokeWidth={faint ? 1 : 1.5}
											/>
											{!faint && i >= n - 6 && (
												<text
													x={f.x}
													y={f.y - r(f.dur) - 5}
													textAnchor="middle"
													className="fill-ink-muted font-display text-[10px] font-bold"
												>
													{f.dur}
												</text>
											)}
										</g>
									))}
									{sp.current && (
										<circle
											cx={sp.current.x}
											cy={sp.current.y}
											r={r(sp.current.dur)}
											fill="#002FA7"
											fillOpacity="0.3"
											stroke="#002FA7"
											strokeWidth="2"
										/>
									)}
								</svg>
							</div>

							<div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
								<Stat label="Fixations" value={sp.measures.count} />
								<Stat label="Mean fix. duration" value={sp.measures.meanDur} unit="ms" />
								<Stat label="Regressions" value={Math.round(sp.measures.regressionRate * 100)} unit="%" />
								<Stat label="Skipped words" value={Math.round(sp.measures.skipRate * 100)} unit="%" />
							</div>
							<p className="mt-4 font-serif text-sm italic text-ink-muted">
								Not real eye tracking,{" "}
								<button type="button" onClick={toggleNote} aria-expanded={note} aria-controls="mouse-tracking-note" className="italic text-ikb-600 underline underline-offset-4 hover:text-ink">
									see note*
								</button>
							</p>
							{note && <MouseTrackingNote onClose={closeNote} />}
						</div>
					</div>
				</div>
			</div>
		</section>
	);
}
