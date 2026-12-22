import React from "react";
import { publications } from "../../data/publications";
import { categories } from "../../data/categories";

const withCode = publications.filter((p) => p.links.code).length;
const years = publications.map((p) => p.year).filter(Boolean);

const STATS = [
	{ value: publications.length, label: "Papers & preprints" },
	{ value: withCode, label: "With open code" },
	{ value: categories.length, label: "Research threads" },
	{ value: Math.min(...years), label: "Publishing since" },
];

const A = ({ href, children }) => (
	<a href={href} target="_blank" rel="noopener noreferrer" className="text-ikb-600 underline decoration-ikb-200 underline-offset-4 hover:decoration-ikb-600">
		{children}
	</a>
);

export default function About() {
	return (
		<div className="mx-auto w-full max-w-[1600px] px-5 py-24 md:px-10 md:py-36">
			<h2 className="eyebrow">About</h2>
			<div className="mt-8 grid gap-12 lg:grid-cols-12">
				<div className="lg:col-span-4">
					<div className="group relative aspect-[4/5] w-full max-w-sm overflow-hidden rounded-3xl bg-cosmic-latte-200">
						<img
							src="/david.webp"
							alt="David R. Reich"
							width="800"
							height="800"
							decoding="async"
							loading="lazy"
							className="h-full w-full object-cover grayscale transition-all duration-700 ease-out [clip-path:circle(34%_at_50%_42%)] group-hover:grayscale-0 group-hover:[clip-path:circle(80%_at_50%_42%)]"
						/>
						<span className="pointer-events-none absolute bottom-4 left-4 font-display text-xs font-bold uppercase tracking-[0.2em] text-ink-muted">
							Fixation · hover to widen
						</span>
					</div>
				</div>

				<div className="lg:col-span-8">
					<p className="font-serif text-2xl leading-snug md:text-4xl md:leading-[1.2]">
						I am a Ph.D. student working on <span className="text-ikb-600">machine learning for eye movements</span> and
						human-centered NLP. I study what the behavioral signals of reading reveal about readers and texts, and how to
						model them.
					</p>
					<p className="mt-8 max-w-3xl font-serif text-lg leading-relaxed text-ink-soft">
						My supervisors are <A href="https://www.cl.uzh.ch/en/research-groups/digital-linguistics/people/group-leader/jaeger.html">Prof. Dr. Lena A. Jäger</A>{" "}
						and <A href="https://www.uni-potsdam.de/en/cs-ml/staff/phd/prasse">Dr. Paul Prasse</A>, and I receive invaluable
						guidance from <A href="https://www.uni-potsdam.de/en/cs-ml/staff/contacts/scheffer">Prof. Dr. Tobias Scheffer</A>.
						During my Ph.D. I had an excellent research internship at Adobe working with{" "}
						<A href="http://zoyathinks.com/">Zoya Bylinskii</A>. Before joining the University of Potsdam I completed my
						Bachelor's and Master's degrees in Mathematics at the Freie Universität Berlin and the Technische Universität
						Berlin. I am also a researcher at the University of Zurich.
					</p>

					<dl className="mt-14 grid grid-cols-2 gap-6 md:grid-cols-4">
						{STATS.map((s) => (
							// <dt> before <dd> in the markup; flex-col-reverse (+ justify-end, to keep both at the top) shows the value first.
							<div key={s.label} className="flex flex-col-reverse justify-end border-t-2 border-ink pt-3">
								<dt className="mt-1 font-display text-xs font-bold uppercase tracking-[0.2em] text-ink-muted">{s.label}</dt>
								<dd className="display text-6xl md:text-7xl">{s.value}</dd>
							</div>
						))}
					</dl>
				</div>
			</div>
		</div>
	);
}
