export const resumeTemplates = Object.freeze([
  {id: "modern", name: "Modern", description: "Clean color accents and a prominent name."},
  {id: "classic", name: "Classic", description: "Traditional centered heading and formal section dividers."},
  {id: "compact", name: "Compact", description: "Space-conscious layout for a concise resume."}
]);

const templateIds = new Set(resumeTemplates.map(({id}) => id));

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
  const template = templateIds.has(input.template) ? input.template : "modern";
  const text = (value) => String(value ?? "").trim();
  const data = {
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
  data.contact = [data.email, data.phone, data.location].filter(Boolean).join("  ·  ");
  data.sections = [
    {title: "Professional summary", entries: entries(data.summary, /\n\s*\n/u)},
    {title: "Experience", entries: data.experience},
    {title: "Education", entries: data.education},
    {title: "Skills", entries: data.skills.length ? [data.skills] : []}
  ].filter((section) => section.entries.length);
  return data;
}
