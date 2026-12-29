// Pay and verify invoices through the ArcPayInvoices contract.
if (ethers.isAddress(INVOICE_CONTRACT) && params.get("id") && params.get("amount") && ethers.isAddress(params.get("to") || "")) {
  const abi = ["function pay(bytes32,address,uint256)", "function paid(bytes32) view returns (bool)", "function key(bytes32,address,uint256) pure returns (bytes32)"];
  const args = () => [ethers.id(params.get("id")), params.get("to"), ethers.parseUnits(params.get("amount"), 6)];
  const out = $("#istatus");
  $("#send").hidden = true; // paying with the plain form would not mark the invoice as paid
  const isPaid = async () => {
    const c = new ethers.Contract(INVOICE_CONTRACT, abi, rpc);
    return c.paid(await c.key(...args()));
  };
  $("#icheck").hidden = false;
  $("#icheck").onclick = async () => {
    try { out.textContent = (await isPaid()) ? "Paid (confirmed by the invoice contract)." : "Not paid through the invoice contract yet."; }
    catch (e) { out.textContent = "Could not check right now."; }
  };
  const btn = document.createElement("button");
  btn.type = "button";
  btn.textContent = "Pay invoice";
  $("#invoice").append(" ", btn);
  btn.onclick = async () => {
    if (!account) await connect();
    if (!account) return;
    btn.disabled = true;
    try {
      if (await isPaid()) { out.textContent = "This invoice is already paid."; return; }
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
      const tx = await new ethers.Contract(INVOICE_CONTRACT, abi, signer).pay(...args());
      await tx.wait();
      out.replaceChildren("Invoice paid. ", receiptLink(tx.hash, "Open receipt"));
    } catch (e) {
      out.textContent = e.info?.error?.message || e.error?.message || e.shortMessage || e.message;
    } finally { btn.disabled = false; }
  };
}
