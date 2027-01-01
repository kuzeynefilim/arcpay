// Pay and verify invoices through the ArcPayInvoices contract.
const INVOICE_ABI = ["function pay(bytes32,address,uint256)", "function paid(bytes32) view returns (bool)", "function key(bytes32,address,uint256) pure returns (bytes32)", "event InvoicePaid(bytes32 indexed id, address indexed payer, address indexed recipient, uint256 amount)"];
if (!params.get("tx") && ethers.isAddress(INVOICE_CONTRACT) && params.get("id") && params.get("amount") && ethers.isAddress(params.get("to") || "")) {
  const args = () => [ethers.id(params.get("id")), params.get("to"), ethers.parseUnits(params.get("amount"), 6)];
  const out = $("#istatus");
  const read = new ethers.Contract(INVOICE_CONTRACT, INVOICE_ABI, rpc);
  const isPaid = async () => read.paid(await read.key(...args()));
  const receiptUrl = hash => "?" + new URLSearchParams({ tx: hash, id: params.get("id"), to: params.get("to"), amount: params.get("amount") });
  const link = (hash, text) => { const a = document.createElement("a"); a.href = receiptUrl(hash); a.textContent = text; return a; };
  // Find the InvoicePaid event for exactly this id, recipient and amount.
  const findPayment = async () => {
    const [id, to, value] = args();
    const last = await rpc.getBlockNumber();
    let start = Number(params.get("b")) || Math.max(0, last - 199999);
    for (let i = 0; i < 20 && start <= last; i++, start += 10000) {
      const events = await read.queryFilter(read.filters.InvoicePaid(id, null, to), start, Math.min(start + 9999, last));
      const hit = events.find(e => e.args.amount === value);
      if (hit) return hit.transactionHash;
    }
  };
  // Tell the shop only after the InvoicePaid event of this exact invoice is read from Arc.
  const notify = async (hash, alreadyPaid) => {
    const r = await rpc.getTransactionReceipt(hash);
    const [id, to, value] = args();
    const verified = r?.status === 1 && r.logs.some(l => {
      if (l.address.toLowerCase() !== INVOICE_CONTRACT.toLowerCase()) return false;
      const e = read.interface.parseLog(l);
      return e?.name === "InvoicePaid" && e.args.id === id && e.args.recipient.toLowerCase() === to.toLowerCase() && e.args.amount === value;
    });
    if (!verified) return false;
    const data = { type: "arcpay:success", invoice: params.get("id"), txHash: hash, alreadyPaid };
    const origin = params.get("origin");
    if (window.opener && origin) try { window.opener.postMessage(data, origin); } catch (e) {}
    let back;
    try { back = new URL(params.get("success")); } catch (e) {}
    if (back?.protocol === "https:" && !$("#shop")) {
      back.searchParams.set("invoice", data.invoice);
      back.searchParams.set("tx", hash);
      const a = document.createElement("a");
      a.id = "shop"; a.href = back.href; a.textContent = "Return to " + back.host;
      $("#invoice").append(document.createElement("br"), a);
    }
    return true;
  };
  const showPaid = async () => {
    out.textContent = "Paid (confirmed by the invoice contract).";
    btn.hidden = true;
    try { const hash = await findPayment(); if (hash) { out.append(" ", link(hash, "Open receipt")); await notify(hash, true); } } catch (e) {}
  };
  const btn = document.createElement("button");
  btn.type = "button";
  btn.textContent = "Pay invoice";
  $("#send").hidden = true; // a plain transfer would not mark the invoice as paid
  $("#invoice").append(" ", btn);
  const check = async () => {
    try {
      if (await isPaid()) await showPaid();
      else out.textContent = "Not paid through the invoice contract yet.";
    } catch (e) { out.textContent = "Could not check right now."; }
  };
  $("#icheck").hidden = false;
  $("#icheck").onclick = check;
  isPaid().then(paid => { if (paid) showPaid(); }).catch(() => {});
  btn.onclick = async () => {
    if (!account) await connect();
    if (!account) return;
    btn.disabled = true;
    let sent;
    try {
      if (await isPaid()) { await showPaid(); return; }
      await onArc();
      const signer = await new ethers.BrowserProvider(ethereum).getSigner(account);
      const usdc = new ethers.Contract(USDC, ["function approve(address,uint256) returns (bool)", "function allowance(address,address) view returns (uint256)", "function balanceOf(address) view returns (uint256)"], signer);
      const value = args()[2];
      if (await usdc.balanceOf(account) < value) { out.textContent = "Not enough USDC on Arc Testnet."; return; }
      if (await usdc.allowance(account, INVOICE_CONTRACT) < value) {
        out.textContent = "Step 1 of 2: approve USDC.";
        await (await usdc.approve(INVOICE_CONTRACT, value)).wait();
      }
      out.textContent = "Step 2 of 2: confirm the payment.";
      const tx = await new ethers.Contract(INVOICE_CONTRACT, INVOICE_ABI, signer).pay(...args());
      out.textContent = "Transaction submitted. Waiting for blockchain confirmation…";
      let hash = sent = tx.hash;
      try { await tx.wait(); }
      catch (e) {
        // a sped-up transaction replaces the original one
        if (e.code !== "TRANSACTION_REPLACED" || e.cancelled || e.receipt.status !== 1) throw e;
        hash = e.receipt.hash;
      }
      btn.hidden = true;
      if (await notify(hash, false)) out.replaceChildren("Payment verified.", " ", link(hash, "Open receipt"));
      else out.replaceChildren("Submitted, but not verified yet. Use Check payment status.", " ", link(hash, "Open receipt"));
    } catch (e) {
      if (sent && e.code !== "CALL_EXCEPTION") { btn.hidden = true; out.textContent = "Submitted, but not verified yet. Use Check payment status."; }
      else out.textContent = errText(e);
    } finally { btn.disabled = false; }
  };
}
