import type { MouseEvent } from "react";

const tools = [
  {
    tabId: "tab-images",
    icon: "▧",
    iconClass: "all-tools-icon-image",
    title: "Images to PDF",
    description: "Arrange, crop and combine images into a PDF or Word document.",
    category: "CREATE"
  },
  {
    tabId: "tab-word",
    icon: "W",
    iconClass: "all-tools-icon-word",
    title: "Word to PDF",
    description: "Review a Word document, then print it to PDF.",
    category: "CONVERT"
  },
  {
    tabId: "tab-pdf",
    icon: "PDF",
    iconClass: "all-tools-icon-pdf",
    title: "PDF to Word",
    description: "Extract editable text or keep each page's appearance.",
    category: "CONVERT"
  },
  {
    tabId: "tab-word-word",
    icon: "✎",
    iconClass: "all-tools-icon-edit",
    title: "Edit Word",
    description: "Make changes to a .docx and download an edited copy.",
    category: "EDIT"
  },
  {
    tabId: "tab-pdf-tools",
    icon: "PDF",
    iconClass: "all-tools-icon-pdf",
    title: "PDF utilities",
    description: "Merge, split, reorder, rotate, resize and more.",
    category: "ORGANIZE"
  },
  {
    tabId: "tab-text-tools",
    icon: "T",
    iconClass: "all-tools-icon-text",
    title: "Text & voice",
    description: "Write, dictate or transcribe, then export your text.",
    category: "CREATE"
  },
  {
    tabId: "tab-json-compare",
    icon: "{ }",
    iconClass: "all-tools-icon-data",
    title: "Compare JSON",
    description: "Inspect and compare two JSON documents side by side.",
    category: "DEVELOPER"
  },
  {
    tabId: "tab-resume",
    icon: "CV",
    iconClass: "all-tools-icon-edit",
    title: "Resume builder",
    description: "Create a resume, export PDF or Word, and get optional AI feedback.",
    category: "CREATE"
  }
] as const;

function openTool(event: MouseEvent<HTMLButtonElement>, tabId: string) {
  event.preventDefault();
  window.KaiApp.openTool(tabId);
}

export function ToolCards() {
  return tools.map((tool) => (
    <button
      className="all-tools-card"
      type="button"
      data-open-tool={tool.tabId}
      key={tool.tabId}
      onClick={(event) => openTool(event, tool.tabId)}
    >
      <span className={`all-tools-icon ${tool.iconClass}`} aria-hidden="true">{tool.icon}</span>
      <strong>{tool.title}</strong>
      <span>{tool.description}</span>
      <small>{tool.category}</small>
    </button>
  ));
}
