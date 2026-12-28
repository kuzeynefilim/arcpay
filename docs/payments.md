# Payment requests
A request link carries `to`, `amount`, `memo` and `b` (the Arc block when it was created).

The payer checks the details and approves the transfer in their wallet.

**Status check:** searches USDC `Transfer` events to the recipient from block `b` (up to 200,000 blocks), accepting an amount up to 0.1% below the request to allow for bridge fees. A match is not proof that it paid this particular request: another transfer of a similar amount also matches.

**Receipt:** `?tx=<hash>` reads the transaction from Arc. The memo is never stored on-chain.
