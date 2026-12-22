import React, { useEffect, useRef } from "react";

/** An eye whose pupil follows the pointer. */
export default function Eye({ className = "" }) {
	const ref = useRef(null);
	const pupil = useRef(null);

	useEffect(() => {
		const move = (e) => {
			const el = ref.current;
			if (!el || !pupil.current) return;
			const r = el.getBoundingClientRect();
			const dx = e.clientX - (r.left + r.width / 2);
			const dy = e.clientY - (r.top + r.height / 2);
			const d = Math.hypot(dx, dy) || 1;
			const k = Math.min(5, d / 25) / d;
			pupil.current.setAttribute("transform", `translate(${dx * k} ${dy * k})`);
		};
		window.addEventListener("pointermove", move);
		return () => window.removeEventListener("pointermove", move);
	}, []);

	return (
		<svg ref={ref} viewBox="0 0 28 28" className={className} aria-hidden="true">
			<circle cx="14" cy="14" r="12.5" fill="#FFF8E7" stroke="currentColor" strokeWidth="2" />
			<g ref={pupil}>
				<circle cx="14" cy="14" r="6" fill="#002FA7" />
				<circle cx="14" cy="14" r="2.8" fill="#14110B" />
				<circle cx="15.6" cy="12.4" r="1" fill="#fff" />
			</g>
		</svg>
	);
}
