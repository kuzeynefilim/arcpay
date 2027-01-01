/* ArcPay Checkout: a "Pay with ArcPay" button. No dependencies, no backend. */
(function () {
  var script = document.currentScript;
  var base = new URL(".", script.src).href;

  function url(o) {
    var amount = String(o.amount || "");
    if (!/^0x[0-9a-fA-F]{40}$/.test(o.to || "") || /^0x0{40}$/.test(o.to)) throw new Error("ArcPay: invalid recipient address");
    if (!/^\d+(\.\d{1,6})?$/.test(amount) || !(Number(amount) > 0)) throw new Error("ArcPay: invalid USDC amount");
    if (!/^[\w.:-]{1,64}$/.test(o.invoice || "")) throw new Error("ArcPay: invoice ID must be 1-64 letters, digits, . : _ or -");
    var u = new URL(base);
    u.searchParams.set("to", o.to);
    u.searchParams.set("amount", amount);
    u.searchParams.set("id", o.invoice);
    if (o.description) u.searchParams.set("memo", String(o.description).slice(0, 80));
    if (o.merchant) u.searchParams.set("merchant", String(o.merchant).slice(0, 40));
    return u.href;
  }

  function button(el, o) {
    var a = el.tagName === "A" ? el : el.appendChild(document.createElement("a"));
    a.href = url(o);
    if (o.newTab) { a.target = "_blank"; a.rel = "noopener"; }
    if (!a.textContent.trim()) a.textContent = o.label || "Pay with ArcPay";
    a.style.cssText = "display:inline-block;padding:12px 20px;border-radius:12px;background:#14161c;color:#fff;font:600 15px system-ui,sans-serif;text-decoration:none";
    return a;
  }

  window.ArcPay = { url: url, button: button };
  document.querySelectorAll("[data-arcpay]").forEach(function (el) {
    var d = el.dataset;
    try {
      button(el, { to: d.to, amount: d.amount, invoice: d.invoice, description: d.description, merchant: d.merchant, label: d.label, newTab: "newTab" in d });
    } catch (e) { console.error(e.message); }
  });
})();
