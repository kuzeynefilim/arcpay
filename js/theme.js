// Night mode. Follows the device until the person chooses.
(() => {
  const root = document.documentElement;
  const dark = matchMedia("(prefers-color-scheme: dark)");
  let choice = null;
  try { choice = localStorage.getItem("arcpay-theme"); } catch (e) {}
  const button = document.createElement("button");
  button.type = "button"; button.id = "theme"; button.setAttribute("aria-label", "Night mode");
  const apply = () => {
    const on = choice ? choice === "dark" : dark.matches;
    root.dataset.theme = on ? "dark" : "light";
    button.textContent = on ? "☀️" : "🌙";
    button.setAttribute("aria-pressed", on);
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", on ? "#0e1016" : "#f6f5f2");
  };
  button.onclick = () => {
    choice = root.dataset.theme === "dark" ? "light" : "dark";
    try { localStorage.setItem("arcpay-theme", choice); } catch (e) {}
    apply();
  };
  document.querySelector("header .connect")?.before(button);
  dark.addEventListener?.("change", apply);
  apply();
})();
