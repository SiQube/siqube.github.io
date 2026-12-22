import React, { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "../hooks/useReducedMotion";

/**
 * A "gaze dot" cursor: trails the pointer with smoothing, grows into a labelled ring over
 * interactive elements. Elements can set a label with data-cursor="open" etc.
 */
export default function Cursor() {
	const dot = useRef(null);
	const ring = useRef(null);
	const [label, setLabel] = useState("");
	const [hovering, setHovering] = useState(false);
	const [visible, setVisible] = useState(false);
	const [blink, setBlink] = useState(false);
	const reduced = useReducedMotion();

	// Like a real eye, the gaze dot blinks now and then (about 150 ms, every 4-6 s).
	useEffect(() => {
		if (reduced) return undefined;
		let t = 0;
		const schedule = () => {
			t = setTimeout(() => {
				setBlink(true);
				t = setTimeout(() => {
					setBlink(false);
					schedule();
				}, 150);
			}, 4000 + Math.random() * 2000);
		};
		schedule();
		return () => clearTimeout(t);
	}, [reduced]);
	const lid = { transform: blink && !label ? "scaleY(0.08)" : "none", transition: "transform 70ms ease-in-out" };

	useEffect(() => {
		document.body.classList.add("has-custom-cursor");
		const target = { x: -100, y: -100 };
		const pos = { x: -100, y: -100 };
		let id = 0;

		const move = (e) => {
			target.x = e.clientX;
			target.y = e.clientY;
			setVisible(true);
			if (dot.current) dot.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
		};
		const over = (e) => {
			const el = e.target.closest?.("a, button, [data-cursor], label, select, summary");
			setHovering(!!el);
			setLabel(el?.getAttribute?.("data-cursor") || "");
		};
		const leave = () => setVisible(false);
		const loop = () => {
			pos.x += (target.x - pos.x) * 0.18;
			pos.y += (target.y - pos.y) * 0.18;
			if (ring.current) ring.current.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
			id = requestAnimationFrame(loop);
		};
		id = requestAnimationFrame(loop);
		window.addEventListener("pointermove", move);
		document.addEventListener("pointerover", over);
		document.documentElement.addEventListener("pointerleave", leave);
		return () => {
			cancelAnimationFrame(id);
			document.body.classList.remove("has-custom-cursor");
			window.removeEventListener("pointermove", move);
			document.removeEventListener("pointerover", over);
			document.documentElement.removeEventListener("pointerleave", leave);
		};
	}, []);

	const size = label ? 84 : hovering ? 48 : 30;

	return (
		<div aria-hidden="true" className={`transition-opacity duration-300 ${visible ? "opacity-100" : "opacity-0"}`}>
			<div ref={ring} className="pointer-events-none fixed left-0 top-0 z-[90]">
				<div style={lid}>
				<div
					className={`flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border transition-all duration-300 ease-out ${
						label ? "border-ikb-600 bg-ikb-600 text-cosmic-latte-100" : "border-ikb-600/60"
					}`}
					style={{ width: size, height: size }}
				>
					{label && <span className="font-display text-xs font-bold uppercase tracking-widest">{label}</span>}
				</div>
				</div>
			</div>
			<div ref={dot} className="pointer-events-none fixed left-0 top-0 z-[91]">
				<div style={lid}>
					<div className={`-translate-x-1/2 -translate-y-1/2 rounded-full bg-ikb-600 transition-all duration-200 ${label ? "h-0 w-0" : "h-2 w-2"}`} />
				</div>
			</div>
		</div>
	);
}
