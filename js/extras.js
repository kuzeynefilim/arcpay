// My invoices, history, session and language.
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};
const TR = {
  "Home":"Ana Sayfa","Why":"Neden","Guide":"Rehber","Network":"Ağ","FAQ":"SSS",
  "Connect Wallet":"Cüzdan Bağla","Pay anyone in USDC, instantly.":"Herkese anında USDC ile öde.",
  "Connect MetaMask or any EVM wallet to see your balance, send payments, and receive USDC.":"Bakiyeni görmek, ödeme göndermek ve almak için MetaMask veya başka bir EVM cüzdanı bağla.",
  "Testnet only. No real funds are used.":"Yalnızca test ağı. Gerçek para kullanılmaz.",
  "Why ArcPay?":"Neden ArcPay?","How It Works":"Nasıl Çalışır","Questions":"Sorular",
  "Send":"Gönder","Receive":"Al","Send USDC":"USDC Gönder","Refresh":"Yenile",
  "Recipient address":"Alıcı adresi","Amount (USDC)":"Tutar (USDC)","Amount to request (optional)":"İstenen tutar (isteğe bağlı)","Note (optional)":"Not (isteğe bağlı)",
  "Copy address":"Adresi kopyala","Create payment link + QR":"Ödeme linki + QR oluştur",
  "Balance on Arc Testnet":"Arc Testnet bakiyesi","Payment request":"Ödeme isteği","Payment receipt":"Ödeme makbuzu",
  "Check payment status":"Ödeme durumunu kontrol et","Pay invoice":"Faturayı öde",
  "My invoices":"Faturalarım","History":"İşlem Geçmişi","Load history":"Geçmişi yükle","Disconnect":"Çıkış yap",
  "No invoices yet.":"Henüz fatura yok.","Paid":"Ödendi","Waiting":"Bekliyor","Unknown":"Bilinmiyor","Open":"Aç","Sent":"Giden","Received":"Gelen",
  "No transfers found.":"Transfer bulunamadı.","Could not load history. Use View history.":"Geçmiş yüklenemedi. Explorer linkini kullan.","Loading…":"Yükleniyor…",
  "Request cancelled in wallet.":"İşlem cüzdanda iptal edildi.","Enter a valid recipient address.":"Geçerli bir alıcı adresi gir.",
  "Confirm the payment in your wallet.":"Ödemeyi cüzdanında onayla.","Sending…":"Gönderiliyor…","Copied.":"Kopyalandı.",
  "Enter a valid amount.":"Geçerli bir tutar gir.","Privacy":"Gizlilik","Risk":"Risk"
};
let lang = store.get("arcpay-lang", "en");
const RULES = [];
const LANGS = {};
const look = k => { if (lang !== "tr") return LANGS[lang]?.[k]; if (Object.hasOwn(TR, k)) return TR[k]; for (const [re, f] of RULES) { const m = k.match(re); if (m) return f(m); } };
const tr = t => (lang !== "en" && look(t)) || t;
const originals = new Map();
function translate(root) {
  const walk = document.createTreeWalker(root instanceof Element ? root : document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = walk.nextNode());) {
    if (n.parentElement.closest("script,#msg")) continue;
    const rec = originals.get(n);
    const en = rec && n.nodeValue === rec.out ? rec.en : n.nodeValue;
    const key = en.trim();
    const found = lang !== "en" && key && look(key);
    const out = found ? en.replace(key, found) : en;
    if (!found && !rec) continue;
    originals.set(n, { en, out });
    if (n.nodeValue !== out) n.nodeValue = out;
  }
  document.documentElement.lang = lang;
  $("#lang").value = lang;
}
const el = (tag, text, cls) => { const e = document.createElement(tag); e.textContent = text || ""; if (cls) e.className = cls; return e; };

const picker = el("select");
picker.id = "lang"; picker.setAttribute("aria-label", "Language");
for (const [code, name] of [["en","EN"],["tr","TR"],["es","ES"],["fr","FR"],["de","DE"],["ru","RU"],["zh","中文"]]) picker.append(new Option(name, code));
picker.onchange = () => { lang = picker.value; store.set("arcpay-lang", lang); translate(); };
$("header nav").append(picker);
$("#app").insertAdjacentHTML("beforeend", '<section class="card full"><h2>My invoices</h2><ul id="invoices"></ul></section><section class="card full"><h2>History</h2><button id="hload" type="button">Load history</button><ul id="hlist"></ul></section>');
$("#refresh").after(" ", Object.assign(el("button", "Disconnect"), { type: "button", onclick() { store.set("arcpay-off", true); show(null); say(""); } }));

const invKey = () => "arcpay-invoices-" + account;
function saveInvoice(href) {
  const q = new URL(href).searchParams;
  store.set(invKey(), [{ href, id: q.get("id"), to: q.get("to"), amount: q.get("amount"), memo: q.get("memo"), due: q.get("due") }, ...store.get(invKey(), [])].slice(0, 10));
  renderInvoices();
}
async function renderInvoices() {
  const list = $("#invoices"), items = store.get(invKey(), []);
  list.replaceChildren(...(items.length ? [] : [el("li", tr("No invoices yet."))]));
  for (const i of items) {
    const late = i.due && new Date(i.due + "T23:59:59") < new Date();
    const state = el("b", tr(!i.amount || !i.id ? "Unknown" : late ? "Overdue" : "Waiting"));
    const open = el("a", tr("Open")); open.href = i.href;
    const li = el("li"); li.append((i.amount || "?") + " USDC " + (i.memo || "") + " · ", state, " · ", open); list.append(li);
    if (!i.amount || !i.id || !ethers.isAddress(INVOICE_CONTRACT)) continue;
    try {
      const c = new ethers.Contract(INVOICE_CONTRACT, ["function paid(bytes32) view returns (bool)", "function key(bytes32,address,uint256) pure returns (bytes32)"], rpc);
      if (await c.paid(await c.key(ethers.id(i.id), i.to, ethers.parseUnits(i.amount, 6)))) state.textContent = tr("Paid");
    } catch (e) { state.textContent = tr("Unknown"); }
  }
}
$("#hload").onclick = async () => {
  const list = $("#hlist"); list.replaceChildren(el("li", tr("Loading…")));
  try {
    const j = await (await fetch(NET.blockExplorerUrls[0] + "/api?module=account&action=tokentx&sort=desc&page=1&offset=10&contractaddress=" + USDC + "&address=" + account)).json();
    if (!Array.isArray(j.result)) throw new Error();
    list.replaceChildren(...(j.result.length ? j.result.map(t => {
      const out = t.from.toLowerCase() === account.toLowerCase();
      const a = el("a", tr(out ? "Sent" : "Received") + " " + ethers.formatUnits(t.value, 6) + " USDC · " + new Date(t.timeStamp * 1000).toLocaleString());
      a.href = "?tx=" + t.hash; const li = el("li"); li.append(a); return li;
    }) : [el("li", tr("No transfers found."))]));
  } catch (e) { list.replaceChildren(el("li", tr("Could not load history. Use View history."))); }
};

const baseShow = show;
show = a => { baseShow(a); if (a) { store.set("arcpay-off", false); renderInvoices(); } $("#hlist").replaceChildren(); translate(); };
translate();
new MutationObserver(translate).observe($("#invoice"), { childList: true });
if (window.ethereum && !store.get("arcpay-off", false))
  ethereum.request({ method: "eth_accounts" }).then(([a]) => { if (a) { show(a); refresh().catch(fail); } }).catch(() => {});
