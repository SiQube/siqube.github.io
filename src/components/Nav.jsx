import React, { useEffect, useRef, useState } from "react";
import { stopScroll } from "../hooks/useLenis";
import Eye from "./eggs/Eye";

const FOCUSABLE = "a[href], button:not([disabled]), input, select, textarea, [tabindex]";

/** Moves keyboard focus to a section without scrolling (the smooth scroll does that), so Tab continues from there. */
function focusSection(id) {
	const el = document.getElementById(id);
	if (!el) return;
	if (!el.hasAttribute("tabindex")) {
		el.setAttribute("tabindex", "-1");
		el.addEventListener("blur", () => el.removeAttribute("tabindex"), { once: true });
	}
	el.focus({ preventScroll: true });
}

export default function Nav({ sections, active, onNavigate }) {
	const [open, setOpen] = useState(false);
	const [scrolled, setScrolled] = useState(false);
	const [eye, setEye] = useState(false);
	const clickTimer = useRef(0);
	const headerRef = useRef(null);
	const menuRef = useRef(null);
	const toggleRef = useRef(null);
	const picked = useRef(null); // section chosen in the menu: focus moves there instead of back to the Menu button

	useEffect(() => {
		const onScroll = () => setScrolled(window.scrollY > 40);
		onScroll();
		window.addEventListener("scroll", onScroll, { passive: true });
		return () => window.removeEventListener("scroll", onScroll);
	}, []);

	useEffect(() => {
		stopScroll(open);
		const menu = menuRef.current;
		// Closed, the menu is out of the tab order (it is a scroll container, which Chrome would otherwise make a Tab stop).
		menu.inert = !open;
		if (!open) return undefined;
		const header = headerRef.current;
		// The menu covers the page: everything behind it is inert, so Tab and screen readers stay in the header and the menu.
		const behind = [...header.parentElement.children].filter((el) => el !== header && el !== menu && !el.inert);
		for (const el of behind) el.inert = true;
		menu.querySelector("button")?.focus({ preventScroll: true });

		const onKey = (e) => {
			if (e.key === "Escape") {
				setOpen(false);
				return;
			}
			if (e.key !== "Tab") return;
			// Tab wraps around from the last menu link to the logo, Shift+Tab the other way.
			const items = [...header.querySelectorAll(FOCUSABLE), ...menu.querySelectorAll(FOCUSABLE)].filter((el) => el.tabIndex >= 0);
			const edge = e.shiftKey ? items[0] : items[items.length - 1];
			if (document.activeElement === edge) {
				e.preventDefault();
				(e.shiftKey ? items[items.length - 1] : items[0]).focus();
			}
		};
		window.addEventListener("keydown", onKey);
		return () => {
			window.removeEventListener("keydown", onKey);
			for (const el of behind) el.inert = false;
			if (picked.current) focusSection(picked.current);
			else toggleRef.current?.focus({ preventScroll: true });
			picked.current = null;
		};
	}, [open]);

	const go = (id) => {
		setOpen(false);
		stopScroll(false);
		// Let the overlay start closing before scrolling.
		setTimeout(() => onNavigate(id), 120);
	};

	const current = sections.find((s) => s.id === active);

	return (
		<>
			<header
				ref={headerRef}
				className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
					scrolled && !open ? "bg-cosmic-latte-100/85 backdrop-blur-md" : ""
				} ${open ? "on-dark" : ""}`}
			>
				<div className="mx-auto flex max-w-[1600px] items-center justify-between px-5 py-4 md:px-10">
					<button
						type="button"
						aria-label="Back to top"
						onClick={(e) => {
							// A double-click swaps the logo for an eye; wait to tell single and double apart.
							clearTimeout(clickTimer.current);
							if (e.detail >= 2) {
								setEye((v) => !v);
								return;
							}
							clickTimer.current = setTimeout(() => go("home"), 250);
						}}
						className={`display flex h-8 select-none items-center text-2xl transition-colors ${open ? "text-cosmic-latte-100" : "text-ink"}`}
					>
						{eye ? (
							<Eye className="h-8 w-8" />
						) : (
							<>
								D<span className={open ? "text-ikb-200" : "text-ikb-600"}>·</span>R<span className={open ? "text-ikb-200" : "text-ikb-600"}>·</span>R
							</>
						)}
					</button>

					<p
						className={`hidden font-display text-xs font-bold uppercase tracking-[0.3em] transition-opacity md:block ${
							open ? "opacity-0" : "opacity-60"
						}`}
					>
						{current?.label}
					</p>

					<button
						ref={toggleRef}
						type="button"
						onClick={() => setOpen((o) => !o)}
						aria-expanded={open}
						aria-controls="site-menu"
						className={`group flex items-center gap-3 rounded-full px-4 py-2 font-display text-sm font-bold uppercase tracking-widest transition-colors ${
							open ? "bg-cosmic-latte-100 text-ikb-600" : "bg-ink text-cosmic-latte-100 hover:bg-ikb-600"
						}`}
					>
						{open ? "Close" : "Menu"}
						<span className="relative block h-2.5 w-5" aria-hidden="true">
							<span
								className={`absolute left-0 h-0.5 w-full bg-current transition-transform duration-300 ${
									open ? "top-1 rotate-45" : "top-0"
								}`}
							/>
							<span
								className={`absolute left-0 h-0.5 w-full bg-current transition-transform duration-300 ${
									open ? "top-1 -rotate-45" : "top-2"
								}`}
							/>
						</span>
					</button>
				</div>
			</header>

			<div
				ref={menuRef}
				id="site-menu"
				data-lenis-prevent
				className={`fixed inset-0 z-40 overflow-y-auto bg-ikb-600 text-cosmic-latte-100 transition-[clip-path] duration-700 ease-[cubic-bezier(0.76,0,0.24,1)] ${
					open ? "pointer-events-auto" : "pointer-events-none"
				}`}
				style={{ clipPath: open ? "circle(150% at 100% 0%)" : "circle(0% at 100% 0%)" }}
				aria-hidden={!open}
			>
				<div className="mx-auto flex min-h-full max-w-[1600px] flex-col justify-between gap-10 px-5 pb-10 pt-28 md:flex-row md:items-end md:px-10">
					<nav>
						{/* flex-col: the items' negative margins (which make room for the focus ring) must not collapse */}
						<ul className="flex flex-col">
							{sections.map((s, i) => (
								<li
									key={s.id}
									className="-m-1.5 overflow-hidden p-1.5"
									style={{
										transition: "transform 0.7s cubic-bezier(0.22,1,0.36,1), opacity 0.7s",
										transitionDelay: open ? `${120 + i * 45}ms` : "0ms",
										transform: open ? "none" : "translateY(40%)",
										opacity: open ? 1 : 0,
									}}
								>
									<button
										type="button"
										tabIndex={open ? 0 : -1}
										onClick={() => {
											picked.current = s.id;
											go(s.id);
										}}
										className="group flex items-baseline gap-4 text-left"
									>
										<span className="font-display text-sm font-bold opacity-60">{String(i + 1).padStart(2, "0")}</span>
										<span
											className={`display text-[13vw] transition-all duration-300 group-hover:translate-x-3 group-hover:text-cosmic-latte-200 md:text-[6.5vw] ${
												active === s.id ? "italic" : ""
											}`}
										>
											{s.label}
										</span>
									</button>
								</li>
							))}
						</ul>
					</nav>

					<div className="max-w-xs space-y-6 font-serif">
						<p className="text-lg leading-snug text-cosmic-latte-100/90">
							Want to write your thesis or do a project with me?
						</p>
						<a
							href="mailto:davidrobert.reich@uzh.ch"
							tabIndex={open ? 0 : -1}
							className="link-underline block font-display text-2xl font-bold uppercase tracking-wide"
						>
							davidrobert.reich@uzh.ch
						</a>
						<div className="flex gap-4 font-display text-sm font-bold uppercase tracking-widest">
							<a tabIndex={open ? 0 : -1} className="link-underline" href="https://github.com/siqube" target="_blank" rel="noopener noreferrer">
								GitHub
							</a>
							<a
								tabIndex={open ? 0 : -1}
								className="link-underline"
								href="https://scholar.google.com/citations?user=Tc-NKJgAAAAJ"
								target="_blank"
								rel="noopener noreferrer"
							>
								Scholar
							</a>
							<a tabIndex={open ? 0 : -1} className="link-underline" href="https://orcid.org/0000-0002-3524-3788" target="_blank" rel="noopener noreferrer">
								ORCID
							</a>
							<a
								tabIndex={open ? 0 : -1}
								className="link-underline"
								href="https://www.linkedin.com/in/david-r-reich-6a148b166/"
								target="_blank"
								rel="noopener noreferrer"
							>
								LinkedIn
							</a>
						</div>
					</div>
				</div>
			</div>
		</>
	);
}
