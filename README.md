# SQUID ($SQUID)

The OHM fork of Ink (Kraken's L2, chain 57073). Stake SQUID for sSQUID that compounds every 8 hours; bond ETH for discounted, vesting SQUID. Every stake sits in the `SquidReserve` contract, which the owner key cannot drain.

- `contracts/` — `SquidReserve.sol` + Foundry tests (`forge test`)
- `server/` — static site + `/api/config` (no keys, no funds)
- `client/` — the site

Env: `RESERVE_ADDR`, `SQUID_ADDR` (optional), `X_URL`, `GITHUB_URL`, `CHAIN=sepolia` for testnet.

https://squidink.finance
