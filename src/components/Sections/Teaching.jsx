import React, { useEffect, useRef, useState } from "react";
import { useMediaQuery, useReducedMotion } from "../../hooks/useReducedMotion";

const LENA = "https://www.cl.uzh.ch/en/research-groups/digital-linguistics/people/group-leader/jaeger.html";

/** "Developed with Lena A. Jäger", for the courses we built together. */
function CoDeveloped({ className = "" }) {
	return (
		<span className={`font-serif text-sm italic text-ink-muted ${className}`}>
			Developed with{" "}
			<a href={LENA} target="_blank" rel="noopener noreferrer" className="text-ikb-600 underline decoration-ikb-200 underline-offset-4 hover:decoration-ikb-600">
				Lena A. Jäger
			</a>
		</span>
	);
}

const COURSES = [
	{ name: "Advanced Machine Learning", where: "University of Zurich · every spring semester", coDeveloped: true },
	{ name: "Eye tracking: Experiment design and ML", where: "University of Zurich", coDeveloped: true },
	{ name: "Research Module Machine Learning", where: "University of Potsdam" },
	{ name: "IDA & ML I", where: "University of Potsdam" },
	{ name: "IDA & ML II", where: "University of Potsdam" },
];
const HISTORY = [
	{
		place: "University of Potsdam",
		period: "2020 – 2026",
		items: [
			["IDA & ML I", "Introduction to data analysis concepts and basic ML algorithms."],
			["IDA & ML II", "Advanced topics in Intelligent Data Analysis and Machine Learning."],
			["Research Module Machine Learning", "Supervised student research projects focusing on applied machine and deep learning."],
		],
	},
	{
		place: "University of Zurich",
		period: "2021 – present",
		items: [
			["Advanced Machine Learning (every spring semester since 2022)", "Preparing students to be research ready.", true],
			["Eye tracking: Experiment design and ML (2021 – 2022)", "Practical course from experiment design to modeling eye-tracking data.", true],
		],
	},
];

function CourseList({ courses }) {
	return (
		<ul className="grid gap-x-12 md:grid-cols-2">
			{courses.map((c) => (
					<li key={c.name} className="border-b border-ink/10 py-3">
						<span className="block font-serif text-2xl leading-tight md:text-3xl">{c.name}</span>
						<span className="font-display text-xs font-bold uppercase tracking-widest text-ink-muted">{c.where}</span>
						{c.coDeveloped && <CoDeveloped className="mt-0.5 block" />}
					</li>
				))}
		</ul>
	);
}

function Overview() {
	return (
		<>
			<h2 className="display text-[17vw] md:text-[9rem]">
				Teaching<span className="text-ikb-600">.</span>
			</h2>
			<div className="mt-10">
				<CourseList courses={COURSES} />
			</div>
		</>
	);
}

function History() {
	return (
		<>
			<p className="eyebrow">Teaching history</p>
			<div className="mt-8 grid gap-12 md:grid-cols-2">
				{HISTORY.map((h) => (
					<div key={h.place}>
						<h3 className="display text-5xl md:text-6xl">{h.place}</h3>
						<p className="mt-1 font-display text-sm font-bold uppercase tracking-widest text-ink-muted">{h.period}</p>
						<ul className="mt-6 space-y-4">
							{h.items.map(([name, desc, coDeveloped]) => (
								<li key={name} className="border-l-2 border-ikb-600 pl-4">
									<strong className="block font-serif text-lg">{name}</strong>
									<span className="font-serif text-base text-ink-soft">{desc}</span>
									{coDeveloped && <CoDeveloped className="block" />}
								</li>
							))}
						</ul>
					</div>
				))}
			</div>
		</>
	);
}

// The pinned crossfade shows one layer at a time in a screen-high box, so it needs a wide and tall enough screen
// (the layers are tallest at md widths, where the course names wrap). Elsewhere, and with reduced motion, the two
// layers are simply stacked. Heights in em, so a larger default font size raises the bar too.
const PINNABLE = "(min-width: 768px) and (min-height: 47.5em), (min-width: 1280px) and (min-height: 40em)";

export default function Teaching() {
	const containerRef = useRef(null);
	const [progress, setProgress] = useState(0);
	const reduced = useReducedMotion();
	const pinnable = useMediaQuery(PINNABLE);
	const animated = pinnable && !reduced;

	useEffect(() => {
		if (!animated) return undefined;
		const handleScroll = () => {
			if (!containerRef.current) return;
			const rect = containerRef.current.getBoundingClientRect();
			const total = rect.height - window.innerHeight;
			let p = total > 0 ? -rect.top / total : 0;
			p = Math.max(0, Math.min(1, (p - 0.2) * 2));
			setProgress(p);
		};
		window.addEventListener("scroll", handleScroll, { passive: true });
		handleScroll();
		return () => window.removeEventListener("scroll", handleScroll);
	}, [animated]);

	if (!animated) {
		return (
			<div className="mx-auto max-w-[1600px] space-y-24 px-5 py-24 md:px-10">
				<div>
					<Overview />
				</div>
				<div>
					<History />
				</div>
			</div>
		);
	}

	// Only the layer on show can take focus (and is in the accessibility tree); the faded-out one is inert.
	const historyShown = progress >= 0.5;

	return (
		<div ref={containerRef} className="relative min-h-[250vh] w-full">
			<div className="sticky top-0 flex h-screen w-full items-center overflow-hidden">
				<div className="mx-auto grid w-full max-w-[1600px] grid-cols-1 grid-rows-1 items-center px-5 md:px-10">
					<div
						className="col-start-1 row-start-1 w-full"
						inert={historyShown ? "" : undefined}
						style={{
							opacity: 1 - progress ** 1.5,
							transform: `translateY(${-progress * 100}px) scale(${1 - progress * 0.1})`,
							filter: `blur(${progress * 10}px)`,
							pointerEvents: progress > 0.4 ? "none" : "auto",
						}}
					>
						<Overview />
						<p className="mt-10 font-display text-sm font-bold uppercase tracking-[0.25em] text-ink-muted">Scroll for history ↓</p>
					</div>
					<div
						className="col-start-1 row-start-1 w-full"
						inert={historyShown ? undefined : ""}
						style={{
							opacity: progress ** 3,
							transform: `translateY(${(1 - progress) * 100}px)`,
							filter: `blur(${(1 - progress) * 10}px)`,
							pointerEvents: progress < 0.6 ? "none" : "auto",
						}}
					>
						<History />
					</div>
				</div>
			</div>
		</div>
	);
}
