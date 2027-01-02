# ✈️ ArcPay

Send, request and bridge USDC on **Arc Testnet** from your own wallet.

**Live:** https://payonarc.vercel.app

![ArcPay desktop](screenshots/desktop.png)

## Features
- Send USDC and view your balance
- Payment requests with a link and QR code
- On-chain payment status check and shareable receipts
- Bridge USDC from Base Sepolia or Ethereum Sepolia with Circle CCTP V2
- My invoices list with due dates and CSV export
- Transaction history
- English and Turkish; main interface also in Spanish, French, German, Russian and Chinese
- Night mode
- [Checkout button](docs/checkout.md) for other websites ([demo](https://payonarc.vercel.app/checkout-demo.html))
- Step-by-step CCTP transfer tracker
- Checkout success callback and [developer page](https://payonarc.vercel.app/developers.html)
- No accounts, no backend, non-custodial

## Status
Testnet demo. Sending USDC and on-chain receipts work on Arc Testnet ([example transaction](https://explorer.testnet.arc.io/tx/0xa6359b1c37e74528f294f1a43bed96646be961a8eebc56e70301498bdf4d4e58)). Invoice contract payment is verified on Arc Testnet ([example invoice payment](https://explorer.testnet.arc.io/tx/0x3890afdca3f350972261c5f4a8468e2ab7395e06ecadd5375845f957d1566ea4)). The CCTP bridge has **not yet been verified end to end**.

## Smart contract
`contracts/ArcPayInvoices.sol` marks each invoice as paid on-chain and blocks double payment. It never holds funds. Deployed on Arc Testnet: [`0xaf75Be7406B38BEA32eADB0d068F2FFaA0C94Fc2`](https://explorer.testnet.arc.io/address/0xaf75Be7406B38BEA32eADB0d068F2FFaA0C94Fc2).

Tests: `npm ci && pip install -r requirements.txt && npm run compile && npm test`. The contract has not been audited.

## Run locally
```bash
python3 -m http.server 8000
```
Open http://localhost:8000. No build step.

## Project structure
| Path | Content |
|---|---|
| `index.html` | Page markup |
| `assets/style.css` | Styles |
| `js/wallet.js` | Wallet connection, balance, transfers |
| `js/payments.js` | Payment links, QR, status, receipts |
| `js/bridge.js` | CCTP V2 bridge |
| `js/nav.js` | Home link |
| `js/config.js` | Invoice contract address |
| `js/invoice.js` | Pay and verify invoices on-chain |
| `js/theme.js` | Night mode, menu scrolling |
| `contracts/` | Solidity invoice contract |
| `test/` | Contract tests (run in CI) |
| `js/extras.js` | Invoices, history, language |
| `js/tabs.js` | Tabs and Turkish text |
| `js/more.js` | Due dates, sharing, CSV |
| `js/demo.js` | Live demo card |
| `docs/` | How it works |

## Docs
- [Payment requests](docs/payments.md)
- [CCTP bridge](docs/cctp.md)
- [Security](SECURITY.md)

## Disclaimer
Independent project, not affiliated with or endorsed by Circle or Arc.

## Mobile
<img src="screenshots/mobile.png" width="300" alt="ArcPay mobile">
