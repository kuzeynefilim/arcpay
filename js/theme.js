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

// Slow, eased scrolling for the header menu (works where CSS smooth scrolling does not).
(() => {
  let frame = 0;
  const stop = () => cancelAnimationFrame(frame);
  ["touchstart", "wheel"].forEach(e => addEventListener(e, stop, { passive: true }));
  document.querySelector("header nav")?.addEventListener("click", ev => {
    const link = ev.target.closest('a[href^="#"]');
    const target = link && document.querySelector(link.getAttribute("href"));
    if (!target) return;
    ev.preventDefault();
    stop();
    history.replaceState(null, "", location.pathname + location.search);
    const from = scrollY;
    const max = document.documentElement.scrollHeight - innerHeight;
    const to = Math.max(0, Math.min(max, from + target.getBoundingClientRect().top - 16));
    let start;
    const step = now => {
      start ??= now;
      const t = Math.min(1, (now - start) / 1200);
      scrollTo(0, from + (to - from) * (t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2));
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  });
})();

// Remove a section name left in the address bar by an older link.
if (["#top", "#why", "#how", "#faq"].includes(location.hash)) history.replaceState(null, "", location.pathname + location.search);
