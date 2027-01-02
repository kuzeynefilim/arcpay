import json, os, re
from web3 import Web3, EthereumTesterProvider
from playwright.sync_api import sync_playwright
# Needs: npm run compile, playwright, and ethers.umd.min.js / qrcode.min.js in $VENDOR
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
w3=Web3(EthereumTesterProvider()); A,M=w3.eth.accounts[0],w3.eth.accounts[1]; w3.eth.default_account=A
B=json.load(open("build/all.json"))
def dep(n,*a):
    r=w3.eth.wait_for_transaction_receipt(w3.eth.contract(abi=B[n]["abi"],bytecode=B[n]["bytecode"]).constructor(*a).transact())
    return w3.eth.contract(address=r["contractAddress"],abi=B[n]["abi"])
usdc=dep("MockUSDC"); inv=dep("ArcPayInvoices",usdc.address); usdc.functions.mint(A,100_000_000).transact()
chain={"id":"0x4CEF52"}
def hexify(v):
    if isinstance(v,bool) or v is None or isinstance(v,str): return v
    if isinstance(v,int): return hex(v)
    if isinstance(v,(bytes,bytearray)): return "0x"+bytes(v).hex()
    if hasattr(v,"items"): return {k:hexify(x) for k,x in v.items()}
    return [hexify(x) for x in v]
flags={"fail":False,"reject":False,"iris":True,"sends":0}
def rpc(method,params):
    try:
        if method=="eth_sendTransaction":
            if flags["reject"]: return {"error":{"code":4001,"message":"User rejected"}}
            if flags["fail"]: return {"error":{"code":-32603,"message":"execution reverted"}}
            flags["sends"]+=1
        if method=="eth_chainId": return {"result":chain["id"]}
        if method in ("eth_accounts","eth_requestAccounts"): return {"result":[A]}
        if method.startswith("wallet_"): chain["id"]=params[0]["chainId"]; return {"result":None}
        if method=="eth_sendTransaction": params=[{k:v for k,v in params[0].items() if k in("from","to","data","value","gas")}]
        return {"result":hexify(w3.manager.request_blocking(method,params))}
    except Exception as e: return {"error":{"code":-32000,"message":str(e)[:200]}}
TYPES={"js":"text/javascript","css":"text/css","html":"text/html","json":"application/json"}
def site(route):
    path=route.request.url.split("https://arc.test/")[1].split("?")[0] or "index.html"
    if not os.path.isfile(path): return route.fulfill(status=404,body="")
    s=open(path,encoding="utf-8").read()
    s=s.replace("0x3600000000000000000000000000000000000000",usdc.address.lower()).replace("0xaf75Be7406B38BEA32eADB0d068F2FFaA0C94Fc2",inv.address).replace("0x036CbD53842c5426634e7929541eC2318f3dCF7e",usdc.address)
    route.fulfill(body=s,content_type=TYPES.get(path.split(".")[-1],"text/plain"))
def node(route):
    q=route.request.post_data_json
    one=lambda x:{"jsonrpc":"2.0","id":x["id"],**rpc(x["method"],x.get("params",[]))}
    route.fulfill(json=[one(x) for x in q] if isinstance(q,list) else one(q))
def iris(route):
    u=route.request.url
    if "/fees/" in u: return route.fulfill(json=[{"finalityThreshold":1000,"minimumFee":1}])
    route.fulfill(json={"messages":[{"status":"complete" if flags["iris"] else "pending_confirmations","message":"0x12","attestation":"0x34"}]})
def page(ctx,errs):
    g=ctx.new_page(); g.on("pageerror",lambda e:errs.append(str(e)))
    g.expose_function("pyrpc",lambda m,p:rpc(m,p))
    g.add_init_script("window.ethereum={on(){},async request({method,params}){const r=await pyrpc(method,params||[]);if(r.error)throw Object.assign(new Error(r.error.message),r.error);return r.result}}")
    return g
def ok(name,cond): print("PASS" if cond else "FAIL",name)
def wait(g,sel,text):
    try: g.wait_for_function("([s,t])=>document.querySelector(s)?.textContent.includes(t)",arg=[sel,text],timeout=25000); return True
    except Exception: print("   got:",g.inner_text(sel)[:200]); return False
with sync_playwright() as p:
    b=p.chromium.launch()
    for w in (390,):
        ctx=b.new_context(viewport={"width":w,"height":800}); errs=[]
        ctx.route("https://arc.test/**",site); ctx.route("https://rpc.testnet.arc.io/**",node); ctx.route("https://iris-api-sandbox.circle.com/**",iris)
        ctx.route("**/ethers.umd.min.js",lambda r:r.fulfill(path=os.environ["VENDOR"]+"/ethers.umd.min.js",content_type="text/javascript"))
        ctx.route("**/qrcode.min.js",lambda r:r.fulfill(path=os.environ["VENDOR"]+"/qrcode.min.js",content_type="text/javascript"))
        g=page(ctx,errs)
        # create invoice
        g.goto("https://arc.test/"); g.wait_for_selector("#app:not([hidden])",timeout=10000)
        g.click(".tabs button >> nth=1"); g.fill("#req","5"); g.click("#link"); wait(g,"#invoices","5 USDC")
        link=g.get_attribute("#invoices a","href")
        g.goto(link); ok("invoice link shows Pay invoice",g.is_visible("#invoice >> text=Pay invoice"))
        g.click("#invoice >> text=Pay invoice"); ok("pay invoice",wait(g,"#istatus","Payment verified"))
        receipt=g.get_attribute("#istatus a","href")
        g.goto("https://arc.test/"+receipt); ok("verified receipt",wait(g,"#istatus","Verified invoice payment"))
        g.goto("https://arc.test/"+receipt.replace("amount=5","amount=6")); ok("tampered receipt rejected",wait(g,"#istatus","does not match"))
        g.goto(link); ok("paid invoice cannot be paid again",wait(g,"#istatus","Paid (confirmed") and not g.is_visible("button:has-text('Pay invoice')"))
        # an unpaid invoice stays unpaid
        g.goto("https://arc.test/?to="+M+"&amount=5&id=other"); g.click("#icheck"); ok("other invoice not paid",wait(g,"#istatus","Not paid"))
        # checkout demo
        g.goto("https://arc.test/checkout-demo.html"); href=g.get_attribute("a[data-arcpay]","href"); ok("checkout link","id=demo-order-1" in href and "merchant=" in href)
        g.click("a[data-arcpay]"); g.click("#invoice >> text=Pay invoice"); ok("checkout payment",wait(g,"#istatus","Payment verified"))
        # bridge tracker
        chain["id"]="0x4CEF52"; g.goto("https://arc.test/"); g.wait_for_selector("#app:not([hidden])"); g.click(".tabs button >> nth=2")
        g.fill("#cto",M); g.fill("#camt","2"); g.click("#cgo"); ok("bridge completes",wait(g,"#ctrack","Completed"))
        ok("bridge shows both hashes",g.locator("#ctrack a").count()==2)
        g.reload(); g.wait_for_selector("#app:not([hidden])"); ok("tracker survives reload",wait(g,"#ctrack","Completed"))
        g.select_option("#lang","tr"); ok("Turkish tracker",wait(g,"#ctrack","Tamamlandı"))
        ok("no horizontal overflow",g.evaluate("document.documentElement.scrollWidth")<=w)
        g.set_viewport_size({"width":1280,"height":800}); ok("desktop no overflow",g.evaluate("document.documentElement.scrollWidth")<=1280)
        print("page errors:",errs)

    # ---- callback, errors, recovery
    ctx=b.new_context(viewport={"width":390,"height":800}); errs=[]
    ctx.route("https://arc.test/**",site); ctx.route("https://rpc.testnet.arc.io/**",node); ctx.route("https://iris-api-sandbox.circle.com/**",iris)
    ctx.route("**/ethers.umd.min.js",lambda r:r.fulfill(path=os.environ["VENDOR"]+"/ethers.umd.min.js",content_type="text/javascript"))
    ctx.route("**/qrcode.min.js",lambda r:r.fulfill(path=os.environ["VENDOR"]+"/qrcode.min.js",content_type="text/javascript"))
    ctx.expose_function("pyrpc",lambda m,p:rpc(m,p))
    ctx.add_init_script("window.ethereum={on(){},async request({method,params}){const r=await pyrpc(method,params||[]);if(r.error)throw Object.assign(new Error(r.error.message),r.error);return r.result}}")
    shop='<div id="pay"></div><p id="r"></p><script src="https://arc.test/checkout.js"></script><script>ArcPay.button(pay,{to:"%s",amount:"1",invoice:"cb-1",onSuccess:x=>r.textContent=x.invoice+" "+x.txHash+" "+x.alreadyPaid})</script>'%M
    ctx.route("https://shop.test/**",lambda r:r.fulfill(body=shop,content_type="text/html"))
    g=ctx.new_page(); g.on("pageerror",lambda e:errs.append(str(e))); g.goto("https://shop.test/")
    bad=g.evaluate("""()=>[{to:'0x1',amount:'1',invoice:'a'},{to:'0x'+'1'.repeat(40),amount:'-1',invoice:'a'},{to:'0x'+'1'.repeat(40),amount:'1.1234567',invoice:'a'},{to:'0x'+'1'.repeat(40),amount:'1',invoice:'a b'}].every(o=>{try{ArcPay.url(o);return false}catch(e){return true}})""")
    ok("invalid checkout input rejected",bad)
    with g.expect_popup() as pop: g.click("#pay a")
    pp=pop.value; pp.on("pageerror",lambda e:errs.append(str(e)))
    flags["reject"]=True; pp.click("#invoice >> text=Pay invoice"); ok("wallet rejection",wait(pp,"#istatus","cancelled")); ok("no callback after rejection",g.inner_text("#r")=="")
    flags["reject"]=False; chain["id"]="0x1"; before=flags["sends"]
    pp.evaluate("()=>{const b=[...document.querySelectorAll('#invoice button')].find(x=>x.textContent=='Pay invoice');b.click();b.click()}")
    ok("verified payment",wait(pp,"#istatus","Payment verified")); ok("network switched",chain["id"]=="0x4CEF52"); ok("double click pays once",flags["sends"]-before==2)
    ok("onSuccess gets invoice and hash",wait(g,"#r","cb-1 0x"))
    d=ctx.new_page(); d.on("pageerror",lambda e:errs.append(str(e)))
    d.goto("https://arc.test/"); d.wait_for_selector("#app:not([hidden])")
    d.click(".tabs button >> nth=2"); d.fill("#cto",M); d.fill("#camt","1"); flags["iris"]=False; d.click("#cgo"); ok("bridge pending",wait(d,"#cstat","Waiting for Circle"))
    flags["iris"]=True; d.reload(); d.wait_for_selector("#app:not([hidden])"); d.click(".tabs button >> nth=2"); d.click("#cres"); ok("bridge recovers after reload",wait(d,"#ctrack","Completed"))
    for w in (390,1280):
        d.set_viewport_size({"width":w,"height":800}); d.emulate_media(color_scheme="dark")
        d.goto("https://arc.test/"); ok("footer Developers link %d"%w,d.is_visible("footer >> text=Developers"))
        d.goto("https://arc.test/developers.html"); ok("developer page fits, dark %d"%w,d.evaluate("[document.documentElement.scrollWidth,document.documentElement.dataset.theme]")==[w,"dark"])
    d.goto("https://arc.test/?to="+M+"&amount=1&id=fail-1"); flags["fail"]=True; d.click("#invoice >> text=Pay invoice"); ok("transaction failure shown, not paid",wait(d,"#istatus","revert") or wait(d,"#istatus","failed")); ok("button usable again",d.is_enabled("#invoice >> text=Pay invoice")); flags["fail"]=False
    ctx.route("https://rpc.testnet.arc.io/**",lambda r:r.abort()); d.click("#icheck"); ok("RPC unavailable message",wait(d,"#istatus","Could not check"))
    print("page errors:",errs)
    b.close()
