import React, { useEffect, useRef } from "react";

/**
 * Gaze-contingent moving-window paradigm: the page goes dark except for a small horizontal
 * window around the pointer, like the window around the fixation in a reading experiment.
 */
export default function MovingWindow({ onExit }) {
	const mask = useRef(null);

	useEffect(() => {
		let x = window.innerWidth / 2;
		let y = window.innerHeight / 2;
		let id = 0;
		const paint = () => {
			id = 0;
			if (mask.current)
				mask.current.style.background = `radial-gradient(ellipse 170px 44px at ${x}px ${y}px, rgba(13,11,7,0) 0%, rgba(13,11,7,0) 55%, rgba(13,11,7,0.985) 100%)`;
		};
		const move = (e) => {
			x = e.clientX;
			y = e.clientY;
			if (!id) id = requestAnimationFrame(paint);
		};
		const key = (e) => e.key === "Escape" && onExit();
		paint();
		window.addEventListener("pointermove", move);
		window.addEventListener("keydown", key);
		return () => {
			window.removeEventListener("pointermove", move);
			window.removeEventListener("keydown", key);
			cancelAnimationFrame(id);
		};
	}, [onExit]);

	return (
		<>
			<div ref={mask} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[80]" />
			<button
				type="button"
				onClick={onExit}
				className="fixed bottom-5 left-1/2 z-[81] -translate-x-1/2 rounded-full border border-cosmic-latte-100/30 px-5 py-2 font-display text-xs font-bold uppercase tracking-[0.2em] text-cosmic-latte-100/80 hover:text-cosmic-latte-100 focus-visible:outline-cosmic-latte-100"
			>
				Moving window · Esc to exit
			</button>
		</>
	);
}
