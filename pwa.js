"use strict";

const installAppButton = document.querySelector("#install-app");
const installHelp = document.querySelector("#install-help");
let installPrompt;

const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent)
  || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const isStandalone = window.matchMedia("(display-mode: standalone)").matches
  || navigator.standalone === true;

if ("serviceWorker" in navigator && window.isSecureContext) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js").catch((error) => {
      console.error("Could not register the KAI offline app shell.", error);
    });
  });
}

if (isIos && !isStandalone) {
  installAppButton.hidden = false;
  installAppButton.addEventListener("click", () => {
    installHelp.hidden = false;
    installHelp.textContent = "To install KAI, tap Share in Safari, then choose Add to Home Screen.";
  });
}

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  installPrompt = event;
  installAppButton.hidden = false;
  installAppButton.addEventListener("click", installKAI, { once: true });
});

window.addEventListener("appinstalled", () => {
  installPrompt = undefined;
  installAppButton.hidden = true;
  installHelp.hidden = false;
  installHelp.textContent = "KAI was added to your device.";
});

async function installKAI() {
  if (!installPrompt) return;
  await installPrompt.prompt();
  const { outcome } = await installPrompt.userChoice;
  installPrompt = undefined;
  if (outcome === "accepted") installAppButton.hidden = true;
  else installAppButton.addEventListener("click", installKAI, { once: true });
}
