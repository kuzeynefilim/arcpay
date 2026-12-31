// Due dates, receipt sharing, CSV export and Turkish for dynamic text.
Object.assign(TR, {
  "Due date (optional)":"Son ödeme tarihi (isteğe bağlı)","Share receipt":"Makbuzu paylaş","Export CSV":"CSV indir","Overdue":"Süresi geçti",
  "Checking on-chain…":"Zincirden kontrol ediliyor…","Checking…":"Kontrol ediliyor…","Transaction not found yet.":"İşlem henüz bulunamadı.",
  "No successful USDC transfer in this transaction.":"Bu işlemde başarılı bir USDC transferi yok.","Verified on Arc Testnet: view on explorer":"Arc Testnet'te doğrulandı: explorer'da gör",
  "Could not read the chain. Try again.":"Zincir okunamadı. Tekrar dene.","Could not check right now. Try again.":"Şu an kontrol edilemedi. Tekrar dene.","Could not check right now.":"Şu an kontrol edilemedi.",
  "No matching payment yet.":"Henüz eşleşen ödeme yok.","Paid (confirmed by the invoice contract).":"Ödendi (fatura kontratı onayladı).","Not paid through the invoice contract yet.":"Fatura kontratı üzerinden henüz ödenmedi.",
  "This invoice is already paid.":"Bu fatura zaten ödenmiş.","Not enough USDC on Arc Testnet.":"Arc Testnet'te yeterli USDC yok.",
  "Step 1 of 2: approve USDC.":"Adım 1/2: USDC iznini onayla.","Step 2 of 2: confirm the payment.":"Adım 2/2: ödemeyi onayla.","Invoice paid.":"Fatura ödendi.","Open receipt":"Makbuzu aç",
  "Step 1 of 3: approve USDC.":"Adım 1/3: USDC iznini onayla.","Step 2 of 3: confirm the transfer.":"Adım 2/3: transferi onayla.","Confirm the final step on Arc.":"Arc'ta son adımı onayla.","USDC arrived on Arc.":"USDC Arc'a ulaştı.",
  "Sent":"Giden","View transaction":"İşlemi gör","Receipt":"Makbuz"
});
RULES.push(
  [/^([\d.]+|USDC) (?:USDC )?to (0x\w+)(.*)$/, m => (m[1] === "USDC" ? "USDC" : m[1] + " USDC") + " → " + m[2] + m[3].replace("Note:", "Not:").replace("Due:", "Son ödeme:")],
  [/^([\d.]+ USDC) from (0x\w+) to (0x\w+)(.*)$/, m => m[1] + " · Gönderen: " + m[2] + " · Alıcı: " + m[3] + m[4]],
  [/^Sent ([\d.]+) USDC\.$/, m => m[1] + " USDC gönderildi."]
);
for (const id of ["#invoice", "#cstat"]) new MutationObserver(translate).observe($(id), { childList: true, subtree: true });

$("#memo").closest("label").insertAdjacentHTML("afterend", '<label>Due date (optional)<input id="due" type="date"></label>');
const due = params.get("due");
if (due && /^\d{4}-\d\d-\d\d$/.test(due) && params.get("to") && !params.get("tx")) $("#ibody").textContent += " · Due: " + due;

const share = document.createElement("button");
share.type = "button"; share.textContent = "Share receipt";
share.onclick = async () => {
  try { if (navigator.share) await navigator.share({ title: "ArcPay receipt", url: location.href }); else await copy(location.href); }
  catch (e) { if (e.name !== "AbortError") copy(location.href); }
};
if (params.get("tx")) $("#invoice").append(share);

const exp = document.createElement("button");
exp.type = "button"; exp.textContent = "Export CSV";
exp.onclick = () => {
  // Leading = + - @ would run as a formula in spreadsheets.
  const cell = v => '"' + String(v || "").replace(/^[=+\-@\t\r]/, "'$&").replace(/"/g, '""') + '"';
  const rows = [["amount", "memo", "due", "link"], ...store.get(invKey(), []).map(i => [i.amount, i.memo, new URL(i.href).searchParams.get("due"), i.href])];
  const text = rows.map(r => r.map(cell).join(",")).join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob(["\ufeff" + text], { type: "text/csv" }));
  a.download = "arcpay-invoices.csv";
  document.body.append(a); a.click(); a.remove();
};
$("#invoices").before(exp);
translate();
Object.assign(TR, { "Example request":"Örnek istek", "Design work · Invoice #12":"Tasarım işi · Fatura #12" });
translate();
