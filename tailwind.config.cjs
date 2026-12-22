module.exports = {
	content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
	// hover: styles only on devices that can hover, so a tapped button doesn't stay in its hover colour.
	future: { hoverOnlyWhenSupported: true },
	theme: {
		extend: {
			fontFamily: {
				serif: ['"Source Serif 4"', "ui-serif", "Georgia", "Cambria", "Times New Roman", "serif"],
				display: ['"Big Shoulders Display"', "Impact", "Haettenschweiler", "Arial Narrow", "sans-serif"],
			},
			colors: {
				ink: {
					DEFAULT: "#14110B",
					soft: "#3A3428",
					muted: "#6E6553",
				},
				ikb: {
					50: "#E6EAF6",
					200: "#99A7DC",
					400: "#3356BF",
					500: "#1A43B3",
					600: "#002FA7",
					700: "#00258A",
				},
				"cosmic-latte": {
					50: "#FFFCF4",
					100: "#FFF8E7",
					200: "#F7ECC9",
					300: "#EBDDAF",
					900: "#5C4A1F",
				},
				regress: "#D9480F",
			},
			keyframes: {
				marquee: {
					"0%": { transform: "translate3d(0,0,0)" },
					"100%": { transform: "translate3d(-50%,0,0)" },
				},
				"calib-pulse": {
					"0%, 100%": { transform: "scale(0.6)", opacity: "0.35" },
					"50%": { transform: "scale(1.25)", opacity: "1" },
				},
				float: {
					"0%, 100%": { transform: "translateY(0)" },
					"50%": { transform: "translateY(-8px)" },
				},
				scanline: {
					"0%": { top: "0%", opacity: "0" },
					"10%": { opacity: "1" },
					"90%": { opacity: "1" },
					"100%": { top: "100%", opacity: "0" },
				},
			},
			animation: {
				"calib-pulse": "calib-pulse 0.7s ease-in-out infinite",
				float: "float 6s ease-in-out infinite",
				scanline: "scanline 3s linear infinite",
			},
		},
	},
	plugins: [],
};
