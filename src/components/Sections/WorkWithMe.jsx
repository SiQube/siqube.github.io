import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { categories } from "../../data/categories";
import { publications } from "../../data/publications";
import {
	CONTACT_EMAIL,
	COURSE_SUGGESTIONS,
	DEGREES,
	LAB_GUIDELINES_URL,
	LEVELS,
	OPEN_TOPICS_URL,
	PATHS,
	WORK_TYPES,
	buildBody,
	buildMailto,
	buildSubject,
	emptyForm,
	validate,
} from "../../data/thesisTemplate";
import { scrollToElement, scrollToId } from "../../hooks/useLenis";

const LAB_URL = "https://www.cl.uzh.ch/en/research-groups/digital-linguistics.html";

const inputCls =
	"w-full rounded-xl border border-ink/20 bg-cosmic-latte-50 px-3.5 py-2.5 font-serif text-base outline-none transition-colors placeholder:text-ink-muted/70 focus:border-ikb-600 focus:ring-2 focus:ring-ikb-600/20 aria-[invalid=true]:border-regress";
const ctaCls =
	"inline-flex items-center rounded-full bg-ink px-5 py-2.5 font-display text-sm font-bold uppercase tracking-widest text-cosmic-latte-100 transition-colors hover:bg-ikb-600";
const linkCls = "text-ikb-600 underline decoration-ikb-200 underline-offset-4 hover:decoration-ikb-600";

// Papers to pick from when extending one: newest first (preprints without a year on top), grouped by year.
const PAPER_GROUPS = (() => {
	const groups = new Map();
	for (const p of [...publications].sort((a, b) => (b.year ?? 9999) - (a.year ?? 9999))) {
		const key = p.year ? String(p.year) : "Preprints";
		if (!groups.has(key)) groups.set(key, []);
		groups.get(key).push(p);
	}
	return [...groups.entries()];
})();
const paperById = Object.fromEntries(publications.map((p) => [p.id, p]));

function Field({ label, required, error, hint, children, className = "", group = false }) {
	// Groups of chip buttons must not sit inside a <label>: a click on the label text would toggle the first chip.
	const Tag = group ? "div" : "label";
	return (
		<Tag
			className={`block ${className}`}
			role={group ? "group" : undefined}
			aria-label={group ? label : undefined}
			data-invalid={error ? "" : undefined}
		>
			<span className="mb-1.5 block font-display text-xs font-bold uppercase tracking-[0.2em]">
				{label}
				{required && <span className="text-ikb-600"> *</span>}
			</span>
			{children}
			{hint && !error && <span className="mt-1 block font-serif text-sm text-ink-muted">{hint}</span>}
			{error && <span className="mt-1 block font-serif text-sm text-regress">{error}</span>}
		</Tag>
	);
}

function Chip({ on, onClick, children }) {
	return (
		<button
			type="button"
			onClick={onClick}
			aria-pressed={on}
			className={`rounded-full border px-2.5 py-1 font-display text-[0.7rem] font-bold uppercase tracking-widest transition-colors ${
				on ? "border-ikb-600 bg-ikb-600 text-cosmic-latte-100" : "border-ink/20 hover:border-ikb-600 hover:text-ikb-600"
			}`}
		>
			{on ? "✓ " : "+ "}
			{children}
		</button>
	);
}

function Way({ n, title, children, action }) {
	return (
		<div className="flex flex-col rounded-3xl border border-ink/15 bg-cosmic-latte-50 p-6 md:p-7">
			<span className="display text-6xl leading-none text-transparent [-webkit-text-stroke:1.5px_#002FA7]">{n}</span>
			<h3 className="display mt-4 text-3xl md:text-4xl">{title}</h3>
			<div className="mt-3 flex-1 font-serif text-lg leading-snug text-ink-soft">{children}</div>
			<div className="mt-6">{action}</div>
		</div>
	);
}

/** Project sizes, small to big. */
function SizeScale() {
	const sizes = [
		["Small project", 10],
		["Team project", 16],
		["Thesis", 22],
	];
	return (
		<ol className="relative mt-4 grid grid-cols-3" aria-label="Project sizes, from small to big">
			<span className="absolute left-[16.7%] right-[16.7%] top-[11px] h-px bg-ikb-600/40" aria-hidden="true" />
			{sizes.map(([label, d]) => (
				<li key={label} className="relative flex flex-col items-center text-center">
					<span className="flex h-6 items-center">
						<span className="rounded-full border-2 border-cosmic-latte-50 bg-ikb-600" style={{ width: d, height: d }} />
					</span>
					<span className="mt-1.5 font-display text-[0.7rem] font-bold uppercase tracking-widest text-ink">{label}</span>
				</li>
			))}
		</ol>
	);
}

export default function WorkWithMe() {
	const [form, setForm] = useState(emptyForm);
	const [errors, setErrors] = useState({});
	const [status, setStatus] = useState("");
	const paperSelect = useRef(null);
	const nameInput = useRef(null);
	const formRef = useRef(null);

	// Editing a field clears its error message; course chips and the course list share one message.
	const clearError = (key) => setErrors((e) => (e[key] ? { ...e, [key]: undefined } : e));
	const errorKey = (key) => (key === "courseChips" ? "courses" : key);
	const set = (key) => (e) => {
		setForm((f) => ({ ...f, [key]: e.target.value }));
		clearError(errorKey(key));
	};
	const pick = (key, value) => {
		setForm((f) => ({ ...f, [key]: value }));
		clearError(key);
	};
	const toggle = (key, value) => {
		setForm((f) => ({ ...f, [key]: f[key].includes(value) ? f[key].filter((x) => x !== value) : [...f[key], value] }));
		clearError(errorKey(key));
	};
	const topicTitles = useMemo(() => categories.filter((c) => form.topics.includes(c.id)).map((c) => c.title), [form.topics]);
	const extra = { topicTitles, paperTitle: paperById[form.paper]?.title || "" };

	/** Pick a starting point (and optionally a paper), then bring the form into view. */
	const startWith = useCallback((path, paper) => {
		setForm((f) => ({ ...f, path, paper: paper ?? f.paper }));
		setErrors((e) => ({ ...e, path: undefined, paper: paper ? undefined : e.paper }));
		scrollToId("thesis-form", -96);
		// Focus once the smooth scroll has settled, without scrolling again.
		setTimeout(() => {
			const target = path === "extend" && !paper ? paperSelect.current : nameInput.current;
			target?.focus({ preventScroll: true });
		}, 1500);
	}, []);

	// "Extend this" links in the publication list.
	useEffect(() => {
		const on = (e) => startWith("extend", e.detail);
		window.addEventListener("drr-extend-paper", on);
		return () => window.removeEventListener("drr-extend-paper", on);
	}, [startWith]);

	const onSubmit = (e) => {
		e.preventDefault();
		const errs = validate(form);
		setErrors(errs);
		if (Object.keys(errs).length) {
			setStatus("Please fill in the highlighted fields.");
			// Bring the first flagged field into view once React has rendered the messages.
			requestAnimationFrame(() => {
				const field = formRef.current?.querySelector("[data-invalid]");
				if (!field) return;
				scrollToElement(field, -120);
				setTimeout(() => field.querySelector("input, select, textarea, button")?.focus({ preventScroll: true }), 900);
			});
			return;
		}
		window.location.href = buildMailto(form, extra);
		setStatus(`Your mail app should open with the e-mail ready. If it doesn't, copy the template and send it to ${CONTACT_EMAIL}.`);
	};

	const copy = async () => {
		const text = `To: ${CONTACT_EMAIL}\nSubject: ${buildSubject(form, extra)}\n\n${buildBody(form, extra)}`;
		try {
			await navigator.clipboard.writeText(text);
			setStatus("Template copied to your clipboard.");
		} catch {
			setStatus("Copying failed. Download the .md template instead.");
		}
	};

	const assistant = form.path === "assistant";
	const motivationHint = assistant
		? "What you're interested in, and relevant experience (e.g. programming, data collection)."
		: form.path === "extend"
			? "2–5 sentences: what you'd add to or change in the paper, and why."
			: "2–5 sentences: why this topic, what you want to learn, papers of mine you liked.";

	return (
		<div className="mx-auto w-full max-w-[1600px] px-5 py-24 md:px-10 md:py-36">
			<p className="eyebrow">Student supervision</p>
			<h2 className="display mt-4 text-[15vw] md:text-[9.5rem]">
				Write your thesis
				<br />
				<span className="text-ikb-600">with me</span>.
			</h2>
			<p className="mt-8 max-w-3xl font-serif text-xl leading-snug md:text-2xl">
				I supervise projects and theses at the University of Zurich, in the{" "}
				<a href={LAB_URL} target="_blank" rel="noopener noreferrer" className={linkCls}>
					Digital Linguistics Lab
				</a>
				. There are three ways to start.
			</p>

			<div className="mt-10 grid gap-5 md:grid-cols-3">
				<Way
					n="01"
					title="Bring your own idea"
					action={
						<a href={LAB_GUIDELINES_URL} target="_blank" rel="noopener noreferrer" className={ctaCls}>
							Meeting time & room ↗
						</a>
					}
				>
					<p>Pitch it at the lab's weekly student supervision meeting.</p>
					<p className="mt-3 text-base text-ink-muted">
						Looking for inspiration? Browse the department's{" "}
						<a href={OPEN_TOPICS_URL} target="_blank" rel="noopener noreferrer" className={linkCls}>
							open topics ↗
						</a>
					</p>
				</Way>
				<Way
					n="02"
					title="Extend my research"
					action={
						<button type="button" onClick={() => startWith("extend")} className={ctaCls}>
							Pick a paper & write →
						</button>
					}
				>
					<p>Want to build on one of my papers? E-mail me before you start.</p>
					<p className="mt-3 text-base text-ink-muted">Every paper in the publication list has an “Extend this” link, too.</p>
				</Way>
				<Way
					n="03"
					title="Get an idea from me"
					action={
						<button type="button" onClick={() => startWith("idea")} className={ctaCls}>
							Ask for an idea →
						</button>
					}
				>
					<p>I'm happy to suggest one, from small to big:</p>
					<SizeScale />
				</Way>
			</div>

			<div className="mt-8 grid gap-6 lg:grid-cols-12">
				<p className="border-l-4 border-ikb-600 pl-5 font-serif text-lg leading-snug md:text-xl lg:col-span-8">
					<strong>A word on ideas.</strong> Ideas are cheap, especially in the age of AI; turning one into interesting research is
					what counts. So even with an idea from me, expect to do much of the work on the specifics yourself.
				</p>
				<p className="self-end font-serif text-base text-ink-muted lg:col-span-4">
					Looking for a student assistant position?{" "}
					<button type="button" onClick={() => startWith("assistant")} className={linkCls}>
						Ask me
					</button>
					.
				</p>
			</div>

			<div id="thesis-form" className="mt-20 grid gap-10 lg:grid-cols-12">
				<aside className="space-y-6 lg:sticky lg:top-28 lg:col-span-4 lg:self-start">
					<h3 className="display text-5xl md:text-6xl">
						Write to me<span className="text-ikb-600">.</span>
					</h3>
					<p className="font-serif text-lg text-ink-soft">
						The form drafts the e-mail. Attach your CV and transcript of records, then send it.
					</p>
					<div className="rounded-3xl bg-ink p-6 text-cosmic-latte-100">
						<p className="font-display text-xs font-bold uppercase tracking-[0.25em] text-ikb-200">Or write directly</p>
						<a href={`mailto:${CONTACT_EMAIL}`} className="link-underline mt-2 block break-all font-display text-2xl font-bold uppercase">
							{CONTACT_EMAIL}
						</a>
					</div>
					<div className="flex flex-wrap gap-2">
						<button type="button" onClick={copy} className="pill">
							Copy template
						</button>
						<a href="/thesis-request-template.md" download className="pill">
							Download .md ↓
						</a>
					</div>
				</aside>

				<form ref={formRef} onSubmit={onSubmit} noValidate className="space-y-6 lg:col-span-8">
					<div className="grid gap-4 md:grid-cols-2">
						<Field label="Name" required error={errors.name}>
							<input ref={nameInput} className={inputCls} value={form.name} aria-invalid={!!errors.name} onChange={set("name")} autoComplete="name" placeholder="Ada Lovelace" />
						</Field>
						<Field label="E-mail" required error={errors.email}>
							<input className={inputCls} type="email" value={form.email} aria-invalid={!!errors.email} onChange={set("email")} autoComplete="email" placeholder="ada@uzh.ch" />
						</Field>
					</div>

					<div className="grid grid-cols-[6.5rem_1fr] gap-4 md:grid-cols-[6.5rem_1fr_5.5rem_1fr]">
						<Field label="Degree">
							<select className={inputCls} value={form.degree} onChange={set("degree")}>
								{DEGREES.map((d) => (
									<option key={d}>{d}</option>
								))}
							</select>
						</Field>
						<Field label="Field of study" required error={errors.field}>
							<input className={inputCls} value={form.field} aria-invalid={!!errors.field} onChange={set("field")} placeholder="Computational Linguistics" />
						</Field>
						<Field label="Semester">
							<input className={inputCls} value={form.semester} onChange={set("semester")} placeholder="3" inputMode="numeric" />
						</Field>
						<Field label="University">
							<input className={inputCls} value={form.institution} onChange={set("institution")} placeholder="UZH" />
						</Field>
					</div>

					<Field label="Starting point" required error={errors.path} group>
						<div className="flex flex-wrap gap-2">
							{Object.entries(PATHS).map(([key, label]) => (
								<Chip key={key} on={form.path === key} onClick={() => pick("path", key)}>
									{label}
								</Chip>
							))}
						</div>
					</Field>

					{form.path === "extend" && (
						<Field label="Which paper?" required error={errors.paper}>
							<select ref={paperSelect} className={inputCls} value={form.paper} aria-invalid={!!errors.paper} onChange={set("paper")}>
								<option value="">Pick a paper…</option>
								{PAPER_GROUPS.map(([year, papers]) => (
									<optgroup key={year} label={year}>
										{papers.map((p) => (
											<option key={p.id} value={p.id}>
												{p.shortTitle || p.title}
											</option>
										))}
									</optgroup>
								))}
							</select>
						</Field>
					)}

					{!assistant && (
						<Field label="Type of work" required error={errors.type} hint="CL = Computational Linguistics, IfI = Informatics." group>
							<div className="flex flex-wrap gap-2">
								{WORK_TYPES.map((t) => (
									<Chip key={t} on={form.type === t} onClick={() => pick("type", t)}>
										{t}
									</Chip>
								))}
							</div>
						</Field>
					)}

					<Field
						label="Relevant courses taken"
						required
						error={errors.courses}
						hint="Pick and/or list courses, separated by semicolons, with grades if you like."
						group
					>
						<div className="mb-2 flex flex-wrap gap-2">
							{COURSE_SUGGESTIONS.map((c) => (
								<Chip key={c} on={form.courseChips.includes(c)} onClick={() => toggle("courseChips", c)}>
									{c}
								</Chip>
							))}
						</div>
						<input
							aria-label="Other courses"
							className={inputCls}
							value={form.courses}
							onChange={set("courses")}
							placeholder="Advanced Machine Learning (5.5); Computational Psycholinguistics"
						/>
					</Field>

					<div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
						<Field label="Start">
							<input className={inputCls} value={form.start} onChange={set("start")} placeholder="Mar 2027" />
						</Field>
						<Field label="Duration">
							<input className={inputCls} value={form.duration} onChange={set("duration")} placeholder="6 months" />
						</Field>
						<Field label="Python">
							<select className={inputCls} value={form.python} onChange={set("python")}>
								{LEVELS.map((l) => (
									<option key={l}>{l}</option>
								))}
							</select>
						</Field>
						<Field label="Deep learning">
							<select className={inputCls} value={form.pytorch} onChange={set("pytorch")}>
								{LEVELS.map((l) => (
									<option key={l}>{l}</option>
								))}
							</select>
						</Field>
						<Field label="Other tools" className="col-span-2 xl:col-span-1">
							<input className={inputCls} value={form.otherProgramming} onChange={set("otherProgramming")} placeholder="R, JAX, git…" />
						</Field>
					</div>

					<Field label="Topics of interest" group>
						<div className="flex flex-wrap gap-2">
							{categories.map((c) => (
								<Chip key={c.id} on={form.topics.includes(c.id)} onClick={() => toggle("topics", c.id)}>
									{c.short}
								</Chip>
							))}
						</div>
					</Field>

					<Field label="Motivation" hint={motivationHint}>
						<textarea className={inputCls} rows={3} value={form.motivation} onChange={set("motivation")} />
					</Field>

					<div className="flex flex-wrap items-center gap-4 border-t border-ink/15 pt-6">
						<button
							type="submit"
							data-cursor="send"
							className="rounded-full bg-ikb-600 px-8 py-4 font-display text-lg font-bold uppercase tracking-widest text-cosmic-latte-100 transition-colors hover:bg-ink"
						>
							Open e-mail draft →
						</button>
						<p role="status" aria-live="polite" className="font-serif text-base text-ikb-600">
							{status}
						</p>
					</div>
				</form>
			</div>
		</div>
	);
}
