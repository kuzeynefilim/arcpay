// Live examples on the home card. Each click opens a fresh, payable testnet invoice.
(() => {
  const card = document.querySelector(".preview");
  if (!card) return;
  const TO = "0x5Dc7FfA43fEAfd267755FE5711DD00506d425cE6";
  const examples = [["Design", "1", "Design Work"], ["Coffee", "0.5", "Coffee Order"], ["Freelance", "2", "Freelance Task"]];
  Object.assign(TR, { "Live demo":"Canlı demo", "Design":"Tasarım", "Coffee":"Kahve", "Freelance":"Serbest iş", "Design Work":"Tasarım İşi", "Coffee Order":"Kahve Siparişi", "Freelance Task":"Serbest Çalışma", "Try The Demo":"Demoyu Dene", "Pays real test USDC to the ArcPay demo wallet.":"ArcPay demo cüzdanına gerçek test USDC gönderir." });
  const make = (tag, text) => { const e = document.createElement(tag); e.textContent = text || ""; return e; };
  const picks = make("div"); picks.className = "picks";
  const amount = make("strong"), memo = make("p"), tag = make("span", "Arc Testnet"), go = make("a", "Try The Demo"), note = make("p", "Pays real test USDC to the ArcPay demo wallet.");
  go.className = "go";
  let current = 0;
  const select = i => {
    current = i;
    const [, value, text] = examples[i];
    amount.textContent = Number(value).toFixed(2) + " USDC";
    memo.replaceChildren(text);
    go.href = "?" + new URLSearchParams({ to: TO, amount: value, memo: text });
    [...picks.children].forEach((b, n) => b.setAttribute("aria-pressed", n === i));
    translate(memo);
    picks.style.setProperty("--i", i);
    // soft fade-and-rise, handled by the compositor
    [amount, memo].forEach((el, n) => el.animate?.([{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], { duration: 400, delay: n * 60, easing: "cubic-bezier(.22,1,.36,1)", fill: "backwards" }));
  };
  examples.forEach(([name], i) => { const b = make("button", name); b.type = "button"; b.onclick = () => select(i); picks.append(b); });
  // a new invoice id for every visit, so the demo can always be paid
  go.onclick = () => {
    const [, value, text] = examples[current];
    go.href = "?" + new URLSearchParams({ to: TO, amount: value, id: "demo-" + ethers.hexlify(ethers.randomBytes(6)), memo: text });
  };
  card.removeAttribute("aria-hidden");
  card.replaceChildren(make("small", "Live demo"), picks, amount, memo, tag, go, note);
  select(0);
  translate(card);
})();
