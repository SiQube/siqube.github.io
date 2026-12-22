import React, { useEffect, useState } from "react";
import { useReducedMotion } from "../../hooks/useReducedMotion";
import { seededRandom } from "../../lib";

const W = 260;
const H = 80;
const KEEP = 8;

function point(rand) {
	return { x: 14 + rand() * (W - 28), y: 14 + rand() * (H - 28), r: 4 + rand() * 9 };
}

/** A scanpath wandering around an empty page, looking for something to read. */
export default function LostScanpath() {
	const reduced = useReducedMotion();
	const [pts, setPts] = useState(() => {
		const rand = seededRandom("lost");
		return Array.from({ length: KEEP }, () => point(rand));
	});

	useEffect(() => {
		if (reduced) return undefined;
		const t = setInterval(() => setPts((p) => [...p.slice(1 - KEEP), point(Math.random)]), 380);
		return () => clearInterval(t);
	}, [reduced]);

	return (
		<svg viewBox={`0 0 ${W} ${H}`} className="mx-auto mb-6 w-64" aria-hidden="true">
			{pts.slice(1).map((p, i) => (
				<line key={`l${i}`} x1={pts[i].x} y1={pts[i].y} x2={p.x} y2={p.y} stroke="#002FA7" strokeWidth="1.2" opacity={(i + 1) / KEEP} />
			))}
			{pts.map((p, i) => (
				<circle key={`c${i}`} cx={p.x} cy={p.y} r={p.r} fill="#002FA7" fillOpacity="0.15" stroke="#002FA7" strokeWidth="1.2" opacity={(i + 1) / KEEP} />
			))}
		</svg>
	);
}
