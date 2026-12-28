# CCTP V2 bridge
1. `approve` USDC on the source testnet
2. `depositForBurn` to Arc (domain 26)
3. Wait for Circle's attestation (sandbox API)
4. `receiveMessage` on Arc mints the USDC

| Contract (testnet) | Address |
|---|---|
| TokenMessengerV2 | `0x8FE6B999Dc680CcFDD5Bf7EB0974218be2542DAA` |
| MessageTransmitterV2 | `0xE737e5cEBEEBa77EFE34D4aa090756590b1CE275` |

You need source-chain ETH for gas and a little USDC on Arc for the last step. An unfinished transfer is saved in the browser and can be resumed.

Reference: https://developers.circle.com/cctp
