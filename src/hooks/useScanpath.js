import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { seededRandom } from "../lib";

// Dispersion-threshold fixation detection (I-DT) applied to the pointer:
// the pointer counts as fixating while it stays within DISPERSION px for at least MIN_FIX ms.
const DISPERSION = 22;
const MIN_FIX = 100;
const MAX_FIXATIONS = 60;
const SACCADE_MS = 35;

/**
 * Model-like scanpath over `words`: mostly forward, skips short words, refixates long ones,
 * occasionally regresses. Durations grow with word length. Deterministic.
 */
export function scriptedScanpath(words, seed = "eyettention") {
	const rand = seededRandom(seed);
	const steps = [];
	let i = 0;
	while (i < words.length) {
		const len = words[i].replace(/[^\p{L}\p{N}]/gu, "").length;
		steps.push({ word: i, dur: Math.round(150 + 11 * len + rand() * 90) });
		if (len >= 9 && rand() < 0.45) steps.push({ word: i, dur: Math.round(110 + rand() * 70), refix: true });
		if (i > 3 && rand() < 0.1) {
			const back = Math.max(0, i - 1 - Math.floor(rand() * 3));
			steps.push({ word: back, dur: Math.round(140 + rand() * 80) });
		}
		const next = words[i + 1] ? words[i + 1].replace(/[^\p{L}\p{N}]/gu, "").length : 99;
		i += next <= 3 && rand() < 0.6 ? 2 : 1;
	}
	return steps;
}

/** Simplest possible reader: fixate every word once, in order, for the same duration. */
export function nextWordScanpath(words) {
	return words.map((_, i) => ({ word: i, dur: 200 }));
}

export function computeMeasures(fixations, wordCount) {
	const n = fixations.length;
	if (n === 0) return { count: 0, meanDur: 0, regressionRate: 0, skipRate: 0, totalMs: 0 };
	const totalMs = fixations.reduce((s, f) => s + f.dur, 0);
	const onWords = fixations.filter((f) => f.word >= 0);
	const regressions = fixations.filter((f) => f.regression).length;
	const maxWord = onWords.reduce((m, f) => Math.max(m, f.word), -1);
	const firstWord = onWords.reduce((m, f) => Math.min(m, f.word), wordCount);
	const fixated = new Set(onWords.map((f) => f.word));
	const span = maxWord - firstWord + 1;
	const skipped = span > 0 ? span - fixated.size : 0;
	return {
		count: n,
		meanDur: Math.round(totalMs / n),
		regressionRate: n > 1 ? regressions / (n - 1) : 0,
		skipRate: span > 0 ? skipped / span : 0,
		totalMs,
	};
}

/**
 * Turns pointer movement over a paragraph into a scanpath.
 * `wordEls` is a ref holding the word <span>s; positions are relative to `containerRef`.
 */
export function useScanpath(containerRef, wordEls, words, { enabled = true } = {}) {
	const rects = useRef([]);
	const [fixations, setFixations] = useState([]);
	const [current, setCurrent] = useState(null);
	const [replaying, setReplaying] = useState(false);
	const [replayKind, setReplayKind] = useState("model");
	const cand = useRef(null);
	const replay = useRef(null);
	const raf = useRef(0);
	const idRef = useRef(0);

	const measure = useCallback(() => {
		const c = containerRef.current;
		if (!c) return;
		const cr = c.getBoundingClientRect();
		rects.current = (wordEls.current || []).map((el) => {
			if (!el) return null;
			const r = el.getBoundingClientRect();
			return { x: r.left - cr.left, y: r.top - cr.top, w: r.width, h: r.height };
		});
	}, [containerRef, wordEls]);

	useEffect(() => {
		measure();
		const c = containerRef.current;
		if (!c) return undefined;
		let size = `${c.offsetWidth}x${c.offsetHeight}`;
		const ro = new ResizeObserver(() => {
			measure();
			const next = `${c.offsetWidth}x${c.offsetHeight}`;
			if (next === size) return;
			size = next;
			// Positions are stale after a reflow; start from a clean slate.
			replay.current = null;
			cand.current = null;
			setReplaying(false);
			setFixations([]);
			setCurrent(null);
		});
		ro.observe(c);
		document.fonts?.ready.then(measure);
		return () => ro.disconnect();
	}, [containerRef, measure]);

	const wordAt = useCallback((x, y) => {
		let best = -1;
		let bestD = Infinity;
		rects.current.forEach((r, i) => {
			if (!r) return;
			const dx = Math.max(r.x - x, 0, x - (r.x + r.w));
			const dy = Math.max(r.y - y, 0, y - (r.y + r.h));
			const d = dx * dx + 4 * dy * dy;
			if (d < bestD) {
				bestD = d;
				best = i;
			}
		});
		return bestD <= 30 * 30 ? best : -1;
	}, []);

	const landing = useCallback((word) => {
		const r = rects.current[word];
		if (!r) return { x: 0, y: 0 };
		// Preferred viewing location: slightly left of the word's centre.
		return { x: r.x + r.w * 0.42, y: r.y + r.h * 0.55 };
	}, []);

	const commit = useCallback((fix) => {
		setFixations((prev) => {
			const last = prev[prev.length - 1];
			const regression = !!(last && fix.word >= 0 && last.word >= 0 && fix.word < last.word);
			const next = [...prev, { ...fix, regression, id: idRef.current++ }];
			return next.length > MAX_FIXATIONS ? next.slice(next.length - MAX_FIXATIONS) : next;
		});
	}, []);

	const endCandidate = useCallback(
		(now) => {
			const c = cand.current;
			if (c && now - c.start >= MIN_FIX) {
				commit({ x: c.x, y: c.y, dur: Math.round(now - c.start), word: wordAt(c.x, c.y) });
			}
			cand.current = null;
			setCurrent(null);
		},
		[commit, wordAt],
	);

	// Animation loop: grows the ongoing fixation and drives replays.
	useEffect(() => {
		if (!enabled) return undefined;
		const loop = (now) => {
			const rp = replay.current;
			if (rp) {
				const step = rp.steps[rp.idx];
				if (!step) {
					replay.current = null;
					setReplaying(false);
					setCurrent(null);
				} else {
					const elapsed = now - rp.stepStart;
					const pos = landing(step.word);
					if (elapsed < 0) {
						// Saccade in flight: nothing to draw yet.
					} else if (elapsed < step.dur) {
						setCurrent({ ...pos, dur: elapsed, word: step.word });
					} else {
						commit({ ...pos, dur: step.dur, word: step.word });
						setCurrent(null);
						rp.idx += 1;
						rp.stepStart = now + SACCADE_MS;
					}
				}
			} else if (cand.current) {
				const c = cand.current;
				const dur = now - c.start;
				if (dur >= MIN_FIX) setCurrent({ x: c.x, y: c.y, dur, word: wordAt(c.x, c.y) });
			}
			raf.current = requestAnimationFrame(loop);
		};
		raf.current = requestAnimationFrame(loop);
		return () => cancelAnimationFrame(raf.current);
	}, [enabled, commit, landing, wordAt]);

	const onPointerMove = useCallback(
		(e) => {
			if (replay.current || !containerRef.current) return;
			const cr = containerRef.current.getBoundingClientRect();
			const x = e.clientX - cr.left;
			const y = e.clientY - cr.top;
			const now = performance.now();
			const c = cand.current;
			if (!c) {
				cand.current = { x, y, start: now, sx: x, sy: y, n: 1 };
				return;
			}
			if (Math.hypot(x - c.x, y - c.y) > DISPERSION) {
				endCandidate(now);
				cand.current = { x, y, start: now, sx: x, sy: y, n: 1 };
			} else {
				// Keep the fixation centre at the running centroid of the samples.
				c.sx += x;
				c.sy += y;
				c.n += 1;
				c.x = c.sx / c.n;
				c.y = c.sy / c.n;
			}
		},
		[containerRef, endCandidate],
	);

	const onPointerLeave = useCallback(() => {
		if (!replay.current) endCandidate(performance.now());
	}, [endCandidate]);

	const clear = useCallback(() => {
		replay.current = null;
		cand.current = null;
		setReplaying(false);
		setFixations([]);
		setCurrent(null);
	}, []);

	const steps = useMemo(() => scriptedScanpath(words), [words]);
	const baselineSteps = useMemo(() => nextWordScanpath(words), [words]);

	const startReplay = useCallback(
		(kind = "model") => {
			measure();
			cand.current = null;
			setFixations([]);
			setCurrent(null);
			setReplaying(true);
			setReplayKind(kind);
			replay.current = { steps: kind === "baseline" ? baselineSteps : steps, idx: 0, stepStart: performance.now() + 250 };
		},
		[measure, steps, baselineSteps],
	);

	/** Draw the full scripted scanpath at once (reduced motion). */
	const showStatic = useCallback(() => {
		measure();
		let prevWord = -1;
		setFixations(
			steps.map((s, k) => {
				const f = { ...landing(s.word), dur: s.dur, word: s.word, regression: prevWord >= 0 && s.word < prevWord, id: k };
				prevWord = s.word;
				return f;
			}),
		);
		idRef.current = steps.length;
	}, [measure, steps, landing]);

	const measures = useMemo(() => computeMeasures(fixations, words.length), [fixations, words.length]);

	return { fixations, current, measures, replaying, replayKind, startReplay, showStatic, clear, onPointerMove, onPointerLeave };
}
