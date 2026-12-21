// SQUID launch tweets and profile copy.  node _studio/tweets.cjs  (prints lengths, fails over 245)  |  --md writes brand/X-KIT.md
'use strict';
const fs = require('fs'), path = require('path');
const U = 'https://squidink.finance', GH = 'https://github.com/SquidOnInk/squid';
const T = [
  ['Launch film', 'squid-ink-12s.mp4', `Every chain got an OHM fork.\n\nInk didn't. Kraken's L2, ETH gas, 1-second blocks, and no (3,3) reserve.\n\n$SQUID is the OHM fork of Ink. Stake, rebase every 8 hours, bond ETH.\n\n${U}`],
  ['Key art', 'squid-g01-keyart.png', `OHM fork on Ink.\n\nStake $SQUID, hold sSQUID, and your balance goes up three times a day without a single click.\n\nInk that spreads while you sleep.\n\n${U}/#stake`],
  ['APY film', 'squid-apy-11s.mp4', `0.3% per epoch.\n3 epochs a day.\n1,095 epochs a year.\n\n1.003^1095 ≈ 26.6x.\n\nThat is 2,558% APY on $SQUID at the launch rate, compounding on Ink.\n\n${U}/#reserve`],
  ['The math', 'squid-g06-apy.png', `The whole (3,3) pitch is one exponent.\n\nSQUID pays 0.3% every 8 hours. Compounded, that is 2,558% APY.\n\nOlympus ran this exact play to a $4.35B market cap.\n\n${U}/docs#rebase`],
  ['Compounding', 'squid-g05-compound.png', `1,000 $SQUID staked at the launch rate:\n\n48 hours → 1,018\n7 days → 1,065\n30 days → 1,309\n1 year → 26,578\n\nNo claiming. No restaking. The index does it.\n\n${U}/#stake`],
  ['Rebase film', 'squid-rebase-11s.mp4', `Stake once on day 0.\n\nNinety rebases later your sSQUID has grown 31%, and you never pressed a button.\n\nEvery 8 hours, anyone can call rebase() and every staker's balance steps up.\n\n${U}/docs#rebase`],
  ['Three paydays', 'squid-g04-rebase.png', `00:00. 08:00. 16:00.\n\nThree paydays a day for $SQUID stakers on Ink.\n\nThe index rises, sSQUID = shares × index, your balance rises with it. Nothing to claim.\n\n${U}/docs#rebase`],
  ['Market caps film', 'squid-mcap-12s.mp4', `Peak market caps of the 2021 (3,3) run:\n\nRebase sector: $8.03B\nOlympus $OHM: $4.35B\nWonderland $TIME: $2.08B\nKlimaDAO $KLIMA: $1.1B+\n\nInk's OHM fork is $SQUID. Day one.\n\n${U}`],
  ['Market caps', 'squid-g10-mcap.png', `Olympus went to $4.35B on Ethereum.\nWonderland went to $2.08B on Avalanche.\n\nEvery chain's OHM fork had its run.\n\nInk's is $SQUID, and it is early.\n\n${U}`],
  ['Custody film', 'squid-vault-11s.mp4', `Where do the staked tokens sit?\n\nNot in a team wallet. In SquidReserve, a contract on Ink.\n\nThe owner key cannot move stakes, cannot touch owed bonds, cannot pause unstaking.\n\n${U}/docs#owner`],
  ['Custody', 'squid-g08-custody.png', `Most OHM forks ask you to trust a multisig.\n\n$SQUID asks you to read a contract.\n\nbalanceOf(reserve) ≥ staked + owed after every call, and the site shows both numbers live.\n\n${U}/#reserve`],
  ['Bond film', 'squid-bond-12s.mp4', `How a $SQUID bond works:\n\n1. Send ETH on Ink\n2. Get SQUID at a discount to market\n3. It vests over 5 days\n4. Claim as it vests\n\nYour SQUID is locked aside the second you bond.\n\n${U}/#bond`],
  ['Bonds', 'squid-g07-bonds.png', `Bonds are how the treasury grows.\n\nYou bring ETH. You get $SQUID below market, vesting over 5 days. The ETH backs the pool.\n\nCheaper SQUID for you, deeper treasury for every staker.\n\n${U}/#bond`],
  ['(3,3) film', 'squid-33-11s.mp4', `The (3,3) square:\n\nyou stake, they stake, both compound at 0.3% every 8 hours.\n\nSell and sell is (-3,-3). Everyone knows which square they want.\n\n${U}/#how`],
  ['Game theory', 'squid-g09-33.png', `Nine outcomes. One pays best.\n\nStake + stake = (3,3).\n\nThat was the meme that built a $8.03B sector in 2021. On Ink it starts with $SQUID.\n\n${U}/#how`],
  ['How it works film', 'squid-how-10s.mp4', `The OHM loop, on Ink:\n\nStake SQUID → hold sSQUID\nRebase every 8h → balance grows\nBond ETH → treasury grows\n\nThen again. 1,095 times a year.\n\n${U}/#how`],
  ['How it works', 'squid-g03-how.png', `Three moving parts:\n\nStake: SQUID into SquidReserve, you hold sSQUID.\nRebase: +0.3% every 8 hours.\nBond: ETH in, discounted SQUID out.\n\nOne contract on Ink runs all of it.\n\n${U}/docs`],
  ['Why Ink', 'squid-g13-ink.png', `Why Ink?\n\nKraken built it. ETH is the gas and the bond asset. 1-second blocks, cents per tx, OP Stack.\n\nEverything an OHM fork needs, and nobody had built one.\n\n${U}`],
  ['The name', 'squid-g02-name.png', `Squids make ink.\n\nInk is the chain.\n\n$SQUID is the reserve that spreads across it, one rebase at a time.\n\nOHM fork. 8-hour epochs. 2,558% APY at launch rate.\n\n${U}/#faq`],
  ['Getting started', 'squid-g11-start.png', `Four steps to staked:\n\n1. Bridge ETH to Ink\n2. Connect Rabby, MetaMask or Kraken Wallet\n3. Stake $SQUID or bond ETH\n4. Sleep\n\nStep 4 is where it compounds.\n\n${U}/#stake`],
  ['Numbers', 'squid-g12-numbers.png', `$SQUID by the numbers:\n\n8h epochs\n3 rebases a day\n2,558% APY at launch rate\n0.5% hard cap per epoch\n5-day bond vesting\n0 ways for the team to touch a stake\n\n${U}/docs`],
  ['We are live', 'squid-g14-live.png', `$SQUID is live on Ink.\n\nStaking is open. Bonds are open. The next rebase is under 8 hours away.\n\nThe OHM fork of Ink, 2,558% APY at launch rate, stakes held by contract.\n\n${U}/#stake`],
  ['Open source', 'squid-g08-custody.png', `$SQUID is open source.\n\nSquidReserve.sol, the tests (including a fuzz test that the contract always covers every stake), and the site.\n\nRead it before you stake:\n${GH}\n\n${U}/docs`],
  ['Thread opener', 'squid-pfp.png', `Ink just got its OHM fork. 🦑\n\n$SQUID: stake, rebase every 8 hours, bond ETH. 2,558% APY at launch rate.\n\nThe 2021 (3,3) play, on Kraken's chain.\n\n${U}`],
];
const BIOS = [
  `The OHM fork of Ink. Stake $SQUID, compound every 8 hours, bond ETH. Stakes held by contract. squidink.finance`,
  `Ink that spreads while you sleep. 🦑 (3,3) reserve on Kraken's Ink chain. $SQUID`,
  `OHM fork on Ink · 2,558% APY at launch rate · 3 rebases a day · open source`,
];
const DEX = `SQUID is the OHM fork of Ink, Kraken's L2. Stake $SQUID for sSQUID that compounds every 8 hours (0.3% per epoch, 2,558% APY at the launch rate), or bond ETH for SQUID below market with 5-day vesting. Every stake sits in the SquidReserve contract on Ink: the team key cannot move stakes or pause unstaking.`;
const len = (s) => [...s.replace(/\r/g, '')].length;
let bad = 0;
T.forEach(([n, a, t], i) => { const L = len(t); if (L > 245 || !t.includes(U)) bad++; console.log(String(i + 1).padStart(2), String(L).padStart(3), L > 245 ? 'OVER' : '', t.includes(U) ? '' : 'NO LINK', n); });
BIOS.forEach((b, i) => console.log('bio', i + 1, len(b)));
console.log('dex', len(DEX));
if (process.argv.includes('--md')) {
  const box = (s) => '```\n' + s + '\n```';
  const md = `# SQUID ($SQUID) — X kit\n\nDomain: ${U} · launch rate assumed 0.3% per 8h epoch (2,558% APY). If you deploy with another rate, tell me and I'll redo the numbers.\n\n## Bios\n\n${BIOS.map(box).join('\n\n')}\n\n## DexScreener description\n\n${box(DEX)}\n\nLinks for the DexScreener form: website ${U} · X (handle TBD) · GitHub ${GH}\n\n## Tweets\n\n` +
    T.map(([n, a, t], i) => `### ${i + 1}. ${n}\nAttach: \`brand/${a}\`\n\n${box(t)}`).join('\n\n') + '\n';
  fs.writeFileSync(path.join(__dirname, '..', 'brand', 'X-KIT.md'), md); console.log('wrote X-KIT.md');
}
process.exit(bad ? 1 : 0);
