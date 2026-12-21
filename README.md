# SQUID

The OHM fork of Ink (Kraken's L2, chain 57073). Stake SQUID to compound every 8 hours; bond ETH for discounted SQUID that vests over 5 days.

## How it runs

- **Custody:** staked SQUID and bond ETH are sent to the operator's treasury wallet on Ink. The server verifies every deposit on-chain (receipt, sender, recipient, amount, no double credit) before it is booked.
- **Ledger:** the index, 8-hour rebases, staking balances and bond vesting run in `server/index.js` and persist to `DATA_PATH` (defaults to `/data/squid.json` when a `/data` volume exists).
- **Payouts:** unstakes and bond claims join a payout queue (`/api/withdrawals?key=ADMIN_KEY`) that the operator pays from the treasury.
- **Coverage:** the site reads the treasury's SQUID balance from Ink and shows it against everything owed (stakes + queued payouts + unclaimed bond SQUID).

## Run

```
node server/index.js
```

Env: `SQUID_ADDR`, `TREASURY_WALLET`, `ADMIN_KEY`, `DATA_PATH`, `FIXED_APY` (default 2558), `BOND_ETH_DISC` (0.08), `BOND_ETH_MIN` (0.005), `MIN_STAKE` (1000), `LOCK_SEC` (3600), `X_URL`, `GH_URL`, `RPC_URL`.

`contracts/` holds SquidReserve.sol, an unused non-custodial alternative with Foundry tests.
