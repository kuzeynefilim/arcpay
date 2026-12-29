const NET={chainId:"0x4CEF52",chainName:"Arc Testnet",nativeCurrency:{name:"USDC",symbol:"USDC",decimals:18},rpcUrls:["https://rpc.testnet.arc.io"],blockExplorerUrls:["https://explorer.testnet.arc.io"]};
const USDC="0x3600000000000000000000000000000000000000";
const ABI=["function balanceOf(address) view returns (uint256)","function transfer(address,uint256) returns (bool)"];
const $=s=>document.querySelector(s);
const say=t=>$("#msg").textContent=typeof tr==="function"?tr(t):t;
let account;
const params=new URLSearchParams(location.search);
$("#to").value=params.get("to")||"";
$("#amt").value=params.get("amount")||"";

async function onArc(){
  if((await ethereum.request({method:"eth_chainId"})).toLowerCase()===NET.chainId.toLowerCase())return;
  try{await ethereum.request({method:"wallet_switchEthereumChain",params:[{chainId:NET.chainId}]})}
  catch(e){
    if(e.code!==4902&&e.data?.originalError?.code!==4902)throw e;
    await ethereum.request({method:"wallet_addEthereumChain",params:[NET]});
  }
  if((await ethereum.request({method:"eth_chainId"})).toLowerCase()!==NET.chainId.toLowerCase())throw new Error("Switch your wallet to Arc Testnet.");
}
const token=async signer=>{
  const p=new ethers.BrowserProvider(ethereum);
  return new ethers.Contract(USDC,ABI,signer?await p.getSigner(account):p);
};
async function refresh(){
  await onArc();
  const b=await(await token()).balanceOf(account);
  $("#bal").textContent=ethers.formatUnits(b,6)+" USDC";
}
function show(a){
  account=a&&ethers.getAddress(a);
  $("#hero").hidden=!!account;$("#app").hidden=!account;
  document.querySelector("header .connect").textContent=account?account.slice(0,6)+"…"+account.slice(-4):"Connect Wallet";
  if(account){$("#me").textContent=account;$("#history").href=NET.blockExplorerUrls[0]+"/address/"+account}
}
const fail=e=>say(e.code===4001||e.code==="ACTION_REJECTED"?"Request cancelled in wallet.":e.info?.error?.message||e.error?.message||e.shortMessage||e.message);

async function connect(){
  if(!window.ethereum){
    if(/iPhone|iPad|Android/i.test(navigator.userAgent))location.href="https://metamask.app.link/dapp/"+location.host+location.pathname+location.search;
    else say("No wallet found. Install MetaMask, then reload this page.");
    return;
  }
  try{
    const [a]=await ethereum.request({method:"eth_requestAccounts"});
    show(a);say("");await refresh();
  }catch(e){fail(e)}
}
document.querySelectorAll(".connect").forEach(b=>b.onclick=connect);
$("#refresh").onclick=()=>refresh().catch(fail);

$("#send").onsubmit=async ev=>{
  ev.preventDefault();
  const to=$("#to").value.trim(),amt=$("#amt").value.trim().replace(",",".");
  if(!ethers.isAddress(to)||to===ethers.ZeroAddress)return say("Enter a valid recipient address.");
  if(!/^\d+(\.\d{1,6})?$/.test(amt)||!(+amt>0))return say("Enter an amount above 0, with up to 6 decimals.");
  $("#pay").disabled=true;
  try{
    await onArc();
    say("Confirm the payment in your wallet.");
    const tx=await(await token(true)).transfer(to,ethers.parseUnits(amt,6));
    say("Sending…");
    await tx.wait();
    say("Sent "+amt+" USDC. ");
    const a=document.createElement("a");a.href=NET.blockExplorerUrls[0]+"/tx/"+tx.hash;a.target="_blank";a.textContent="View transaction";
    const rc=document.createElement("a");rc.href="?tx="+tx.hash;rc.textContent="Receipt";
    $("#msg").append(rc," · ");
    $("#msg").append(a);
    $("#amt").value="";await refresh();
  }catch(e){fail(e)}
  finally{$("#pay").disabled=false}
};
const copy=t=>navigator.clipboard.writeText(t).then(()=>say("Copied."),()=>say(t));
$("#copy").onclick=()=>copy(account);
$("#link").onclick=()=>{
  const u=new URL(location.origin+location.pathname);u.searchParams.set("to",account);
  const v=$("#req").value.trim().replace(",",".");if(v)u.searchParams.set("amount",v);
  copy(u.href);
};
window.ethereum?.on?.("accountsChanged",([a])=>{show(a);if(a)refresh().catch(fail)});
window.ethereum?.on?.("chainChanged",()=>{if(account)$("#bal").textContent="Press Refresh"});
