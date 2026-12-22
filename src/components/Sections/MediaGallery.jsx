import React from "react";

const CREAM = "#FFF8E7";
const INK = "#14110B";

/**
 * Two eyes reading a page, in the site's line style: the cover art behind the play button. The middle third
 * stays clear, so the button (a fixed size) never covers the drawing, however small the art gets.
 */
function ReadingArt({ className = "" }) {
	const fixations = [
		[468, 87, 7],
		[496, 87, 9],
		[534, 87, 6],
		[464, 111, 8],
		[508, 111, 6],
		[546, 111, 9],
		[478, 135, 6],
		[524, 135, 8],
	];
	return (
		<svg viewBox="0 0 640 260" className={className} aria-hidden="true">
			{/* the eyes, looking across at the page */}
			{[74, 166].map((cx) => (
				<g key={cx}>
					<ellipse cx={cx} cy="130" rx="42" ry="54" fill={CREAM} fillOpacity="0.16" stroke={CREAM} strokeOpacity="0.4" strokeWidth="3" />
					<circle cx={cx + 16} cy="124" r="19" fill={INK} fillOpacity="0.55" />
					<circle cx={cx + 22} cy="117" r="5.5" fill={CREAM} fillOpacity="0.7" />
				</g>
			))}
			<line x1="182" y1="124" x2="468" y2="87" stroke={CREAM} strokeOpacity="0.3" strokeWidth="2" strokeDasharray="4 7" />
			{/* the page, with a scanpath over its first lines */}
			<path
				d="M440 44a12 12 0 0 1 12-12h104l34 34v150a12 12 0 0 1-12 12H452a12 12 0 0 1-12-12z"
				fill={CREAM}
				fillOpacity="0.12"
				stroke={CREAM}
				strokeOpacity="0.4"
				strokeWidth="3"
				strokeLinejoin="round"
			/>
			<path d="M556 32v22a12 12 0 0 0 12 12h22" fill="none" stroke={CREAM} strokeOpacity="0.4" strokeWidth="3" strokeLinejoin="round" />
			{[110, 96, 112, 84, 104, 70].map((w, i) => (
				<rect key={i} x="460" y={84 + i * 24} width={w} height="6" rx="3" fill={CREAM} fillOpacity={i < 3 ? 0.3 : 0.2} />
			))}
			<polyline points={fixations.map(([x, y]) => `${x},${y}`).join(" ")} fill="none" stroke={CREAM} strokeOpacity="0.55" strokeWidth="2" strokeLinejoin="round" />
			{fixations.map(([x, y, r], i) => (
				<circle key={i} cx={x} cy={y} r={r} fill={CREAM} fillOpacity="0.2" stroke={CREAM} strokeOpacity="0.7" strokeWidth="2" />
			))}
		</svg>
	);
}

const MEDIA = [
	{
		id: "acl-tutorial",
		kicker: "ACL 2025 · Tutorial",
		title: "Eye Tracking and NLP",
		description:
			"An introduction to human-centered NLP via eye tracking: what eye movements in reading are, how they are recorded and processed, and how they connect to NLP and language models.",
		recording:
			"https://us06web.zoom.us/rec/play/IXxvg0OFbzXeSN_WnZJlSOoAelR80-0u48FQjhJZ7W38mH0kOtmAA3ct06qjGgctub0pukbqq6K_CVAb.isn-a5i6mN-oKyiS?eagerLoadZvaPages=sidemenu.billing.plan_management&accessLevel=meeting&canPlayFromShare=true&from=share_recording_detail&continueMode=true&componentName=rec-play&originRequestUrl=https%3A%2F%2Fus06web.zoom.us%2Frec%2Fshare%2FRBqh3FfpLZ9jyv1py41VFHH2IbUh92y16f-Sau0EexhEVKzX7c2IMNFg50BRxCCw.Wj9YT8DdWrkejGYm",
		website: "https://acl2025-eyetracking-and-nlp.github.io/",
		paper: "https://aclanthology.org/2025.acl-tutorials.2/",
	},
];

export default function MediaGallery() {
	return (
		<div className="mx-auto w-full max-w-[1600px] px-5 py-24 md:px-10 md:py-36">
			<p className="eyebrow">Media</p>
			<h2 className="display mt-4 text-[17vw] md:text-[9rem]">
				Talks &amp; tutorials<span className="text-ikb-600">.</span>
			</h2>

			<div className="mt-12 space-y-8">
				{MEDIA.map((m) => (
					<article key={m.id} className="grid overflow-hidden rounded-3xl border border-ink/15 bg-cosmic-latte-50 lg:grid-cols-2">
						<a
							href={m.recording}
							target="_blank"
							rel="noopener noreferrer"
							data-cursor="play"
							className="group relative flex min-h-[18rem] items-center justify-center overflow-hidden bg-ikb-600"
						>
							<ReadingArt className="h-auto w-[92%] max-w-[36rem] transition-transform duration-700 group-hover:scale-110" />
							<span className="absolute flex h-24 w-24 items-center justify-center rounded-full bg-cosmic-latte-100 text-ikb-600 shadow-2xl transition-transform duration-300 group-hover:scale-110">
								<svg className="ml-1 h-9 w-9" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
									<path d="M8 5v14l11-7z" />
								</svg>
								<span className="sr-only">Watch the recording</span>
							</span>
						</a>
						<div className="flex flex-col justify-between gap-8 p-6 md:p-10">
							<div>
								<p className="font-display text-xs font-bold uppercase tracking-[0.25em] text-ikb-600">{m.kicker}</p>
								<h3 className="display mt-3 text-5xl md:text-7xl">{m.title}</h3>
								<p className="mt-4 max-w-xl font-serif text-lg leading-relaxed text-ink-soft">{m.description}</p>
							</div>
							<div className="flex flex-wrap gap-2">
								<a className="pill" href={m.recording} target="_blank" rel="noopener noreferrer">
									Watch recording ↗
								</a>
								<a className="pill" href={m.website} target="_blank" rel="noopener noreferrer">
									Tutorial website ↗
								</a>
								<a className="pill" href={m.paper} target="_blank" rel="noopener noreferrer">
									ACL Anthology ↗
								</a>
							</div>
						</div>
					</article>
				))}
			</div>
		</div>
	);
}
