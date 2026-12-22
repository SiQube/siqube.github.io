import { useEffect, useState } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

export function prefersReducedMotion() {
	return typeof window !== "undefined" && window.matchMedia(QUERY).matches;
}

export function useMediaQuery(query) {
	const [matches, setMatches] = useState(() => typeof window !== "undefined" && window.matchMedia(query).matches);
	useEffect(() => {
		const m = window.matchMedia(query);
		const onChange = () => setMatches(m.matches);
		onChange();
		m.addEventListener("change", onChange);
		return () => m.removeEventListener("change", onChange);
	}, [query]);
	return matches;
}

export function useReducedMotion() {
	return useMediaQuery(QUERY);
}

/** True for a mouse or trackpad (hover-capable, precise pointer). */
export function useFinePointer() {
	return useMediaQuery("(hover: hover) and (pointer: fine)");
}
