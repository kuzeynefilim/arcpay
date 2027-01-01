const SRC={
  base:{chainId:"0x14a34",chainName:"Base Sepolia",nativeCurrency:{name:"Ether",symbol:"ETH",decimals:18},rpcUrls:["https://sepolia.base.org"],blockExplorerUrls:["https://sepolia.basescan.org"],domain:6,usdc:"0x036CbD53842c5426634e7929541eC2318f3dCF7e"},
  eth:{chainId:"0xaa36a7",chainName:"Sepolia",nativeCurrency:{name:"Ether",symbol:"ETH",decimals:18},rpcUrls:["https://ethereum-sepolia-rpc.publicnode.com"],blockExplorerUrls:["https://sepolia.etherscan.io"],domain:0,usdc:"0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238"}
};
const MESSENGER="0x8FE6B999Dc680CcFDD5Bf7EB0974218be2542DAA",TRANSMITTER="0xE737e5cEBEEBa77EFE34D4aa090756590b1CE275",KEY="arcpay-cctp";
const IRIS="https://iris-api-sandbox.circle.com/v2";
const cs=t=>$("#cstat").textContent=t;
let pending;try{pending=JSON.parse(localStorage.getItem(KEY))}catch(e){}
const save=v=>{pending=v;try{v?localStorage.setItem(KEY,JSON.stringify(v)):localStorage.removeItem(KEY)}catch(e){}$("#cres").hidden=!v};
save(pending);
const STEPS=["USDC Approval","Burn Transaction Submitted","Circle Attestation Pending","Attestation Ready","Destination Transaction Submitted","USDC Received on Arc"];
const LAST=KEY+"-last";
let job=pending;if(!job){try{job=JSON.parse(localStorage.getItem(LAST))}catch(e){}}
const srcOf=j=>SRC[j.domain===0?"eth":"base"];
function track(patch){
  job={...job,...patch};
  try{localStorage.setItem(LAST,JSON.stringify(job))}catch(e){}
  if(pending&&job.hash)save({...job});
  render();
}
function render(){
  const box=$("#ctrack");box.replaceChildren();
  if(!job)return;
  const line=(...c)=>{const li=document.createElement("li");li.append(...c);box.append(li)};
  const link=(base,h)=>{const a=document.createElement("a");a.href=base+"/tx/"+h;a.target="_blank";a.rel="noopener";a.textContent=h.slice(0,10)+"…"+h.slice(-6);return a};
  const state=job.state||"pending",step=job.step??2,src=srcOf(job);
  line("Status:"," ",state==="done"?"Completed":state==="failed"?"Failed":"Pending");
  line(src.chainName+" → "+NET.chainName);
  STEPS.forEach((name,i)=>line(state==="done"||i<step?"✓ ":i>step?"○ ":state==="failed"?"✗ ":"● ",name));
  if(job.hash)line("Source transaction:"," ",link(src.blockExplorerUrls[0],job.hash));
  if(job.mint)line("Arc transaction:"," ",link(NET.blockExplorerUrls[0],job.mint));
}
render();
const confirmTx=async(tx,key)=>{
  try{await tx.wait()}
  catch(e){
    if(e.code!=="TRANSACTION_REPLACED"||e.cancelled||e.receipt.status!==1)throw e;
    track({[key]:e.receipt.hash});
  }
};
function done(text){track({step:5,state:"done"});save(null);cs(text)}
$("#cto").value=params.get("to")||"";$("#camt").value=params.get("amount")||"";
async function switchTo(n){
  try{await ethereum.request({method:"wallet_switchEthereumChain",params:[{chainId:n.chainId}]})}
  catch(e){
    if(e.code!==4902&&e.data?.originalError?.code!==4902)throw e;
    const {domain,usdc,...chain}=n;
    await ethereum.request({method:"wallet_addEthereumChain",params:[chain]});
  }
  if(Number(await ethereum.request({method:"eth_chainId"}))!==Number(n.chainId))throw new Error("Switch your wallet to "+n.chainName+".");
  return new ethers.BrowserProvider(ethereum).getSigner(account);
}
async function finish(){
  const {hash,domain}=pending;
  track({...pending,state:"pending",step:Math.max(2,pending.step??2)});
  // a destination transaction may already be on its way
  if(job.mint){
    cs("Checking the Arc transaction…");
    const r=await rpc.getTransactionReceipt(job.mint);
    if(r?.status===1)return done("USDC arrived on Arc.");
    if(!r)throw new Error("The Arc transaction is still pending. Try again later.");
    track({mint:null,step:3});
  }
  let msg;
  for(let i=0;i<360&&!msg;i++){
    let text="Waiting for Circle attestation… you can return later and finish this transfer.";
    try{
      const res=await fetch(IRIS+"/messages/"+domain+"?transactionHash="+hash);
      if(!res.ok&&res.status!==404)throw new Error();
      const j=res.ok?await res.json():{};
      const m=j.messages?.[0];if(m?.status==="complete")msg=m;
    }catch(e){text="Circle API is unreachable. Retrying…"}
    cs(text);
    if(!msg)await new Promise(r=>setTimeout(r,5000));
  }
  if(!msg)throw new Error("Not ready yet. Press Finish pending transfer later.");
  track({step:3});
  const signer=await switchTo(NET);
  cs("Confirm the final step on Arc.");
  const t=new ethers.Contract(TRANSMITTER,["function receiveMessage(bytes,bytes) returns (bool)"],signer);
  let tx;
  try{tx=await t.receiveMessage(msg.message,msg.attestation)}
  catch(e){
    if(/nonce already used/i.test(e.reason||e.shortMessage||e.message))return done("This transfer was already completed on Arc.");
    throw e;
  }
  track({mint:tx.hash,step:4});
  try{await confirmTx(tx,"mint")}
  catch(e){if(e.code==="CALL_EXCEPTION")track({mint:null,step:3});throw e}
  done("USDC arrived on Arc.");
  $("#cstat").append(" ",receiptLink(job.mint,"Open receipt"));
}
async function run(job){
  $("#cgo").disabled=$("#cres").disabled=true;
  try{await job()}catch(e){cs(e.code===4001||e.code==="ACTION_REJECTED"?"Request cancelled in wallet.":e.info?.error?.message||e.error?.message||e.shortMessage||e.message)}
  finally{$("#cgo").disabled=$("#cres").disabled=false}
}
$("#cres").onclick=()=>run(finish);
$("#cctp").onsubmit=ev=>{
  ev.preventDefault();
  run(async()=>{
    if(pending)throw new Error("Finish the pending transfer first.");
    const src=SRC[$("#src").value],to=$("#cto").value.trim(),amt=$("#camt").value.trim().replace(",",".");
    if(!ethers.isAddress(to)||to===ethers.ZeroAddress)throw new Error("Enter a valid recipient address.");
    if(!/^\d+(\.\d{1,6})?$/.test(amt)||!(+amt>0))throw new Error("Enter a valid amount.");
    const value=ethers.parseUnits(amt,6);
    const fees=await(await fetch(IRIS+"/burn/USDC/fees/"+src.domain+"/26")).json();
    const fast=fees.find(f=>f.finalityThreshold===1000);
    if(!fast)throw new Error("Could not read the CCTP fee. Try again.");
    const maxFee=BigInt(Math.ceil(Number(value)*fast.minimumFee/10000))+1n;
    if(maxFee>=value)throw new Error("Amount is too small.");
    const signer=await switchTo(src);
    const usdc=new ethers.Contract(src.usdc,["function approve(address,uint256) returns (bool)","function balanceOf(address) view returns (uint256)"],signer);
    if(await usdc.balanceOf(account)<value)throw new Error("Not enough USDC on "+src.chainName+".");
    job={domain:src.domain};track({step:0,state:"pending"});
    cs("Step 1 of 3: approve USDC.");
    try{await(await usdc.approve(MESSENGER,value)).wait()}catch(e){track({state:"failed"});throw e}
    track({step:1});
    cs("Step 2 of 3: confirm the transfer.");
    const messenger=new ethers.Contract(MESSENGER,["function depositForBurn(uint256,uint32,bytes32,address,bytes32,uint256,uint32)"],signer);
    let tx;
    try{tx=await messenger.depositForBurn(value,26,ethers.zeroPadValue(to,32),src.usdc,ethers.ZeroHash,maxFee,1000)}catch(e){track({state:"failed"});throw e}
    save({hash:tx.hash,domain:src.domain});
    track({hash:tx.hash,step:1});
    try{await confirmTx(tx,"hash")}catch(e){if(e.code==="CALL_EXCEPTION"){track({state:"failed"});save(null)}throw e}
    track({step:2});
    await finish();
  });
};
