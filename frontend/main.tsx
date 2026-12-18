import { useLayoutEffect, useRef, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { createRoot } from "react-dom/client";
import { pageRoutes, toolPaths } from "../page-routes.mjs";
import { navigate, useLocation } from "./navigation";
import { ToolCards, tools } from "./ToolCards";

const toolRoot = document.getElementById("react-tool-cards-root");
const workspaceRoot = document.getElementById("workspace-router-root");
const pageFile = workspaceRoot ? "studio.html" : "index.html";

function handleLink(event: MouseEvent) {
  if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
  if (!(link instanceof HTMLAnchorElement) || link.target || link.hasAttribute("download")) return;
  if (link.closest('[contenteditable="true"]') || link.hash) return;
  const url = new URL(link.href);
  if (url.origin !== location.origin || pageRoutes.get(url.pathname) !== pageFile) return;
  event.preventDefault();
  navigate(link.href);
}

function WorkspaceRouter() {
  const href = useLocation();
  useLayoutEffect(() => window.KaiWorkspace.renderRoute(), [href]);
  return null;
}

function openAdjacentTab(event: KeyboardEvent<HTMLAnchorElement>, index: number) {
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
  event.preventDefault();
  const direction = event.key === "ArrowRight" ? 1 : -1;
  const next = tools[(index + direction + tools.length) % tools.length];
  navigate(toolPaths[next.tabId]);
  document.getElementById(next.tabId)?.focus();
}

function ToolRouter() {
  const url = new URL(useLocation());
  const legacyRoot = url.pathname === "/" || url.pathname === "/index.html";
  const legacyTool = legacyRoot && tools.find(tool => "#" + tool.tabId === url.hash);
  const legacyImagePath = url.pathname === "/tools/images-to-pdf";
  const path = legacyTool ? toolPaths[legacyTool.tabId]
    : legacyImagePath ? toolPaths["tab-images"] : url.pathname;
  const tool = tools.find(item => toolPaths[item.tabId] === path)
    ?? (path.startsWith(toolPaths["tab-pdf-tools"] + "/") ? tools.find(item => item.tabId === "tab-pdf-tools") : undefined);
  const feature = tool?.tabId === "tab-pdf-tools" ? path.split("/")[3] : undefined;
  const previousPath = useRef<string>(undefined);
  const lastPdfFeature = useRef<string>(undefined);
  const tabs = document.querySelector<HTMLElement>(".tool-tabs")!;

  useLayoutEffect(() => {
    if (legacyTool || url.pathname === "/index.html" || legacyImagePath) {
      const hash = legacyTool ? "" : url.hash;
      navigate((legacyTool || legacyImagePath ? path : "/") + url.search + hash, { replace: true });
    }
    document.getElementById("tool-home")!.hidden = Boolean(tool);
    tabs.hidden = !tool;
    for (const item of tools) document.getElementById(item.panel)!.hidden = item !== tool;
    if (tool?.tabId !== "tab-images") window.closeCamera();

    // Editors keep their in-memory documents while React changes the active page.
    if (feature && feature !== lastPdfFeature.current) {
      window.selectPdfTool(feature);
      lastPdfFeature.current = feature;
    } else if (tool?.tabId === "tab-pdf-tools" && !feature) {
      window.showPdfToolHome();
      lastPdfFeature.current = undefined;
    }
    const title = feature ? document.getElementById("pdf-feature-title")!.textContent : tool?.title;
    document.title = title ? title + " · KAI Studio" : "KAI Studio — Document Tools";
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')!;
    canonical.href = new URL(tool ? path : "/", canonical.href).href;

    if (previousPath.current && previousPath.current !== path) {
      let focus = document.getElementById(feature ? "pdf-feature-title" : tool?.tabId ?? "tool-home-title");
      if (!feature && tool?.tabId === "tab-pdf-tools" && previousPath.current.startsWith(path + "/")) {
        focus = document.querySelector('[data-pdf-tool="' + previousPath.current.split("/")[3] + '"]');
      }
      focus?.focus();
      if (!tool) window.scrollTo(0, 0);
    }
    previousPath.current = path;
  }, [path, legacyTool, url.pathname, url.search, url.hash, tool, feature, tabs]);

  return <>
    <ToolCards />
    {createPortal(tools.map((item, index) => (
      <a key={item.tabId} id={item.tabId} className={"tool-tab" + (item === tool ? " is-active" : "")}
        role="tab" aria-selected={item === tool} aria-controls={item.panel} tabIndex={item === tool ? 0 : -1}
        href={toolPaths[item.tabId]} onKeyDown={event => openAdjacentTab(event, index)}>
        {"tabLabel" in item ? item.tabLabel : item.title}
      </a>
    )), tabs)}
  </>;
}

window.KaiNavigation = { navigate };
window.KaiApp = Object.freeze({
  openTool(tabId: string) {
    const tool = tools.find(item => item.tabId === tabId);
    if (!tool) throw new Error("Unknown tool selection: " + tabId);
    navigate(toolPaths[tool.tabId]);
  }
});

document.addEventListener("click", handleLink);
if (toolRoot) createRoot(toolRoot).render(<ToolRouter />);
if (workspaceRoot) createRoot(workspaceRoot).render(<WorkspaceRouter />);
