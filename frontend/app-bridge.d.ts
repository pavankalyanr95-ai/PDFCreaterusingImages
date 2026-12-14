interface Window {
  KaiApp: { openTool(tabId: string): void };
  KaiNavigation: { navigate(path: string, options?: { replace?: boolean }): void };
  KaiWorkspace: { renderRoute(): void };
  closeCamera(): void;
  selectPdfTool(feature: string): void;
  showPdfToolHome(): void;
}
