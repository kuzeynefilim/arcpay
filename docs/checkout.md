# ArcPay Checkout
Add a USDC payment button (Arc **Testnet**) to any site. No backend or account.

## HTML
```html
<a data-arcpay
   data-to="0xYourWallet" data-amount="12.50" data-invoice="order-1042"
   data-description="Order 1042" data-merchant="My Shop"
   href="https://payonarc.vercel.app/?to=0xYourWallet&amount=12.50&id=order-1042">Pay with ArcPay</a>
<script src="https://payonarc.vercel.app/checkout.js"></script>
```
The `href` is the fallback when JavaScript does not run.

## JavaScript
```html
<div id="pay"></div>
<script src="https://payonarc.vercel.app/checkout.js"></script>
<script>
  ArcPay.button(document.getElementById("pay"), {
    to: "0xYourWallet", amount: "12.50", invoice: "order-1042",
    description: "Order 1042", merchant: "My Shop", newTab: true
  });
</script>
```

## Options
| Option | Required | Meaning |
|---|---|---|
| `to` | yes | Recipient wallet address |
| `amount` | yes | USDC, up to 6 decimals |
| `invoice` | yes | Unique per order, 1-64 of `A-Z a-z 0-9 . : _ -` |
| `description` | no | Up to 80 characters |
| `merchant` | no | Up to 40 characters, shown as unverified |
| `label`, `newTab` | no | Button text, open in a new tab |

## Flow
The buyer clicks, checks the details on ArcPay, approves USDC, pays through the invoice contract and gets a receipt.

## Verify on your side before shipping anything
Links and redirects can be edited by the buyer. Check the contract with **your own** values:
```js
const provider = new ethers.JsonRpcProvider("https://rpc.testnet.arc.io");
const c = new ethers.Contract("0xaf75Be7406B38BEA32eADB0d068F2FFaA0C94Fc2", [
  "function key(bytes32,address,uint256) pure returns (bytes32)",
  "function paid(bytes32) view returns (bool)"], provider);
const paid = await c.paid(await c.key(ethers.id("order-1042"), "0xYourWallet", ethers.parseUnits("12.50", 6)));
```
## Success callback
Pass `onSuccess` (JavaScript) or `data-events` and listen for `arcpay:success`. Both return `invoice`, `txHash` and `alreadyPaid`. `successUrl` must be https. It is a browser signal, not server-side proof. There are no webhooks.
