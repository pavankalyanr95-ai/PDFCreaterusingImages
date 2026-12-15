import { toolPaths } from "../page-routes.mjs";

export const tools = [
  {
    tabId: "tab-images",
    panel: "image-panel",
    icon: "▧",
    iconClass: "all-tools-icon-image",
    title: "Image to Document",
    description: "Convert images to PDF or Word, or extract editable text with OCR.",
    category: "CREATE"
  },
  {
    tabId: "tab-word",
    panel: "word-panel",
    icon: "W",
    iconClass: "all-tools-icon-word",
    title: "Word to PDF",
    description: "Review a Word document, then print it to PDF.",
    category: "CONVERT"
  },
  {
    tabId: "tab-pdf",
    panel: "pdf-panel",
    icon: "PDF",
    iconClass: "all-tools-icon-pdf",
    title: "PDF to Word",
    description: "Extract editable text or keep each page's appearance.",
    category: "CONVERT"
  },
  {
    tabId: "tab-word-word",
    panel: "word-word-panel",
    tabLabel: "Word to Word",
    icon: "✎",
    iconClass: "all-tools-icon-edit",
    title: "Edit Word",
    description: "Make changes to a .docx and download an edited copy.",
    category: "EDIT"
  },
  {
    tabId: "tab-pdf-tools",
    panel: "pdf-tools-panel",
    tabLabel: "PDF Tools",
    icon: "PDF",
    iconClass: "all-tools-icon-pdf",
    title: "PDF utilities",
    description: "Merge, split, reorder, rotate, resize and more.",
    category: "ORGANIZE"
  },
  {
    tabId: "tab-text-tools",
    panel: "text-tools-panel",
    tabLabel: "Text tools",
    icon: "T",
    iconClass: "all-tools-icon-text",
    title: "Text & voice",
    description: "Write, dictate or transcribe, then export your text.",
    category: "CREATE"
  },
  {
    tabId: "tab-json-compare",
    panel: "json-compare-panel",
    tabLabel: "JSON Compare",
    icon: "{ }",
    iconClass: "all-tools-icon-data",
    title: "Compare JSON",
    description: "Inspect and compare two JSON documents side by side.",
    category: "DEVELOPER"
  },
  {
    tabId: "tab-resume",
    panel: "resume-panel",
    icon: "CV",
    iconClass: "all-tools-icon-edit",
    title: "Resume builder",
    description: "Create a resume, export PDF or Word, and get optional AI feedback.",
    category: "CREATE"
  }
] as const;

export function ToolCards() {
  return tools.map((tool) => (
    <a
      className="all-tools-card"
      href={toolPaths[tool.tabId]}
      data-open-tool={tool.tabId}
      key={tool.tabId}
    >
      <span className={`all-tools-icon ${tool.iconClass}`} aria-hidden="true">{tool.icon}</span>
      <strong>{tool.title}</strong>
      <span>{tool.description}</span>
      <small>{tool.category}</small>
    </a>
  ));
}
