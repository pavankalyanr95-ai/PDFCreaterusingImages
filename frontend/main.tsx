import { createRoot } from "react-dom/client";
import { ToolCards } from "./ToolCards";

const rootElement = document.querySelector<HTMLElement>("#react-tool-cards-root");
if (!rootElement) throw new Error("The React tool-card root is missing from the page.");

createRoot(rootElement).render(<ToolCards />);
