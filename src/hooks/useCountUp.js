import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "./useReducedMotion";

/** Animates a number towards `target` whenever it changes. */
export function useCountUp(target, duration = 700) {
	const [value, setValue] = useState(target);
	const from = useRef(target);

	useEffect(() => {
		if (prefersReducedMotion()) {
			setValue(target);
			from.current = target;
			return undefined;
		}
		const start = performance.now();
		const a = from.current;
		let id = 0;
		const tick = (t) => {
			const p = Math.min(1, (t - start) / duration);
			const eased = 1 - (1 - p) ** 3;
			const v = Math.round(a + (target - a) * eased);
			setValue(v);
			from.current = v;
			if (p < 1) id = requestAnimationFrame(tick);
		};
		id = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(id);
	}, [target, duration]);

	return value;
}
