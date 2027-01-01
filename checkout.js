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
    if (o.successUrl) {
      var s = new URL(o.successUrl, location.href);
      if (s.protocol !== "https:") throw new Error("ArcPay: successUrl must use https");
      u.searchParams.set("success", s.href);
    }
    return u.href;
  }

  // Browser callback for the user interface only. Verify on your server before shipping anything.
  function watch(a, o) {
    a.addEventListener("click", function (ev) {
      var u = new URL(a.href);
      u.searchParams.set("origin", location.origin);
      var popup = window.open(u.href, "_blank");
      if (!popup) { a.href = u.href; return; } // blocked: continue in this tab
      ev.preventDefault();
      window.addEventListener("message", function done(m) {
        var d = m.data;
        if (m.origin !== new URL(base).origin || m.source !== popup || !d || d.type !== "arcpay:success") return;
        if (d.invoice !== o.invoice || !/^0x[0-9a-fA-F]{64}$/.test(d.txHash)) return;
        window.removeEventListener("message", done);
        var result = { invoice: d.invoice, txHash: d.txHash, alreadyPaid: !!d.alreadyPaid };
        a.dispatchEvent(new CustomEvent("arcpay:success", { bubbles: true, detail: result }));
        if (o.onSuccess) o.onSuccess(result);
        if (o.successUrl) {
          var next = new URL(o.successUrl, location.href);
          next.searchParams.set("invoice", result.invoice);
          next.searchParams.set("tx", result.txHash);
          location.assign(next.href);
        }
      });
    });
  }

  function button(el, o) {
    var a = el.tagName === "A" ? el : el.appendChild(document.createElement("a"));
    a.href = url(o);
    if (o.newTab) { a.target = "_blank"; a.rel = "noopener"; }
    if (!a.textContent.trim()) a.textContent = o.label || "Pay with ArcPay";
    a.style.cssText = "display:inline-block;padding:12px 20px;border-radius:12px;background:#14161c;color:#fff;font:600 15px system-ui,sans-serif;text-decoration:none";
    if (o.onSuccess || o.successUrl || o.events) watch(a, o);
    return a;
  }

  window.ArcPay = { url: url, button: button };
  document.querySelectorAll("[data-arcpay]").forEach(function (el) {
    var d = el.dataset;
    try {
      button(el, { to: d.to, amount: d.amount, invoice: d.invoice, description: d.description, merchant: d.merchant, label: d.label, newTab: "newTab" in d, successUrl: d.successUrl, events: "events" in d });
    } catch (e) { console.error(e.message); }
  });
})();
