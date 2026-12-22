import React, { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "../hooks/useReducedMotion";

/**
 * Endless ticker. Moves at `speed` px/s and speeds up with scroll velocity;
 * scrolling up reverses it. It stops while hovered or while keyboard focus is inside it (its pause button,
 * which shows on focus, stops it for good), and stands still with reduced motion.
 */
export default function Marquee({ items, reverse = false, speed = 60, className = "" }) {
	const track = useRef(null);
	const reduced = useReducedMotion();
	const [hovered, setHovered] = useState(false);
	const [focused, setFocused] = useState(false);
	const [stopped, setStopped] = useState(false);
	const paused = useRef(false);
	paused.current = hovered || focused || stopped;

	useEffect(() => {
		const el = track.current;
		if (!el) return undefined;
		if (reduced) {
			el.style.transform = "";
			return undefined;
		}
		let x = 0;
		let last = 0;
		let lastScroll = 0;
		let boost = 0;
		let dir = reverse ? -1 : 1;
		let id = 0;
		const loop = (now) => {
			const dt = Math.min(0.05, (now - last) / 1000);
			last = now;
			const dy = window.scrollY - lastScroll;
			lastScroll = window.scrollY;
			if (paused.current) boost = 0;
			else {
				if (dy !== 0) dir = (dy > 0 ? 1 : -1) * (reverse ? -1 : 1);
				boost += (Math.min(Math.abs(dy) * 25, 900) - boost) * 0.1;
				const half = el.scrollWidth / 2;
				x -= dir * (speed + boost) * dt;
				if (half > 0) {
					if (x <= -half) x += half;
					if (x > 0) x -= half;
				}
				el.style.transform = `translate3d(${x}px,0,0)`;
			}
			id = requestAnimationFrame(loop);
		};
		// Only run while on screen.
		const io = new IntersectionObserver(([entry]) => {
			cancelAnimationFrame(id);
			id = 0;
			if (!entry.isIntersecting) return;
			last = performance.now();
			lastScroll = window.scrollY;
			id = requestAnimationFrame(loop);
		});
		io.observe(el.parentElement);
		return () => {
			io.disconnect();
			cancelAnimationFrame(id);
		};
	}, [reverse, speed, reduced]);

	const row = (
		<span className="flex shrink-0 items-center">
			{items.map((t) => (
				<span key={t} className="flex items-center">
					<span className="px-6">{t}</span>
					<span className="inline-block h-[0.35em] w-[0.35em] rounded-full bg-current opacity-80" aria-hidden="true" />
				</span>
			))}
		</span>
	);

	return (
		<div
			className={`relative overflow-hidden whitespace-nowrap ${className}`}
			onPointerEnter={() => setHovered(true)}
			onPointerLeave={() => setHovered(false)}
			onFocus={() => setFocused(true)}
			onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setFocused(false)}
		>
			{/* One static copy for assistive tech; the moving, doubled text is hidden from it. */}
			<p className="sr-only">{items.join(", ")}</p>
			<div ref={track} className="flex w-max will-change-transform" aria-hidden="true">
				{row}
				{row}
			</div>
			{!reduced && (
				<button
					type="button"
					aria-pressed={stopped}
					onClick={() => setStopped((s) => !s)}
					className="pointer-events-none absolute right-3 top-1/2 flex -translate-y-1/2 items-center gap-2 rounded-full bg-cosmic-latte-100 px-3 py-1 font-display text-xs font-bold uppercase tracking-widest text-ink opacity-0 focus-visible:pointer-events-auto focus-visible:opacity-100 aria-pressed:bg-ikb-600 aria-pressed:text-cosmic-latte-100 md:right-5"
				>
					<svg viewBox="0 0 10 10" className="h-2.5 w-2.5" fill="currentColor" aria-hidden="true">
						<rect x="1" y="0" width="3" height="10" rx="0.5" />
						<rect x="6" y="0" width="3" height="10" rx="0.5" />
					</svg>
					Pause scrolling text
				</button>
			)}
		</div>
	);
}
