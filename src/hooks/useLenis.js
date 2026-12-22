import Lenis from "lenis";
import { useEffect } from "react";

let instance = null;

export function getLenis() {
	return instance;
}

/** Smooth scrolling for the whole page. Disabled when `enabled` is false (reduced motion). */
export function useLenis(enabled) {
	useEffect(() => {
		if (!enabled) return undefined;
		const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
		instance = lenis;
		let id = 0;
		const raf = (t) => {
			lenis.raf(t);
			id = requestAnimationFrame(raf);
		};
		id = requestAnimationFrame(raf);
		return () => {
			cancelAnimationFrame(id);
			lenis.destroy();
			instance = null;
		};
	}, [enabled]);
}

export function scrollToElement(el, offset = 0) {
	if (!el) return;
	if (instance) {
		// A native jump (a #fragment link, find-in-page) can leave Lenis's idea of the position stale until a
		// scroll event reaches it; resync first, or it aims from the old position and lands in the wrong place.
		if (!instance.isScrolling && Math.abs(instance.animatedScroll - window.scrollY) > 1) {
			instance.scrollTo(window.scrollY, { immediate: true });
		}
		instance.scrollTo(el, { duration: 1.4, offset });
	} else window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + offset, behavior: "smooth" });
}

export function scrollToId(id, offset = 0) {
	scrollToElement(document.getElementById(id), offset);
}

export function stopScroll(stop) {
	if (!instance) {
		document.documentElement.style.overflow = stop ? "hidden" : "";
		return;
	}
	if (stop) instance.stop();
	else instance.start();
}
