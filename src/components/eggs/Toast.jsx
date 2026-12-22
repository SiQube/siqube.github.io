import React, { useEffect, useState } from "react";

const EVENT = "drr-toast";

/** Show a short message in the corner. Safe to call from anywhere. */
export function toast(text) {
	window.dispatchEvent(new CustomEvent(EVENT, { detail: text }));
}

export default function Toaster() {
	const [msg, setMsg] = useState(null);

	useEffect(() => {
		let t = 0;
		const on = (e) => {
			setMsg({ text: e.detail, id: Date.now() });
			clearTimeout(t);
			t = setTimeout(() => setMsg(null), 7000);
		};
		window.addEventListener(EVENT, on);
		return () => {
			window.removeEventListener(EVENT, on);
			clearTimeout(t);
		};
	}, []);

	return (
		<div aria-live="polite" className="pointer-events-none fixed bottom-5 left-5 z-[85] max-w-sm">
			{msg && (
				<div
					key={msg.id}
					className="pointer-events-auto flex items-start gap-3 rounded-2xl bg-ink px-5 py-4 font-serif text-base text-cosmic-latte-100 shadow-2xl"
					style={{ animation: "toast-in 400ms cubic-bezier(0.22,1,0.36,1)" }}
				>
					<span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-regress" aria-hidden="true" />
					<p>{msg.text}</p>
					<button type="button" onClick={() => setMsg(null)} className="ml-auto text-cosmic-latte-100/60 hover:text-cosmic-latte-100" aria-label="Dismiss">
						×
					</button>
				</div>
			)}
		</div>
	);
}
