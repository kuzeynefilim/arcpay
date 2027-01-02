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
Object.assign(TR,{"Paid (confirmed by the invoice contract).":"Ödendi (fatura kontratı onayladı).","Unverified: a transfer with a similar amount was found. It does not prove this request was paid.":"Doğrulanmadı: benzer tutarda bir transfer bulundu. Bu isteğin ödendiğini kanıtlamaz.",
 "This transaction failed. No payment was made.":"Bu işlem başarısız. Ödeme yapılmadı.","Verified invoice payment.":"Doğrulanmış fatura ödemesi.","Plain USDC transfer. Not a verified invoice payment.":"Düz USDC transferi. Doğrulanmış fatura ödemesi değil.","Warning: this transaction does not match the invoice in the link.":"Uyarı: bu işlem linkteki faturayla eşleşmiyor.","Waiting for confirmation…":"Onay bekleniyor…",
 "USDC Approval":"USDC izni","Burn Transaction Submitted":"Yakma işlemi gönderildi","Circle Attestation Pending":"Circle onayı bekleniyor","Attestation Ready":"Onay hazır","Destination Transaction Submitted":"Hedef işlem gönderildi","USDC Received on Arc":"USDC Arc'a ulaştı",
 "Status:":"Durum:","Completed":"Tamamlandı","Failed":"Başarısız","Pending":"Bekliyor","Source transaction:":"Kaynak işlem:","Arc transaction:":"Arc işlemi:","Circle API is unreachable. Retrying…":"Circle API'ye ulaşılamıyor. Tekrar deneniyor…","Waiting for Circle attestation… you can return later and finish this transfer.":"Circle onayı bekleniyor… sonra dönüp transferi tamamlayabilirsin.","Checking the Arc transaction…":"Arc işlemi kontrol ediliyor…"});
new MutationObserver(translate).observe($("#ctrack"),{childList:true});
Object.assign(TR,{"Awaiting wallet approval…":"Cüzdan onayı bekleniyor…","Transaction submitted. Waiting for blockchain confirmation…":"İşlem gönderildi. Blok zinciri onayı bekleniyor…","Payment verified.":"Ödeme doğrulandı.","Transaction failed.":"İşlem başarısız.",
 "Wallet disconnected. Reconnect and try again.":"Cüzdan bağlantısı kesildi. Yeniden bağlan ve tekrar dene.","The network service is unavailable. Try again.":"Ağ servisine ulaşılamıyor. Tekrar dene.",
 "Submitted, but not confirmed yet. Check History before sending again.":"Gönderildi ama henüz onaylanmadı. Tekrar göndermeden önce İşlem geçmişine bak.","Submitted, but not verified yet. Use Check payment status.":"Gönderildi ama henüz doğrulanmadı. Ödeme durumunu kontrol et.",
 "Finish the pending transfer first.":"Önce bekleyen transferi tamamla.","Could not read the CCTP fee. Try again.":"CCTP ücreti okunamadı. Tekrar dene.","Amount is too small.":"Tutar çok küçük.","This transfer was already completed on Arc.":"Bu transfer Arc'ta zaten tamamlanmış.","Not ready yet. Press Finish pending transfer later.":"Henüz hazır değil. Sonra Bekleyen transferi tamamla'ya bas.","The Arc transaction is still pending. Try again later.":"Arc işlemi hâlâ bekliyor. Sonra tekrar dene.",
 "No wallet found. Install MetaMask, then reload this page.":"Cüzdan bulunamadı. MetaMask kurup sayfayı yenile.","Enter an amount above 0, with up to 6 decimals.":"0'dan büyük, en fazla 6 ondalıklı bir tutar gir.","QR could not be created.":"QR oluşturulamadı.","Developers":"Geliştiriciler"});
RULES.push([/^Switch your wallet to (.+)\.$/,m=>"Yanlış ağ. Cüzdanını "+m[1]+" ağına geçir."],[/^Not enough USDC on (.+)\.$/,m=>m[1]+" ağında yeterli USDC yok."],[/^Return to (.+)$/,m=>m[1]+" sitesine dön"]);
translate();
Object.assign(TR, { "Example request":"Örnek istek", "Design work · Invoice #12":"Tasarım işi · Fatura #12" });
translate();
Object.assign(TR,{"Freelancers": "Serbest çalışanlar", "Send a client a payment link for finished work": "Biten iş için müşterine ödeme linki gönder", "Online Shops": "Online Mağazalar", "Add a Pay with ArcPay button to an order page": "Sipariş sayfasına Pay with ArcPay düğmesi ekle", "Friends": "Arkadaşlar", "Split a bill by sharing a QR code": "QR kod paylaşarak hesabı bölüş", "Builders": "Geliştiriciler", "Try USDC payments on Arc Testnet": "Arc Testnet'te USDC ödemelerini dene", "Who Is It For?": "Kimler İçin?", "Anyone who wants to ask for USDC with a link": "Linkle USDC istemek isteyen herkes", "Verified Invoices": "Doğrulanmış Faturalar", "A smart contract marks each invoice paid and blocks a second payment": "Akıllı kontrat faturayı ödendi işaretler, ikinci ödemeyi engeller", "Shareable Receipts": "Paylaşılabilir Makbuz", "Every receipt is read from the chain": "Her makbuz zincirden okunur", "Invoice List": "Fatura Listesi", "Due dates, status and CSV export": "Son ödeme tarihi, durum ve CSV indirme", "Bridge (Beta)": "Köprü (Beta)", "Move testnet USDC to Arc with Circle CCTP": "Circle CCTP ile test USDC'yi Arc'a taşı", "What You Get": "Neler Sunuyor?", "Tools around every payment": "Her ödemenin etrafındaki araçlar", "Read the developer guide": "Geliştirici rehberini oku", "For Developers": "Geliştiriciler İçin", "Add a payment button with two lines of HTML": "İki satır HTML ile ödeme düğmesi ekle"});
translate();
