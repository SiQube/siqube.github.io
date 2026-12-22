import React, { useEffect, useState } from "react";

// Positions of a standard 9-point eye-tracker calibration grid (percent of viewport).
const POINTS = [
	[50, 50],
	[10, 10],
	[50, 10],
	[90, 10],
	[10, 50],
	[90, 50],
	[10, 90],
	[50, 90],
	[90, 90],
];
const STEP_MS = 170;
const LEAVE_MS = 800;
// Keys that would scroll the page behind the overlay: skipping with them must not scroll it.
const SCROLL_KEYS = new Set([" ", "ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End"]);
const MODIFIERS = new Set(["Shift", "Control", "Alt", "Meta"]);

export default function Preloader({ onDone, error = 0.31 }) {
	const [idx, setIdx] = useState(0);
	const [leaving, setLeaving] = useState(false);
	const done = idx >= POINTS.length;
	const pct = Math.min(100, Math.round((idx / POINTS.length) * 100));

	useEffect(() => {
		if (done) {
			const t = setTimeout(() => setLeaving(true), 450);
			return () => clearTimeout(t);
		}
		const t = setTimeout(() => setIdx((i) => i + 1), STEP_MS);
		return () => clearTimeout(t);
	}, [idx, done]);

	// Slide away, then hand over to the page (once, however the calibration ended).
	useEffect(() => {
		if (!leaving) return undefined;
		const t = setTimeout(onDone, LEAVE_MS);
		return () => clearTimeout(t);
	}, [leaving, onDone]);

	const skip = () => setLeaving(true);

	// Any key skips it too, Escape included (a lone modifier or a held-down key doesn't count).
	useEffect(() => {
		const onKey = (e) => {
			if (e.repeat || MODIFIERS.has(e.key)) return;
			if (SCROLL_KEYS.has(e.key)) e.preventDefault();
			setLeaving(true);
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, []);

	return (
		<div
			role="presentation"
			onClick={skip}
			className="fixed inset-0 z-[100] bg-ink text-cosmic-latte-100 transition-transform duration-[800ms] ease-[cubic-bezier(0.76,0,0.24,1)]"
			style={{ transform: leaving ? "translateY(-100%)" : "none" }}
		>
			{POINTS.map(([x, y], i) => (
				<span
					key={`${x}-${y}`}
					className="absolute -translate-x-1/2 -translate-y-1/2"
					style={{ left: `${x}%`, top: `${y}%` }}
				>
					<span
						className={`block h-4 w-4 rounded-full border-2 transition-all duration-200 ${
							i === idx
								? "animate-calib-pulse border-cosmic-latte-100 bg-ikb-400"
								: i < idx
									? "scale-50 border-ikb-400 bg-ikb-400 opacity-60"
									: "border-cosmic-latte-100/30"
						}`}
					/>
				</span>
			))}

			{/* Centred between the centre dot and the bottom row, not over a dot: the number shrinks on short screens to fit. */}
			<div className="absolute inset-x-0 top-[70%] -translate-y-1/2 px-6 text-center">
				<p className="eyebrow !text-ikb-200">{done
					? `Validation · mean error ${error.toFixed(2)}° · ${error < 0.5 ? "excellent" : "good"}`
					: "Calibrating eye tracker"}</p>
				<p className="display mt-4 text-[length:min(22vw,max(2rem,calc(47vh_-_125px)))] tabular-nums md:text-[length:min(14vw,max(2rem,calc(47vh_-_125px)))]">
					{pct}%
				</p>
				<p className="mt-2 font-serif text-sm italic text-cosmic-latte-100/60">Follow the dot. Click or press any key to skip.</p>
			</div>
		</div>
	);
}
