const rpc=new ethers.JsonRpcProvider(NET.rpcUrls[0],5042002,{staticNetwork:true,batchMaxCount:1});
const iface=new ethers.Interface(["event Transfer(address indexed from,address indexed to,uint256 value)"]);
$("#link").onclick=async()=>{
  const v=$("#req").value.trim().replace(",",".");
  if(v&&(!/^\d+(\.\d{1,6})?$/.test(v)||!(+v>0)))return say("Enter a valid amount.");
  const u=new URL(location.origin+location.pathname);u.searchParams.set("to",account);
  if(v)u.searchParams.set("amount",v);
  u.searchParams.set("id",ethers.hexlify(ethers.randomBytes(8)));
  const d=$("#due")?.value;if(d)u.searchParams.set("due",d);
  const m=$("#memo").value.trim();if(m)u.searchParams.set("memo",m);
  try{u.searchParams.set("b",await rpc.getBlockNumber())}catch(e){}
  $("#qr").textContent="";
  try{new QRCode($("#qr"),{text:u.href,width:220,height:220,correctLevel:QRCode.CorrectLevel.L})}catch(e){say("QR could not be created.")}
  copy(u.href);
  saveInvoice(u.href);
};
function receiptLink(hash,text){const a=document.createElement("a");a.href="?tx="+hash;a.textContent=text;return a}
async function receipt(hash){
  const out=$("#istatus");out.textContent="Checking on-chain…";
  try{
    const r=await rpc.getTransactionReceipt(hash);
    if(!r){out.textContent="Transaction not found yet.";return}
    if(r.status!==1){out.textContent="This transaction failed. No payment was made.";return}
    const parse=(i,l)=>{try{return i.parseLog(l)}catch(e){return null}};
    const moves=r.logs.filter(l=>l.address.toLowerCase()===USDC).map(l=>parse(iface,l)).filter(p=>p?.name==="Transfer").map(p=>p.args);
    const inv=new ethers.Interface(INVOICE_ABI);
    const ev=r.logs.filter(l=>l.address.toLowerCase()===INVOICE_CONTRACT.toLowerCase()).map(l=>parse(inv,l)).find(p=>p?.name==="InvoicePaid")?.args;
    // an invoice payment must come with the matching USDC transfer
    const t=ev?moves.find(m=>m.from===ev.payer&&m.to===ev.recipient&&m.value===ev.amount):moves[0];
    if(!t){out.textContent="No successful USDC transfer in this transaction.";return}
    const blk=await rpc.getBlock(r.blockNumber);
    $("#ibody").textContent=ethers.formatUnits(t.value,6)+" USDC from "+t.from+" to "+t.to+" · "+new Date(blk.timestamp*1000).toLocaleString();
    let label=ev?"Verified invoice payment.":"Plain USDC transfer. Not a verified invoice payment.";
    const id=params.get("id");
    if(id){
      const ok=ev&&ev.id===ethers.id(id)&&ev.recipient.toLowerCase()===(params.get("to")||"").toLowerCase()&&ethers.formatUnits(ev.amount,6)===ethers.formatUnits(ethers.parseUnits(params.get("amount")||"0",6),6);
      label=ok?"Verified invoice payment.":"Warning: this transaction does not match the invoice in the link.";
    }
    const a=document.createElement("a");a.href=NET.blockExplorerUrls[0]+"/tx/"+hash;a.target="_blank";a.rel="noopener";a.textContent="Verified on Arc Testnet: view on explorer";
    out.replaceChildren(label," ",a);
  }catch(e){out.textContent="Could not read the chain. Try again."}
}
async function status(){
  const to=params.get("to"),amt=params.get("amount"),from=Number(params.get("b"));
  const out=$("#istatus");out.textContent="Checking…";
  try{
    const value=ethers.parseUnits(amt,6),last=await rpc.getBlockNumber();
    const topics=[iface.getEvent("Transfer").topicHash,null,ethers.zeroPadValue(to,32)];
    let start=from;
    for(let i=0;i<20&&start<=last;i++,start+=10000){
      const logs=await rpc.getLogs({address:USDC,topics,fromBlock:start,toBlock:Math.min(start+9999,last)});
      const hit=logs.find(l=>{const v=iface.parseLog(l).args.value;return v<=value&&v>=value-value/1000n});
      if(hit){out.replaceChildren("Unverified: a transfer with a similar amount was found. It does not prove this request was paid."," ",receiptLink(hit.transactionHash,"Open receipt"));return}
    }
    out.textContent=start<=last?"Request is too old to check here. Use the explorer.":"No matching payment yet.";
  }catch(e){out.textContent="Could not check right now. Try again."}
}
if(params.get("tx")){
  $("#invoice").hidden=false;$("#icheck").hidden=true;$("#ititle").textContent="Payment receipt";
  setTimeout(()=>receipt(params.get("tx")));
}else if(ethers.isAddress(params.get("to")||"")){
  $("#invoice").hidden=false;$("#ititle").textContent="Payment request";
  const amt=params.get("amount"),m=params.get("memo"),shop=params.get("merchant");
  $("#ibody").textContent=(amt?amt+" USDC":"USDC")+" to "+params.get("to")+(m?" · Note: "+m:"")+(shop?" · Merchant (unverified): "+shop:"");
  $("#icheck").hidden=!(amt&&Number(params.get("b"))>0);
  $("#icheck").onclick=status;
}
