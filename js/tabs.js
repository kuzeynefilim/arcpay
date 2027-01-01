// Wallet screen tabs and the remaining Turkish strings.
Object.assign(TR, {
  "Hold and send USDC on Arc Testnet":"Arc Testnet'te USDC tut ve gönder",
  "Sub-second confirmation, fees paid in USDC":"Bir saniyeden kısa onay, ücret USDC ile",
  "Non-custodial: your wallet signs every payment":"Emanetsiz: her ödemeyi cüzdanın imzalar",
  "A simple way to request and send USDC: share a link, the payer checks the details and approves in their own wallet.":"USDC istemenin ve göndermenin basit yolu: linki paylaş, ödeyen kişi bilgileri kontrol edip kendi cüzdanında onaylasın.",
  "Payment links":"Ödeme linkleri","No sign-up":"Üyelik yok","Your keys":"Anahtar sende","One currency":"Tek para birimi",
  "Address and amount arrive pre-filled, so there is less to copy by hand.":"Adres ve tutar hazır gelir, elle kopyalama azalır.",
  "No account or password. Connect your wallet and start.":"Hesap veya şifre yok. Cüzdanını bağla ve başla.",
  "ArcPay never holds your money. Transfers go wallet to wallet.":"ArcPay paranı tutmaz. Transfer cüzdandan cüzdana gider.",
  "On Arc, both the payment and the network fee are in USDC.":"Arc'ta hem ödeme hem ağ ücreti USDC'dir.",
  "1. Connect":"1. Bağlan","2. Fund":"2. Bakiye yükle","3. Pay":"3. Öde",
  "Open ArcPay with MetaMask and approve Arc Testnet":"ArcPay'i MetaMask ile aç ve Arc Testnet'i onayla",
  "Get free test USDC from the":"Ücretsiz test USDC al:","Circle Faucet":"Circle Faucet",
  "Send to an address, or share a payment link to get paid":"Bir adrese gönder veya ödeme almak için link paylaş",
  "What is ArcPay built on?":"ArcPay ne üzerine kurulu?",
  "Circle’s USDC on Arc Testnet (chain ID 5042002). The network fee is also paid in USDC.":"Arc Testnet üzerinde Circle'ın USDC'si (chain ID 5042002). Ağ ücreti de USDC ile ödenir.",
  "Is this real money?":"Bu gerçek para mı?","No. ArcPay runs on Arc Testnet and test USDC has no value.":"Hayır. ArcPay Arc Testnet'te çalışır, test USDC'nin değeri yoktur.",
  "Which wallets work?":"Hangi cüzdanlar çalışır?","MetaMask and other EVM browser wallets. On a phone, open the site inside your wallet’s browser.":"MetaMask ve diğer EVM cüzdanları. Telefonda siteyi cüzdanın içindeki tarayıcıda aç.",
  "Can ArcPay access my funds?":"ArcPay parama erişebilir mi?","No. Every payment needs your approval in your wallet.":"Hayır. Her ödeme cüzdanında senin onayını ister.",
  "Can a sent payment be reversed?":"Gönderilen ödeme geri alınır mı?","No. Check the recipient address before you confirm.":"Hayır. Onaylamadan önce alıcı adresini kontrol et.",
  "Built on Arc":"Arc üzerinde","ArcPay is a testnet demo that never holds your funds or asks for your seed phrase":"ArcPay, paranı tutmayan ve gizli kelimelerini istemeyen bir test ağı denemesidir",
  "Open Source:":"Açık Kaynak:","View the code on GitHub":"Kodu GitHub'da gör","An independent project, not affiliated with Circle or Arc":"Bağımsız projedir; Circle veya Arc ile bağlantısı yoktur",
  "Get test USDC":"Test USDC al","(choose Arc Testnet).":"(Arc Testnet seç).","View history":"Explorer'da gör",
  "Send from another chain (Circle CCTP)":"Başka zincirden gönder (Circle CCTP)",
  "USDC is burned on the source testnet and minted on Arc. You need source ETH for gas and a little USDC on Arc to confirm the final step.":"USDC kaynak test ağında yakılır, Arc'ta basılır. Gaz için kaynak ağda ETH, son onay için Arc'ta biraz USDC gerekir.",
  "From":"Kaynak ağ","Recipient on Arc":"Arc'taki alıcı","Bridge to Arc":"Arc'a taşı","Finish pending transfer":"Bekleyen transferi tamamla","Bridge":"Köprü"
});
const panels = [
  ["Send", [$("#send")]],
  ["Receive", [$("#copy").closest("section"), $("#invoices").closest("section")]],
  ["Bridge", [$("#cctp")]],
  ["History", [$("#hload").closest("section")]]
];
const bar = document.createElement("div");
bar.className = "tabs full";
function openTab(index) {
  panels.forEach(([, els], i) => els.forEach(e => { e.classList.toggle("off", i !== index); e.classList.add("full"); }));
  [...bar.children].forEach((b, i) => b.setAttribute("aria-pressed", i === index));
}
panels.forEach(([name], i) => {
  const b = document.createElement("button");
  b.type = "button"; b.textContent = name; b.onclick = () => openTab(i);
  bar.append(b);
});
$("#app").firstElementChild.after(bar);
openTab($("#send").hidden ? 1 : 0);
translate();
