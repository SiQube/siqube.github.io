import React from "react";
import Socials from "../Socials";

export default function Footer({ onNavigate, movingWindow, onToggleMovingWindow }) {
	return (
		<footer className="overflow-hidden bg-ikb-600 text-cosmic-latte-100">
			<div className="mx-auto max-w-[1600px] px-5 py-8 md:px-10">
				<div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
					<div className="flex flex-wrap items-center gap-x-6 gap-y-2 font-display text-sm font-bold uppercase tracking-widest">
						<span>&copy; {new Date().getFullYear()} David R. Reich</span>
						<a href="mailto:davidrobert.reich@uzh.ch" className="link-underline">
							davidrobert.reich@uzh.ch
						</a>
					</div>
					<Socials iconClass="h-5 w-5" className="[&_a:hover]:text-cosmic-latte-300" />
					<div className="flex flex-wrap items-center gap-6 font-display text-sm font-bold uppercase tracking-widest">
						{onToggleMovingWindow && (
							<button
								type="button"
								role="switch"
								aria-checked={movingWindow}
								onClick={onToggleMovingWindow}
								className="flex items-center gap-2 uppercase opacity-70 transition-opacity hover:opacity-100 focus-visible:opacity-100"
							>
								<span className={`relative h-4 w-7 rounded-full border border-cosmic-latte-100 transition-colors ${movingWindow ? "bg-cosmic-latte-100" : ""}`}>
									<span className={`absolute top-0.5 h-2.5 w-2.5 rounded-full transition-all ${movingWindow ? "left-3.5 bg-ikb-600" : "left-0.5 bg-cosmic-latte-100"}`} />
								</span>
								Moving window
							</button>
						)}
						<button type="button" onClick={() => onNavigate("home")} className="link-underline uppercase">
							Back to top ↑
						</button>
					</div>
				</div>
			</div>
		</footer>
	);
}
