import json
from web3 import Web3, EthereumTesterProvider

w3 = Web3(EthereumTesterProvider())
payer, to = w3.eth.accounts[0], w3.eth.accounts[1]
w3.eth.default_account = payer
build = json.load(open("build/all.json"))


def deploy(name, *args):
    c = build[name]
    tx = w3.eth.contract(abi=c["abi"], bytecode=c["bytecode"]).constructor(*args).transact()
    address = w3.eth.wait_for_transaction_receipt(tx)["contractAddress"]
    return w3.eth.contract(address=address, abi=c["abi"])


def fails(call):
    try:
        call.transact()
    except Exception:
        return True
    return False


usdc = deploy("MockUSDC")
inv = deploy("ArcPayInvoices", usdc.address)
invoice = Web3.keccak(text="invoice-1")
usdc.functions.mint(payer, 100).transact()
assert fails(inv.functions.pay(invoice, to, 10)), "needs approval"
usdc.functions.approve(inv.address, 100).transact()
inv.functions.pay(invoice, to, 10).transact()
assert usdc.functions.balanceOf(to).call() == 10
assert inv.functions.paid(inv.functions.key(invoice, to, 10).call()).call()
assert fails(inv.functions.pay(invoice, to, 10)), "no double payment"
assert fails(inv.functions.pay(invoice, to, 0)), "no zero amount"
assert usdc.functions.balanceOf(to).call() == 10
print("All invoice tests passed")
