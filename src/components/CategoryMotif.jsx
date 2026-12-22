import React, { useLayoutEffect, useRef } from "react";
import { useReducedMotion } from "../hooks/useReducedMotion";
import { seededRandom } from "../lib";

const B = "#002FA7";
const R = "#D9480F";
const INK = "#14110B";

// With reduced motion the SMIL timeline is paused (CSS can't stop SMIL) on a frame that shows the whole idea:
// seconds into each motif's loop at which everything is drawn.
const STILL = { decode: 1.7, scanpath: 3.5, groups: 0, grid: 3.8, bars: 3.5, code: 3, network: 1.15, heatmap: 4, tokens: 1.7 };

/** Small animated SVG illustration for a research category. */
export default function CategoryMotif({ motif, className = "" }) {
	const svg = useRef(null);
	const reduced = useReducedMotion();
	const still = STILL[motif] ?? 1.5;

	useLayoutEffect(() => {
		const el = svg.current;
		if (!el?.pauseAnimations) return;
		if (reduced) {
			el.pauseAnimations();
			el.setCurrentTime(still);
		} else el.unpauseAnimations();
	}, [reduced, still]);

	const rand = seededRandom(motif);
	let body;

	switch (motif) {
		case "decode": {
			// scanpath → arrow → label bars
			body = (
				<>
					{[40, 70, 100].map((y) => (
						<rect key={y} x="20" y={y} width="110" height="8" rx="2" fill={INK} opacity="0.12" />
					))}
					<polyline points="30,44 62,44 92,44 50,74 80,74 118,74 40,104 100,104" fill="none" stroke={B} strokeWidth="2">
						<animate attributeName="stroke-dasharray" values="0 600;600 0" dur="3s" repeatCount="indefinite" />
					</polyline>
					<path d="M145 75 h25 m-8 -8 l8 8 l-8 8" stroke={INK} strokeWidth="2" fill="none" />
					{[0, 1, 2].map((i) => (
						<rect key={i} x="185" y={50 + i * 20} height="12" rx="2" fill={i === 1 ? B : INK} opacity={i === 1 ? 1 : 0.2}>
							<animate attributeName="width" values={`10;${[40, 70, 25][i]};10`} dur="3s" repeatCount="indefinite" />
						</rect>
					))}
				</>
			);
			break;
		}
		case "scanpath": {
			const pts = [
				[30, 50],
				[70, 52],
				[105, 49],
				[90, 51],
				[150, 50],
				[200, 52],
				[40, 95],
				[85, 97],
				[140, 94],
				[195, 96],
			];
			body = (
				<>
					{[50, 95].map((y) => (
						<rect key={y} x="20" y={y - 6} width="200" height="12" rx="2" fill={INK} opacity="0.1" />
					))}
					{pts.map(([x, y], i) => (
						<circle key={i} cx={x} cy={y} r="0" fill={i === 3 ? R : B} fillOpacity="0.3" stroke={i === 3 ? R : B} strokeWidth="1.5">
							<animate attributeName="r" values="0;0;9;9;0" keyTimes={`0;${i / 12};${(i + 1) / 12};0.92;1`} dur="4s" repeatCount="indefinite" />
						</circle>
					))}
				</>
			);
			break;
		}
		case "groups": {
			const colors = [B, R, INK];
			body = (
				<>
					{Array.from({ length: 24 }, (_, i) => {
						const g = i % 3;
						const cx = 40 + (i % 8) * 24;
						const cy = 45 + Math.floor(i / 8) * 32;
						return (
							<circle key={i} cx={cx} cy={cy} r="8" fill={colors[g]} opacity={g === 2 ? 0.25 : 0.8}>
								<animate attributeName="opacity" values={`${g === 2 ? 0.25 : 0.8};0.15;${g === 2 ? 0.25 : 0.8}`} dur={`${2 + g}s`} repeatCount="indefinite" />
							</circle>
						);
					})}
				</>
			);
			break;
		}
		case "grid": {
			// A corpus: a stack of recorded texts in many languages, a scanpath being recorded on the top page.
			const fix = [
				[42, 44, 4.5],
				[72, 45, 6.5],
				[100, 43, 4],
				[88, 44, 5, true],
				[130, 45, 6],
				[48, 64, 5],
				[86, 63, 7],
				[124, 64, 4.5],
				[52, 84, 6],
				[98, 83, 4.5],
				[132, 84, 6.5],
			];
			const langs = ["EN", "DE", "ZH", "RU", "ES"];
			const n = fix.length;
			body = (
				<>
					{[2, 1].map((k) => (
						<rect key={k} x={28 + k * 8} y={24 - k * 7} width="130" height="88" rx="6" fill="none" stroke="currentColor" strokeOpacity={0.15 + (2 - k) * 0.12} />
					))}
					<rect x="28" y="24" width="130" height="88" rx="6" fill="currentColor" fillOpacity="0.04" stroke="currentColor" strokeOpacity="0.5" />
					{[44, 64, 84].map((y, i) => (
						<rect key={y} x="38" y={y - 4} width={[106, 96, 104][i]} height="8" rx="2" fill="currentColor" opacity="0.12" />
					))}
					<polyline points={fix.map(([x, y]) => `${x},${y}`).join(" ")} fill="none" stroke={B} strokeWidth="1.2" strokeOpacity="0.6" pathLength="1" strokeDasharray="1 1">
						<animate attributeName="stroke-dashoffset" values="1;0;0" keyTimes="0;0.8;1" dur="4.5s" repeatCount="indefinite" />
					</polyline>
					{fix.map(([x, y, r, reg], i) => (
						<circle key={i} cx={x} cy={y} r="0" fill={reg ? R : B} fillOpacity="0.25" stroke={reg ? R : B} strokeWidth="1.2">
							<animate attributeName="r" values={`0;0;${r};${r};0`} keyTimes={`0;${((i / n) * 0.8).toFixed(3)};${(((i + 0.6) / n) * 0.8).toFixed(3)};0.95;1`} dur="4.5s" repeatCount="indefinite" />
						</circle>
					))}
					{langs.map((l, i) => (
						<g key={l}>
							<rect x={186} y={26 + i * 18} width="36" height="14" rx="7" fill={B} fillOpacity="0" stroke="currentColor" strokeOpacity="0.35">
								<animate attributeName="fill-opacity" values="0;0.3;0;0" keyTimes={`0;${(i + 0.5) / langs.length / 1.1};${(i + 1) / langs.length / 1.1};1`} dur="4.5s" repeatCount="indefinite" />
							</rect>
							<text x="204" y={36.5 + i * 18} textAnchor="middle" fontSize="8.5" fontWeight="700" letterSpacing="1" fontFamily="'Big Shoulders Display', sans-serif" fill="currentColor">
								{l}
							</text>
						</g>
					))}
					<text x="93" y="132" textAnchor="middle" fontSize="9" fontWeight="700" letterSpacing="1.5" fontFamily="'Big Shoulders Display', sans-serif" fill="currentColor" opacity="0.55">
						READERS × TEXTS × LANGUAGES
					</text>
				</>
			);
			break;
		}
		case "bars": {
			// A leaderboard: one model (blue) climbs from third to first, then the board resets.
			const rows = [
				{ name: 70, score: 92, from: 0, to: 1 },
				{ name: 52, score: 84, from: 1, to: 2 },
				{ name: 60, score: 96, from: 2, to: 0, hi: true },
				{ name: 44, score: 71, from: 3, to: 3 },
			];
			const y0 = 42;
			const gap = 24;
			body = (
				<>
					<text x="20" y="26" fontSize="8" fontWeight="700" letterSpacing="1.5" fontFamily="'Big Shoulders Display', sans-serif" fill="currentColor" opacity="0.55">
						#
					</text>
					<text x="38" y="26" fontSize="8" fontWeight="700" letterSpacing="1.5" fontFamily="'Big Shoulders Display', sans-serif" fill="currentColor" opacity="0.55">
						MODEL
					</text>
					<text x="122" y="26" fontSize="8" fontWeight="700" letterSpacing="1.5" fontFamily="'Big Shoulders Display', sans-serif" fill="currentColor" opacity="0.55">
						SCORE
					</text>
					<line x1="18" y1="31" x2="222" y2="31" stroke="currentColor" strokeOpacity="0.3" />
					{[0, 1, 2, 3].map((k) => (
						<text key={k} x="20" y={y0 + k * gap + 4} fontSize="11" fontWeight="800" fontFamily="'Big Shoulders Display', sans-serif" fill="currentColor" opacity={k === 0 ? 0.9 : 0.4}>
							{k + 1}
						</text>
					))}
					{rows.map((r, i) => {
						const dy = (r.to - r.from) * gap;
						return (
							<g key={i}>
								<animateTransform attributeName="transform" type="translate" values={`0 0;0 0;0 ${dy};0 ${dy};0 0`} keyTimes="0;0.35;0.5;0.9;1" dur="5s" repeatCount="indefinite" />
								<rect x="38" y={y0 + r.from * gap - 5} width={r.name} height="10" rx="2" fill={r.hi ? B : "currentColor"} opacity={r.hi ? 1 : 0.2} />
								{r.hi && (
									<text x="208" y={y0 + r.from * gap + 4} fontSize="9" fontWeight="800" fontFamily="'Big Shoulders Display', sans-serif" fill={B} opacity="0">
										▲2
										<animate attributeName="opacity" values="0;0;1;1;0" keyTimes="0;0.45;0.52;0.88;0.92" dur="5s" repeatCount="indefinite" />
									</text>
								)}
								<rect x="122" y={y0 + r.from * gap - 5} height="10" rx="2" fill={r.hi ? B : "currentColor"} opacity={r.hi ? 0.85 : 0.2}>
									<animate attributeName="width" values={r.hi ? `${r.score * 0.8 * 0.85};${r.score * 0.8 * 0.85};${r.score * 0.8};${r.score * 0.8};${r.score * 0.8 * 0.85}` : `${r.score * 0.8}`} keyTimes={r.hi ? "0;0.3;0.45;0.9;1" : undefined} dur="5s" repeatCount="indefinite" />
								</rect>
							</g>
						);
					})}
				</>
			);
			break;
		}
		case "code": {
			const lines = [70, 120, 95, 150, 60, 110];
			body = (
				<>
					{lines.map((w, i) => (
						<rect key={i} x={30 + (i % 3 === 1 ? 16 : 0)} y={30 + i * 17} height="9" rx="2" fill={i === 2 ? B : INK} opacity={i === 2 ? 1 : 0.2}>
							<animate attributeName="width" values={`0;${w};${w}`} keyTimes={`0;${0.1 + i * 0.1};1`} dur="4s" repeatCount="indefinite" />
						</rect>
					))}
					<text x="190" y="85" fontSize="38" fontFamily="monospace" fill={B}>
						{"{ }"}
					</text>
				</>
			);
			break;
		}
		case "network": {
			const layers = [3, 5, 5, 2];
			const nodes = layers.flatMap((n, l) => Array.from({ length: n }, (_, k) => ({ l, x: 40 + l * 55, y: 80 + (k - (n - 1) / 2) * 24 })));
			body = (
				<>
					{nodes.map((a, i) =>
						nodes
							.filter((b) => b.l === a.l + 1)
							.map((b, j) => <line key={`${i}-${j}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={INK} strokeOpacity="0.12" />),
					)}
					{nodes.map((n, i) => (
						<circle key={i} cx={n.x} cy={n.y} r="7" fill={B}>
							<animate attributeName="fill-opacity" values="0.2;1;0.2" begin={`${n.l * 0.35}s`} dur="1.6s" repeatCount="indefinite" />
						</circle>
					))}
				</>
			);
			break;
		}
		case "heatmap": {
			// After Krakowczyk et al., "Bridging the Gap" (ETRA 2023): attribute a model's decision over a gaze
			// velocity signal, group the attributions by gaze events, and read off each event type's influence.
			const N = 32;
			const X0 = 16;
			const STEP = 4.8;
			const sacc = [
				[6, 8],
				[15, 17],
				[24, 26],
			];
			const isSacc = (i) => sacc.some(([a, b]) => i >= a && i <= b);
			const vel = Array.from({ length: N }, (_, i) => (isSacc(i) ? 0.55 + 0.45 * Math.sin(((i - sacc.find(([a, b]) => i >= a && i <= b)[0] + 0.5) / 3) * Math.PI) : 0.05 + rand() * 0.08));
			const attr = vel.map((v, i) => Math.min(1, (isSacc(i) ? 0.55 : 0.1) + rand() * 0.35));
			const sig = vel.map((v, i) => `${X0 + i * STEP},${62 - v * 40}`).join(" ");
			const T = 5;
			const sweep = 0.5;
			const label = { fontSize: 7.5, fontWeight: 700, letterSpacing: 1.2, fontFamily: "'Big Shoulders Display', sans-serif", fill: "currentColor" };
			body = (
				<>
					<text x={X0} y="14" {...label} opacity="0.55">GAZE VELOCITY</text>
					<polyline points={sig} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" opacity="0.8" />
					<line y1="18" y2="102" stroke={B} strokeWidth="1.5">
						<animate attributeName="x1" values={`${X0};${X0 + N * STEP};${X0 + N * STEP}`} keyTimes={`0;${sweep};1`} dur={`${T}s`} repeatCount="indefinite" />
						<animate attributeName="x2" values={`${X0};${X0 + N * STEP};${X0 + N * STEP}`} keyTimes={`0;${sweep};1`} dur={`${T}s`} repeatCount="indefinite" />
						<animate attributeName="opacity" values="1;1;0;0" keyTimes={`0;${sweep};${sweep + 0.02};1`} dur={`${T}s`} repeatCount="indefinite" />
					</line>
					{attr.map((a, i) => {
						const t = ((i + 1) / N) * sweep;
						return (
							<rect key={i} x={X0 + i * STEP - STEP / 2} y="68" width={STEP - 0.6} height="12" fill={R} opacity="0">
								<animate attributeName="opacity" values={`0;0;${a};${a};0`} keyTimes={`0;${t.toFixed(3)};${(t + 0.03).toFixed(3)};0.93;1`} dur={`${T}s`} repeatCount="indefinite" />
							</rect>
						);
					})}
					<text x={X0} y="94" {...label} opacity="0.55">ATTRIBUTION</text>
					{Array.from({ length: N }, (_, i) => (
						<rect key={i} x={X0 + i * STEP - STEP / 2} y="100" width={STEP} height="8" fill="currentColor" opacity={isSacc(i) ? 0.8 : 0.18} />
					))}
					<text x={X0} y="120" {...label} opacity="0.55">EVENTS: FIXATION · <tspan opacity="1" fontWeight="800">SACCADE</tspan></text>
					<line x1="176" y1="108" x2="230" y2="108" stroke="currentColor" strokeOpacity="0.35" />
					{[
						{ x: 182, h: 22, c: R, o: 0.35, l: "FIX" },
						{ x: 206, h: 62, c: R, o: 0.9, l: "SAC" },
					].map((b) => (
						<g key={b.l}>
							<rect x={b.x} width="18" rx="2" fill={b.c} opacity={b.o}>
								<animate attributeName="height" values={`0;0;${b.h};${b.h};0`} keyTimes={`0;${sweep + 0.05};${sweep + 0.2};0.93;1`} dur={`${T}s`} repeatCount="indefinite" />
								<animate attributeName="y" values={`108;108;${108 - b.h};${108 - b.h};108`} keyTimes={`0;${sweep + 0.05};${sweep + 0.2};0.93;1`} dur={`${T}s`} repeatCount="indefinite" />
							</rect>
							<text x={b.x + 9} y="120" textAnchor="middle" {...label} opacity="0.7">{b.l}</text>
						</g>
					))}
					<text x="203" y="134" textAnchor="middle" {...label} opacity="0.55">INFLUENCE</text>
				</>
			);
			break;
		}
		case "tokens": {
			const toks = ["the", "reader", "skips", "this"];
			body = (
				<>
					{toks.map((t, i) => (
						<g key={t}>
							<rect x={22 + i * 52} y="95" width="46" height="24" rx="4" fill="none" stroke={INK} strokeOpacity="0.3" />
							<text x={45 + i * 52} y="112" textAnchor="middle" fontSize="12" fontFamily="serif" fill={INK}>
								{t}
							</text>
							<circle cx={45 + i * 52} cy="55" r={[5, 14, 9, 3][i]} fill={B} fillOpacity="0.25" stroke={B}>
								<animate attributeName="r" values={`2;${[5, 14, 9, 3][i]};2`} dur="2.5s" begin={`${i * 0.3}s`} repeatCount="indefinite" />
							</circle>
							<line x1={45 + i * 52} y1="70" x2={45 + i * 52} y2="93" stroke={B} strokeOpacity="0.4" strokeDasharray="2 3" />
						</g>
					))}
				</>
			);
			break;
		}
		default: {
			body = (
				<>
					{[0, 1, 2, 3, 4].map((i) => (
						<rect key={i} x="25" y={30 + i * 20} width={[190, 160, 175, 120, 150][i]} height="8" rx="2" fill={INK} opacity="0.15" />
					))}
					<rect x="25" y="48" height="12" rx="2" fill={B} opacity="0.35">
						<animate attributeName="width" values="0;80;80;0" dur="3s" repeatCount="indefinite" />
					</rect>
				</>
			);
		}
	}

	return (
		<svg ref={svg} viewBox="0 0 240 150" className={className} aria-hidden="true">
			{body}
		</svg>
	);
}
