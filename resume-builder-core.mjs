export const resumeTemplates = Object.freeze([
  {
    id: "classic-professional",
    name: "Classic Professional",
    category: "ATS-oriented",
    description: "Centered name, restrained dividers and a single-column reading order.",
    accent: "#252525",
    layout: "single"
  },
  {
    id: "modern-emerald",
    name: "Modern Emerald",
    category: "Modern",
    description: "Emerald sidebar, compact contact details and clear experience hierarchy.",
    accent: "#167d67",
    layout: "sidebar"
  },
  {
    id: "executive-navy",
    name: "Executive Navy",
    category: "Executive",
    description: "Navy profile column with a formal executive content area.",
    accent: "#263c5c",
    layout: "sidebar"
  },
  {
    id: "technical-specialist",
    name: "Technical Specialist",
    category: "Technical",
    description: "Teal-accented two-column format for technical experience and skills.",
    accent: "#087e83",
    layout: "technical"
  },
  {
    id: "elegant-green",
    name: "Elegant Green",
    category: "Professional",
    description: "Soft green profile rail and refined section banners.",
    accent: "#477b55",
    layout: "sidebar"
  },
  {
    id: "creative-portfolio",
    name: "Creative Portfolio",
    category: "Creative",
    description: "Dark masthead and flexible dual-column portfolio layout.",
    accent: "#bb6c42",
    layout: "creative"
  },
  {
    id: "corporate-slate",
    name: "Corporate Slate",
    category: "Corporate",
    description: "Slate profile rail with polished corporate section headings.",
    accent: "#506981",
    layout: "sidebar"
  },
  {
    id: "minimal-blue",
    name: "Minimal Blue",
    category: "Minimal",
    description: "Open white space, crisp blue accents and a compact header.",
    accent: "#2e6e9e",
    layout: "single"
  },
  {
    id: "contemporary-gray",
    name: "Contemporary Gray",
    category: "Modern",
    description: "Soft neutral header and balanced typography for a clean resume.",
    accent: "#59636d",
    layout: "gray"
  },
  {
    id: "executive-infographic",
    name: "Executive Infographic",
    category: "Executive",
    description: "Bold gold accents and a compact two-column executive profile.",
    accent: "#bd8b16",
    layout: "infographic"
  }
]);

const legacyTemplateIds = Object.freeze({
  modern: "modern-emerald",
  classic: "classic-professional",
  compact: "minimal-blue"
});
const templateById = new Map(resumeTemplates.map((template) => [template.id, template]));

export function normalizeResumeTemplate(value) {
  const id = legacyTemplateIds[value] ?? value;
  return templateById.has(id) ? id : resumeTemplates[0].id;
}

export function appendResumePassage(existing, passage, maxLength) {
  const text = passage.trim();
  if (!text) throw new Error("Enter or select some text to add.");
  const combined = existing ? `${existing}\n\n${text}` : text;
  if (combined.length > maxLength) {
    throw new Error(`This section allows ${maxLength.toLocaleString()} characters. Edit or select a shorter passage.`);
  }
  return combined;
}

function entries(value, delimiter = /\n\s*\n/u) {
  return String(value ?? "")
    .split(delimiter)
    .map((entry) => entry.trim())
    .filter(Boolean)
    .map((entry) => entry.split(/\r?\n/u).map((line) => line.trim()).filter(Boolean));
}

export function prepareResume(input = {}) {
  const template = normalizeResumeTemplate(input.template);
  const text = (value) => String(value ?? "").trim();
  const data = {
    ...input,
    template,
    name: text(input.name),
    role: text(input.role),
    email: text(input.email),
    phone: text(input.phone),
    location: text(input.location),
    summary: text(input.summary),
    experience: entries(input.experience),
    education: entries(input.education),
    skills: String(input.skills ?? "").split(/[,\n;]/u).map((skill) => skill.trim()).filter(Boolean)
  };
  data.contactItems = [data.email, data.phone, data.location, text(input.linkedIn), text(input.github)].filter(Boolean);
  data.contact = data.contactItems.join("  ·  ");
  data.sections = [
    {id: "summary", title: "Professional summary", entries: entries(data.summary, /\n\s*\n/u)},
    {id: "experience", title: "Experience", entries: data.experience},
    {id: "education", title: "Education", entries: data.education},
    {id: "skills", title: "Skills", entries: data.skills.length ? [data.skills] : []},
    {id: "projects", title: "Projects", entries: entries(input.projects)},
    {id: "certifications", title: "Certifications", entries: entries(input.certifications)},
    {id: "languages", title: "Languages", entries: entries(input.languages, /[,;\n]/u)},
    {id: "achievements", title: "Achievements & additional information", entries: entries(input.achievements)}
  ].filter((section) => section.entries.length);
  return data;
}

const sectionHeadingPattern = /^(?:professional\s+summary|summary|profile|about\s+me|objective|career\s+objective|work\s+experience|professional\s+experience|experience|employment|education|qualifications|academic\s+background|technical\s+skills|key\s+skills|skills|certifications?|projects?|languages?|achievements?|awards?|publications?|references?)\s*:?$/iu;
const sectionAliases = new Map([
  ["professional summary", "summary"], ["summary", "summary"], ["profile", "summary"],
  ["about me", "summary"], ["objective", "summary"], ["career objective", "summary"],
  ["work experience", "experience"], ["professional experience", "experience"],
  ["experience", "experience"], ["employment", "experience"],
  ["education", "education"], ["qualifications", "education"], ["academic background", "education"],
  ["technical skills", "skills"], ["key skills", "skills"], ["skills", "skills"],
  ["certification", "certifications"], ["certifications", "certifications"],
  ["project", "projects"], ["projects", "projects"], ["language", "languages"],
  ["languages", "languages"], ["achievement", "achievements"], ["achievements", "achievements"],
  ["award", "achievements"], ["awards", "achievements"], ["publication", "achievements"],
  ["publications", "achievements"], ["reference", "achievements"], ["references", "achievements"]
]);

export function parseResumeText(source) {
  const text = String(source ?? "").replace(/\r\n?/gu, "\n");
  const lines = text.split("\n").map((line) => line.trim()).filter(Boolean);
  const sections = {summary: [], experience: [], education: [], skills: [], certifications: [], projects: [], languages: [], achievements: []};
  let activeSection = "";
  const sectionHeads = new Set();
  for (const line of lines) {
    const heading = line.toLocaleLowerCase().replace(/:$/u, "").trim();
    if (sectionHeadingPattern.test(line)) {
      activeSection = sectionAliases.get(heading) ?? "";
      sectionHeads.add(activeSection);
    } else if (activeSection) {
      sections[activeSection].push(line);
    }
  }

  const email = text.match(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/iu)?.[0] ?? "";
  const phone = text.match(/(?:\+\d{1,3}[\s().-]?)?(?:\(?\d{2,4}\)?[\s().-]?)?\d[\d\s().-]{6,}\d/u)?.[0]?.replace(/\s{2,}/gu, " ").trim() ?? "";
  const linkedIn = text.match(/(?:https?:\/\/)?(?:www\.)?linkedin\.com\/[^\s,;]+/iu)?.[0] ?? "";
  const github = text.match(/(?:https?:\/\/)?(?:www\.)?github\.com\/[^\s,;]+/iu)?.[0] ?? "";
  const name = lines.find((line) => line.length <= 90
    && !sectionHeadingPattern.test(line)
    && !line.includes("@")
    && !/\b(?:resume|curriculum vitae|cv)\b/iu.test(line)
    && !/^\+?[\d\s().-]{8,}$/u.test(line)) ?? "";
  const nameIndex = lines.indexOf(name);
  const firstSectionIndex = lines.findIndex((line, index) => index > nameIndex && sectionHeadingPattern.test(line));
  const headerLines = nameIndex >= 0
    ? lines.slice(nameIndex + 1, firstSectionIndex < 0 ? lines.length : firstSectionIndex)
    : [];
  const isContactLine = (line) => line.includes("@")
    || line === phone
    || /(?:linkedin\.com|github\.com)/iu.test(line)
    || /^\+?[\d\s().-]{8,}$/u.test(line);
  const location = headerLines.find((line) => line.includes(",") && !isContactLine(line)) ?? "";
  const role = headerLines.find((line) => !isContactLine(line) && line !== location && line.length <= 100) ?? "";
  const summary = sections.summary.join("\n").trim();
  const mapped = {
    name,
    role,
    email,
    phone,
    location,
    linkedIn,
    github,
    summary,
    experience: sections.experience.join("\n").trim(),
    education: sections.education.join("\n").trim(),
    skills: sections.skills.join(", ").trim(),
    certifications: sections.certifications.join("\n").trim(),
    projects: sections.projects.join("\n").trim(),
    languages: sections.languages.join(", ").trim(),
    achievements: sections.achievements.join("\n").trim()
  };
  const confidence = {
    name: name ? "review" : "missing",
    role: role ? "review" : "missing",
    email: email ? "high" : "missing",
    phone: phone ? "review" : "missing",
    location: location ? "review" : "missing",
    linkedIn: linkedIn ? "high" : "missing",
    github: github ? "high" : "missing",
    summary: summary ? "review" : "missing",
    experience: mapped.experience ? "review" : "missing",
    education: mapped.education ? "review" : "missing",
    skills: mapped.skills ? "review" : "missing",
    certifications: mapped.certifications ? "review" : "missing",
    projects: mapped.projects ? "review" : "missing",
    languages: mapped.languages ? "review" : "missing",
    achievements: mapped.achievements ? "review" : "missing"
  };
  return {fields: mapped, confidence, sectionHeads: Array.from(sectionHeads), sourceText: text};
}
