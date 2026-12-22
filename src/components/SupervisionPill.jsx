import React, { useEffect, useState } from "react";
import { useMediaQuery } from "../hooks/useReducedMotion";

/**
 * A small floating shortcut to the supervision section, so students find it from anywhere on the page.
 * Hidden on the hero (which has its own button), while the supervision section is on screen, and over the footer.
 * On phones it is smaller and steps aside while you scroll down (reading), coming back when you scroll up.
 */
export default function SupervisionPill({ visible: wanted, onClick }) {
	const [footerInView, setFooterInView] = useState(false);
	const [scrollingDown, setScrollingDown] = useState(false);
	const phone = useMediaQuery("(max-width: 767px)");

	useEffect(() => {
		const footer = document.querySelector("footer");
		if (!footer) return undefined;
		const io = new IntersectionObserver(([entry]) => setFooterInView(entry.isIntersecting));
		io.observe(footer);
		return () => io.disconnect();
	}, []);

	useEffect(() => {
		if (!phone) {
			setScrollingDown(false);
			return undefined;
		}
		let last = window.scrollY;
		const onScroll = () => {
			const y = window.scrollY;
			if (Math.abs(y - last) < 12) return;
			setScrollingDown(y > last);
			last = y;
		};
		window.addEventListener("scroll", onScroll, { passive: true });
		return () => window.removeEventListener("scroll", onScroll);
	}, [phone]);

	const visible = wanted && !footerInView && !scrollingDown;
	return (
		<button
			type="button"
			onClick={onClick}
			tabIndex={visible ? 0 : -1}
			aria-hidden={!visible}
			data-cursor="go"
			className={`fixed bottom-4 right-4 z-30 flex items-center gap-2 rounded-full bg-ikb-600 py-2 pl-3 pr-4 font-display text-xs font-bold uppercase tracking-widest text-cosmic-latte-100 shadow-[0_12px_30px_-10px_rgba(0,47,167,0.6)] transition-all duration-500 hover:bg-ink md:bottom-5 md:right-5 md:py-2.5 md:pl-4 md:pr-5 md:text-sm ${
				visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0"
			}`}
		>
			<span className="relative flex h-2 w-2" aria-hidden="true">
				<span className="absolute inline-flex h-full w-full rounded-full bg-cosmic-latte-100 opacity-60 motion-safe:animate-ping" />
				<span className="relative inline-flex h-2 w-2 rounded-full bg-cosmic-latte-100" />
			</span>
			Thesis or project?
		</button>
	);
}
