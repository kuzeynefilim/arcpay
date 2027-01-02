// Language menu, lively demo card and translations for the new developer section.
(() => {
  // [en, tr, es, fr, de, ru, zh]
  const rows = [
    ["Accept USDC on your own website","Kendi sitende USDC kabul et","Acepta USDC en tu web","Acceptez des USDC sur votre site","Akzeptiere USDC auf deiner Website","Принимайте USDC на своём сайте","在自己的网站收取 USDC"],
    ["Add the Button","Düğmeyi Ekle","Añade el Botón","Ajoutez le Bouton","Button Einbauen","Добавьте кнопку","添加按钮"],
    ["Place Pay with ArcPay on your order page, no server needed","Pay with ArcPay düğmesini sipariş sayfana koy, sunucu gerekmez","Pon Pay with ArcPay en tu página de pedido, sin servidor","Placez Pay with ArcPay sur votre page de commande, sans serveur","Setze Pay with ArcPay auf deine Bestellseite, ohne Server","Разместите Pay with ArcPay на странице заказа без сервера","在订单页放置 Pay with ArcPay，无需服务器"],
    ["Customer Pays","Müşteri Öder","El Cliente Paga","Le Client Paie","Kunde Bezahlt","Клиент платит","客户付款"],
    ["Your buyer approves the payment in their own wallet","Alıcı ödemeyi kendi cüzdanında onaylar","El comprador aprueba el pago en su cartera","L’acheteur approuve le paiement dans son wallet","Der Käufer bestätigt in der eigenen Wallet","Покупатель подтверждает платёж в своём кошельке","买家在自己的钱包中确认付款"],
    ["Get Confirmation","Onayı Al","Recibe la Confirmación","Recevez la Confirmation","Bestätigung Erhalten","Получите подтверждение","获得确认"],
    ["The page is told once the payment is verified on Arc","Ödeme Arc'ta doğrulanınca sayfaya bildirilir","La página recibe aviso cuando Arc verifica el pago","La page est avertie une fois le paiement vérifié sur Arc","Die Seite wird informiert, sobald Arc die Zahlung bestätigt","Страница получает сигнал после проверки платежа в Arc","付款在 Arc 上验证后通知页面"],
    ["Read the developer guide","Geliştirici rehberini oku","Leer la guía","Lire le guide","Anleitung lesen","Читать руководство","阅读开发指南"],
    ["See the checkout demo","Ödeme demosunu gör","Ver la demo de pago","Voir la démo de paiement","Checkout-Demo ansehen","Демо оплаты","查看结账演示"],
    ["Try It Live","Canlı Dene","Pruébalo en Vivo","Essayez en Direct","Live Ausprobieren","Попробуйте вживую","在线体验"]
  ];
  rows.forEach(([en, tr, es, fr, de, ru, zh]) => { TR[en] = tr; [["es",es],["fr",fr],["de",de],["ru",ru],["zh",zh]].forEach(([c, v]) => LANGS[c][en] = v); });

  // language menu, driven by the hidden select
  const select = $("#lang");
  const names = { en: "English", tr: "Türkçe", es: "Español", fr: "Français", de: "Deutsch", ru: "Русский", zh: "中文" };
  const button = document.createElement("button");
  button.type = "button"; button.className = "lang-btn"; button.setAttribute("aria-haspopup", "true");
  const menu = document.createElement("div");
  menu.className = "lang-menu"; menu.hidden = true;
  const sync = () => {
    button.textContent = "🌐 " + select.value.toUpperCase() + " ▾";
    [...menu.children].forEach(b => b.setAttribute("aria-pressed", b.dataset.code === select.value));
  };
  const close = () => { menu.hidden = true; button.setAttribute("aria-expanded", "false"); };
  Object.entries(names).forEach(([code, name]) => {
    const b = document.createElement("button");
    b.type = "button"; b.textContent = name; b.dataset.code = code;
    b.onclick = () => { select.value = code; select.dispatchEvent(new Event("change")); close(); };
    menu.append(b);
  });
  button.onclick = e => {
    e.stopPropagation();
    if (!menu.hidden) return close();
    menu.hidden = false; button.setAttribute("aria-expanded", "true");
    const r = button.getBoundingClientRect();
    menu.style.top = r.bottom + 8 + "px";
    menu.style.left = Math.max(8, Math.min(innerWidth - menu.offsetWidth - 8, r.right - menu.offsetWidth)) + "px";
  };
  select.className = "sr-only";
  select.addEventListener("change", sync);
  select.before(button);
  document.body.append(menu);
  addEventListener("click", close);
  addEventListener("scroll", close, { passive: true });
  addEventListener("keydown", e => { if (e.key === "Escape") close(); });
  sync();

  // demo card: rotate the examples until the visitor touches it
  const card = document.querySelector(".preview");
  if (card) {
    const small = card.querySelector("small");
    small.textContent = "Try It Live";
    const picks = card.querySelectorAll(".picks button");
    let i = 0, timer = setInterval(() => { if (!document.hidden) picks[i = (i + 1) % picks.length].click(); }, 3500);
    const stop = () => clearInterval(timer);
    card.addEventListener("pointerdown", stop);
    card.addEventListener("focusin", stop);
  }
  translate();
})();

// Background: ArcPay's own gold-rimmed coins as sharp vector art.
(() => {
  const ridges = Array.from({ length: 60 }, (_, i) => `<path d="M100 7v7" transform="rotate(${i * 6} 100 100)"/>`).join("");
  const stops = (id, list) => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">${list.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join("")}</linearGradient>`;
  const defs = `<svg width="0" height="0" style="position:absolute"><defs>${stops("gold", [[0, "#fff6c9"], [.3, "#ffcf3f"], [.55, "#e29a0c"], [.75, "#ffe47a"], [1, "#c57f05"]])}${stops("side", [[0, "#d99410"], [1, "#7a4a00"]])}${stops("blue", [[0, "#5ba2ff"], [.5, "#2468f2"], [1, "#12329e"]])}</defs></svg>`;
  const coin = `<svg viewBox="0 0 216 216"><circle cx="112" cy="112" r="96" fill="url(#side)"/><circle cx="106" cy="106" r="96" fill="url(#side)"/><circle cx="100" cy="100" r="96" fill="url(#gold)"/><g stroke="#a86b00" stroke-width="2.5" opacity=".55">${ridges}</g><circle cx="100" cy="100" r="80" fill="#a86b00"/><circle cx="101.5" cy="101.5" r="76" fill="url(#blue)"/><circle cx="101.5" cy="101.5" r="64" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="3"/><text x="101" y="130" text-anchor="middle" font-family="Sora,system-ui,sans-serif" font-weight="800" font-size="84" fill="#fff">$</text><path d="M38 78A68 68 0 0 1 108 32" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="7" stroke-linecap="round"/></svg>`;
  const bg = document.createElement("div");
  bg.className = "coins";
  bg.setAttribute("aria-hidden", "true");
  bg.innerHTML = defs + `<i>${coin}</i>`.repeat(6);
  document.body.prepend(bg);
})();
