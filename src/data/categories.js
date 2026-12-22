// Research categories. A paper may belong to several; its first category is its primary one.
export const categories = [
	{
		id: "inference",
		title: "Inferences from eye movements while reading",
		short: "Inference",
		description:
			"Eye movements as the input: decoding reading comprehension, text difficulty, dyslexia, ADHD, inebriation or code comprehension from how people read.",
		motif: "decode",
	},
	{
		id: "simulation",
		title: "Simulating the reader and the hardware",
		short: "Simulation",
		description:
			"Eye movements as the output: generative models of scanpaths and fixation durations, synthetic gaze data, and how the eye tracker and preprocessing shape the signal.",
		motif: "scanpath",
	},
	{
		id: "fairness",
		title: "Fairness and diversity of gaze-based systems and their training data",
		short: "Fairness",
		description:
			"Who is in the data, and who do models work for? Reader groups, L1 and L2 readers, many languages, and fair biometric identification.",
		motif: "groups",
	},
	{
		id: "corpora",
		title: "Eye-tracking-while-reading corpora",
		short: "Corpora",
		description:
			"Large, documented, openly released datasets of eye movements in reading, across languages, text types and machine-generated texts.",
		motif: "grid",
	},
	{
		id: "benchmarks",
		title: "Benchmarks, surveys and tutorials",
		short: "Benchmarks",
		description: "Shared evaluation frameworks, living surveys of datasets, and tutorials that make the field easier to enter.",
		motif: "bars",
	},
	{
		id: "software",
		title: "Open-source software",
		short: "Software",
		description: "pymovements and friends: reproducible, open tooling for eye-movement data from raw samples to reading measures.",
		motif: "code",
	},
	{
		id: "ml-gaze",
		title: "Machine learning for gaze data",
		short: "ML for gaze",
		description:
			"Neural architectures, pre-training, synthetic data and biometrics for the specific structure of gaze signals.",
		motif: "network",
	},
	{
		id: "interpretability",
		title: "Gaze and interpretability",
		short: "Interpretability",
		description: "Explaining models of gaze, and using gaze to explain models: gaze events as concepts, attribution methods, saliency.",
		motif: "heatmap",
	},
	{
		id: "gaze-llm",
		title: "Gaze and language models",
		short: "Gaze × LMs",
		description:
			"Human reading as a signal for language models: gaze-supervised fine-tuning, alignment with reading feedback, and probing LMs with scanpaths.",
		motif: "tokens",
	},
	{
		id: "nlp",
		title: "Natural language processing",
		short: "NLP",
		description: "Broader NLP work: surveys at the intersection of eye tracking and NLP, cognitive modeling, and text processing.",
		motif: "text",
	},
];

export const categoryById = Object.fromEntries(categories.map((c, i) => [c.id, { ...c, number: String(i + 1).padStart(2, "0") }]));
