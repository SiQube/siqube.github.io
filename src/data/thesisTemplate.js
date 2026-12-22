export const CONTACT_EMAIL = "davidrobert.reich@uzh.ch";

// Digital Linguistics Lab (UZH) pages for students.
export const LAB_PROJECTS_URL = "https://www.cl.uzh.ch/en/research-groups/digital-linguistics/joining/projects.html";
export const LAB_GUIDELINES_URL = `${LAB_PROJECTS_URL}#Guidelines_for_theses_and_projects_with_the_Digital_Linguistics_Lab`;
export const OPEN_TOPICS_URL = "https://www.cl.uzh.ch/en/Studies/Learning-Formats/Open-topics.html";

// The formats in the lab's guidelines for theses and projects (CL = Computational Linguistics, IfI = Informatics).
export const WORK_TYPES = [
	"Bachelor's thesis (CL)",
	"Bachelor's thesis (IfI)",
	"Master's thesis (CL)",
	"Master's thesis (IfI)",
	"Programming project (CL)",
	"Master's project (IfI)",
	"Research module (CL)",
	"Other project",
];

// How a request starts. (Own ideas go to the lab's supervision meeting, not to e-mail.)
export const PATHS = {
	extend: "Extend one of your papers",
	idea: "A project idea from you",
	assistant: "A student assistant position",
};

export const DEGREES = ["BSc", "MSc", "PhD", "Other"];

export const COURSE_SUGGESTIONS = [
	"Machine Learning",
	"Deep Learning",
	"Natural Language Processing",
	"Statistics",
	"Linear Algebra",
	"Programming / Python",
	"Psycholinguistics",
	"Eye tracking",
	"Computer Vision",
	"Data Analysis",
];

export const LEVELS = ["none", "basic", "intermediate", "advanced"];

export const emptyForm = {
	name: "",
	email: "",
	institution: "",
	field: "",
	degree: "MSc",
	semester: "",
	path: "",
	paper: "",
	type: "",
	start: "",
	duration: "",
	courseChips: [],
	courses: "",
	python: "intermediate",
	pytorch: "basic",
	otherProgramming: "",
	topics: [],
	motivation: "",
};

const filled = (x) => !!(x && String(x).trim());

/** True once the visitor has typed or picked anything beyond the defaults. */
export function isTouched(f) {
	return (
		["name", "email", "institution", "field", "semester", "start", "duration", "courses", "otherProgramming", "motivation"].some((k) =>
			filled(f[k]),
		) ||
		f.courseChips.length > 0 ||
		f.topics.length > 0
	);
}

const shortTitle = (t) => (t ? t.split(":")[0] : "");

export function buildSubject(f, { paperTitle = "" } = {}) {
	const type = filled(f.type) ? f.type : "<type of work>";
	const name = filled(f.name) ? f.name.trim() : "<your name>";
	if (f.path === "assistant") return `[Student assistant request] – ${name}`;
	const extending = f.path === "extend" && paperTitle ? ` · extending ${shortTitle(paperTitle)}` : "";
	return `[Thesis/Project request] ${type}${extending} – ${name}`;
}

/**
 * Plain-text e-mail body. As a blank template (placeholders = true) empty fields show a
 * <placeholder>; in a filled-in draft empty optional fields show "–".
 */
export function buildBody(f, { topicTitles = [], paperTitle = "", placeholders = !isTouched(f) } = {}) {
	const v = (x, placeholder) => (filled(x) ? String(x).trim() : placeholders ? placeholder : "–");
	const courses = [...f.courseChips, ...f.courses.split(/\n|;/).map((s) => s.trim())].filter(Boolean);
	const paper = paperTitle ? `“${paperTitle}”` : "<title>";
	const assistant = f.path === "assistant";
	const start =
		f.path === "extend"
			? `I would like to extend your paper ${paper}.`
			: f.path === "idea"
				? "I would like a project idea from you."
				: placeholders && !assistant
					? `<I would like to extend your paper “<title>”. / I would like a project idea from you.>`
					: null;
	const motivationHint = assistant
		? "<2–5 sentences: what you are interested in, and relevant experience (e.g. programming, data collection)>"
		: f.path === "extend"
			? "<2–5 sentences: what you would add to or change in the paper, and why>"
			: "<2–5 sentences: why this topic, what you would like to learn, papers of mine you liked>";
	const intro = assistant
		? "I am interested in working with you as a research / student assistant."
		: `I am interested in doing a project under your supervision (${v(f.type, "<Bachelor's or master's thesis / programming project / master's project / research module / other>")}).`;
	const startingPoint =
		f.path === "extend"
			? `extend ${paperTitle ? `“${shortTitle(paperTitle)}”` : "<title>"}`
			: f.path === "idea"
				? "a project idea from you"
				: assistant
					? "a research / student assistant position"
					: v("", "<extend one of your papers / a project idea from you / a student assistant position>");
	const lines = [
		"Dear David,",
		"",
		intro,
		...(start ? [start] : []),
		"",
		"ABOUT ME",
		`Name: ${v(f.name, "<your name>")}`,
		`E-mail: ${v(f.email, "<your e-mail>")}`,
		`University / institution: ${v(f.institution, "<e.g. UZH>")}`,
		`Field of study: ${v(f.field, "<e.g. Computer Science, Computational Linguistics>")}`,
		`Degree programme & semester: ${v(f.degree, "<BSc/MSc/PhD>")}${filled(f.semester) ? `, semester ${f.semester.trim()}` : placeholders ? ", semester <n>" : ""}`,
		"",
		"THE WORK",
		`Starting point: ${startingPoint}`,
		...(assistant ? [] : [`Type of work: ${v(f.type, "<type>")}`]),
		`Preferred start: ${v(f.start, "<month/year>")}`,
		`Duration: ${v(f.duration, "<e.g. 6 months>")}`,
		"",
		"RELEVANT COURSES TAKEN",
		...(courses.length ? courses.map((c) => `- ${c}`) : placeholders ? ["- <course (grade)>", "- <course (grade)>"] : ["–"]),
		"",
		"PROGRAMMING EXPERIENCE",
		`Python: ${v(f.python, "<level>")}`,
		`Deep learning libraries: ${v(f.pytorch, "<level>")}`,
		`Other: ${v(f.otherProgramming, "<languages, tools, frameworks>")}`,
		"",
		"TOPICS OF INTEREST",
		...(topicTitles.length ? topicTitles.map((t) => `- ${t}`) : [placeholders ? "- <topic>" : "–"]),
		"",
		"MOTIVATION",
		v(f.motivation, motivationHint),
		"",
		"I have attached my CV and my transcript of records.",
		"",
		"Best regards,",
		v(f.name, "<your name>"),
	];
	return lines.join("\n");
}

export function buildMailto(f, extra) {
	const params = `subject=${encodeURIComponent(buildSubject(f, extra))}&body=${encodeURIComponent(buildBody(f, extra))}`;
	return `mailto:${CONTACT_EMAIL}?${params}`;
}

export function validate(f) {
	const errors = {};
	if (!f.name.trim()) errors.name = "Please enter your name.";
	if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) errors.email = "Please enter a valid e-mail address.";
	if (!f.field.trim()) errors.field = "Please enter your field of study.";
	if (!f.path) errors.path = "Pick how you'd like to start.";
	if (f.path === "extend" && !f.paper) errors.paper = "Pick the paper you'd like to extend.";
	if (!f.type && f.path !== "assistant") errors.type = "Pick a type of work.";
	if (f.courseChips.length === 0 && !f.courses.trim()) errors.courses = "Pick or list at least one course.";
	return errors;
}
