import { useSyncExternalStore } from "react";

const routeChange = "kai:navigate";

export function navigate(path: string, { replace = false } = {}) {
  const url = new URL(path, location.origin);
  if (url.origin !== location.origin || url.href === location.href) return;
  if (replace) history.replaceState(history.state, "", url);
  else history.pushState(null, "", url);
  window.dispatchEvent(new Event(routeChange));
}

function subscribe(onChange: () => void) {
  for (const event of [routeChange, "popstate", "hashchange"]) window.addEventListener(event, onChange);
  return () => {
    for (const event of [routeChange, "popstate", "hashchange"]) window.removeEventListener(event, onChange);
  };
}

export function useLocation() {
  return useSyncExternalStore(subscribe, () => location.href);
}
