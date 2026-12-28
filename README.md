# ✈️ ArcPay

Send, request and bridge USDC on **Arc Testnet** from your own wallet.

**Live:** https://arcpaycircle.vercel.app

![ArcPay desktop](screenshots/desktop.png)

## Features
- Send USDC and view your balance
- Payment requests with a link and QR code
- On-chain payment status check and shareable receipts
- Bridge USDC from Base Sepolia or Ethereum Sepolia with Circle CCTP V2
- No accounts, no backend, non-custodial

## Status
Testnet demo. Wallet payments and the CCTP bridge have **not yet been verified end to end**.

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
| `docs/` | How it works |

## Docs
- [Payment requests](docs/payments.md)
- [CCTP bridge](docs/cctp.md)
- [Security](SECURITY.md)

## Disclaimer
Independent project, not affiliated with or endorsed by Circle or Arc.

## Mobile
<img src="screenshots/mobile.png" width="300" alt="ArcPay mobile">
