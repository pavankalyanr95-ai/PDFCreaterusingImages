(() => {
  const preference = window.matchMedia("(prefers-color-scheme: dark)");
  let selected;
  try { selected = localStorage.getItem("kai-theme"); } catch { /* Storage may be unavailable. */ }
  function apply() {
    const theme = selected === "light" || selected === "dark" ? selected : preference.matches ? "dark" : "light";
    document.documentElement.dataset.theme = theme;
    document.querySelectorAll("[data-theme-toggle]").forEach((button) => {
      button.textContent = theme === "dark" ? "Light mode" : "Dark mode";
    });
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#161620" : "#f5f5fa");
  }
  apply();
  preference.addEventListener("change", apply);
  window.addEventListener("storage", (event) => {
    if (event.key === "kai-theme") { selected = event.newValue; apply(); }
  });
  document.addEventListener("DOMContentLoaded", () => {
    apply();
    document.querySelectorAll("[data-theme-toggle]").forEach((button) => button.addEventListener("click", () => {
      selected = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      try { localStorage.setItem("kai-theme", selected); } catch { /* Apply the choice for this page. */ }
      apply();
    }));
  });
})();
