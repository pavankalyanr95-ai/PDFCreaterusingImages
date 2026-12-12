"use strict";

// Keep this browser preference separate from any consent later collected by the CMP.
(() => {
  const key = "kai-block-optional-ads";
  const checkbox = document.getElementById("block-ads");
  const status = document.getElementById("ad-privacy-status");

  function sync() {
    checkbox.checked = true;
    checkbox.disabled = true;
    if (navigator.globalPrivacyControl === true) {
      status.textContent = "Your browser has Global Privacy Control enabled. Optional advertising is blocked.";
      return;
    }
    try {
      checkbox.checked = localStorage.getItem(key) !== "false";
      checkbox.disabled = false;
      status.textContent = checkbox.checked
        ? "Optional advertising is blocked on this browser."
        : "The browser preference is off. Advertising is still inactive.";
    } catch {
      status.textContent = "Your browser blocks preference storage. Advertising stays blocked.";
    }
  }

  checkbox.addEventListener("change", () => {
    try {
      localStorage.setItem(key, String(checkbox.checked));
      sync();
    } catch {
      checkbox.checked = true;
      checkbox.disabled = true;
      status.textContent = "Your preference could not be saved. Advertising stays inactive.";
    }
  });
  window.addEventListener("storage", (event) => {
    if (event.key === key || event.key === null) sync();
  });
  sync();
})();
