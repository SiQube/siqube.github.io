import React, { useCallback, useEffect, useState } from "react";
import Cursor from "./components/Cursor";
import Hero from "./components/Hero";
import Marquee from "./components/Marquee";
import Nav from "./components/Nav";
import Preloader from "./components/Preloader";
import SupervisionPill from "./components/SupervisionPill";
import MovingWindow from "./components/eggs/MovingWindow";
import Toaster from "./components/eggs/Toast";
import About from "./components/Sections/About";
import Footer from "./components/Sections/Footer";
import MediaGallery from "./components/Sections/MediaGallery";
import PaperMap from "./components/Sections/PaperMap";
import Publications from "./components/Sections/Publications";
import Research from "./components/Sections/Research";
import Teaching from "./components/Sections/Teaching";
import WorkWithMe from "./components/Sections/WorkWithMe";
import { scrollToId, useLenis } from "./hooks/useLenis";
import { prefersReducedMotion, useFinePointer, useReducedMotion } from "./hooks/useReducedMotion";

const sections = [
	{ id: "home", label: "Home" },
	{ id: "about", label: "About" },
	{ id: "thesis", label: "Supervision" },
	{ id: "teaching", label: "Teaching" },
	{ id: "research", label: "Research" },
	{ id: "publications", label: "Publications" },
	{ id: "paper-map", label: "Paper map" },
	{ id: "media", label: "Media" },
];

// Short deep links, e.g. david.reich.ai/#supervision. Plain section ids work too.
const HASH_ALIASES = { supervision: "thesis", theses: "thesis", students: "thesis", projects: "thesis", papers: "publications", map: "paper-map" };

// Once per device: returning visitors skip the calibration (typing "calibrate" runs it again).
const PRELOADER_KEY = "drr-calibrated";

function shouldShowPreloader() {
	try {
		return !prefersReducedMotion() && !localStorage.getItem(PRELOADER_KEY);
	} catch {
		return false;
	}
}

export default function App() {
	const [active, setActive] = useState("home");
	const [loading, setLoading] = useState(shouldShowPreloader);
	const [selectedCategories, setSelectedCategories] = useState([]);
	const [calibration, setCalibration] = useState({ run: 0, error: 0.31 });
	const [movingWindow, setMovingWindow] = useState(false);
	const reduced = useReducedMotion();
	const fine = useFinePointer();

	useLenis(!reduced);

	const finishLoading = useCallback(() => {
		try {
			localStorage.setItem(PRELOADER_KEY, "1");
		} catch {
			/* storage unavailable: show the preloader again next time */
		}
		setLoading(false);
	}, []);

	// Easter egg: typing "calibrate" anywhere (outside form fields) runs the calibration again.
	useEffect(() => {
		const WORD = "calibrate";
		let typed = "";
		const onKey = (e) => {
			const t = e.target;
			if (e.metaKey || e.ctrlKey || e.altKey || t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
			if (e.key.length !== 1) return;
			typed = (typed + e.key.toLowerCase()).slice(-WORD.length);
			if (typed === WORD) {
				typed = "";
				setCalibration((c) => ({ run: c.run + 1, error: 0.2 + Math.random() * 0.4 }));
				setLoading(true);
			}
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, []);

	const exitMovingWindow = useCallback(() => setMovingWindow(false), []);

	// Reveal on scroll
	useEffect(() => {
		const io = new IntersectionObserver(
			(entries) => {
				for (const e of entries) {
					if (e.isIntersecting) {
						e.target.classList.add("revealed");
						io.unobserve(e.target);
					}
				}
			},
			{ threshold: 0.1 },
		);
		for (const r of document.querySelectorAll(".reveal-on-scroll")) io.observe(r);
		return () => io.disconnect();
	}, []);

	// Active section
	useEffect(() => {
		const obs = new IntersectionObserver(
			(entries) => {
				for (const ent of entries) if (ent.isIntersecting) setActive(ent.target.id);
			},
			{ rootMargin: "-50% 0px -50% 0px", threshold: 0 },
		);
		for (const s of sections) {
			const el = document.getElementById(s.id);
			if (el) obs.observe(el);
		}
		return () => obs.disconnect();
	}, []);

	// Deep links: #supervision (or any alias above), a section id, or #pub-<paper id> to open one paper.
	useEffect(() => {
		if (loading) return undefined;
		const go = () => {
			const hash = decodeURIComponent(window.location.hash.slice(1)).toLowerCase();
			if (!hash) return;
			if (hash.startsWith("pub-")) {
				window.dispatchEvent(new CustomEvent("drr-open-paper", { detail: hash.slice(4) }));
				return;
			}
			const id = HASH_ALIASES[hash] ?? hash;
			if (document.getElementById(id)) scrollToId(id);
		};
		// Let the layout settle first: sections can still change height just after load (the research rail sizes
		// itself after mounting), which would leave a smooth scroll short of a section further down.
		let t = 0;
		if (window.location.hash) {
			const start = performance.now();
			let height = -1;
			let quietSince = start;
			const whenSettled = () => {
				const now = performance.now();
				const h = document.documentElement.scrollHeight;
				if (h !== height) {
					height = h;
					quietSince = now;
				}
				if (now - quietSince >= 250 || now - start >= 2500) go();
				else t = setTimeout(whenSettled, 50);
			};
			t = setTimeout(whenSettled, 150);
		}
		window.addEventListener("hashchange", go);
		return () => {
			clearTimeout(t);
			window.removeEventListener("hashchange", go);
		};
	}, [loading]);

	const navigate = useCallback((id) => scrollToId(id), []);

	const selectCategory = useCallback((id) => {
		setSelectedCategories(id ? [id] : []);
		scrollToId("publications");
	}, []);

	return (
		<div className="font-serif text-ink antialiased">
			{loading && <Preloader key={calibration.run} error={calibration.error} onDone={finishLoading} />}
			{movingWindow && <MovingWindow onExit={exitMovingWindow} />}
			<Toaster />
			{fine && <Cursor />}
			<div className="grain" aria-hidden="true" />
			<Nav sections={sections} active={active} onNavigate={navigate} />
			<SupervisionPill visible={!loading && !movingWindow && active !== "home" && active !== "thesis"} onClick={() => navigate("thesis")} />

			<main>
				<Hero onNavigate={navigate} ready={!loading} />

				<Marquee
					items={["Eye tracking", "Reading", "Scanpaths", "Language models", "Fairness", "Corpora", "Machine learning"]}
					className="border-y border-ink bg-ink py-4 font-display text-4xl font-extrabold uppercase text-cosmic-latte-100 md:text-6xl"
				/>

				<section id="about" className="reveal-on-scroll">
					<About />
				</section>

				<section id="thesis" className="border-t border-ink/15">
					<WorkWithMe />
				</section>

				<section id="teaching" className="border-t border-ink/15">
					<Teaching />
				</section>

				<section id="research" className="border-t border-ink/15">
					<Research onSelectCategory={selectCategory} />
				</section>

				<section id="publications">
					<Publications selected={selectedCategories} setSelected={setSelectedCategories} />
				</section>

				<section id="paper-map" className="border-t border-ink/15">
					<PaperMap />
				</section>

				<section id="media" className="reveal-on-scroll border-t border-ink/15">
					<MediaGallery />
				</section>
			</main>

			<Footer
				onNavigate={navigate}
				movingWindow={movingWindow}
				onToggleMovingWindow={fine ? () => setMovingWindow((v) => !v) : undefined}
			/>
		</div>
	);
}
