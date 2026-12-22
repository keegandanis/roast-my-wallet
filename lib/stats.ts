const SOL = "So11111111111111111111111111111111111111112";
const STABLES = ["EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v", "Es9vMFrzaCERmJfrFEEZLsX4VXsx3dp4SzrjVeBzFd1u"];

export async function getStats(wallet: string) {
  const txs: any[] = [];
  let before = "";
  for (let page = 0; page < 10; page++) {
    const url = `https://api-mainnet.helius-rpc.com/v0/addresses/${wallet}/transactions?api-key=${process.env.HELIUS_API_KEY}&limit=100${before && `&before-signature=${before}`}`;
    await new Promise((r) => setTimeout(r, 600));
    const res = await fetch(url);
    if (res.status === 404) { const next = (await res.text()).match(/set to .?([1-9A-Za-z]+)/)?.[1]; if (!next) break; before = next; continue; }
    if (!res.ok) throw new Error(`Helius error ${res.status} ${(await res.text()).slice(0, 200)}`);
    const batch = await res.json();
    if (!batch.length) break;
    txs.push(...batch);
    before = batch[batch.length - 1].signature;
  }

  type Pos = { bought: number; sold: number; cost: number; got: number; first: number; hold?: number };
  const tokens = new Map<string, Pos>();
  for (const tx of txs.reverse()) {
    if (tx.transactionError || tx.type !== "SWAP") continue;
    const delta: Record<string, number> = {};
    for (const t of tx.tokenTransfers ?? []) {
      const sign = (t.toUserAccount === wallet ? 1 : 0) - (t.fromUserAccount === wallet ? 1 : 0);
      if (sign) delta[t.mint] = (delta[t.mint] ?? 0) + sign * t.tokenAmount;
    }
    let sol = (tx.accountData?.find((a: any) => a.account === wallet)?.nativeBalanceChange ?? 0) / 1e9;
    if (Math.abs(sol) < 0.01) sol = delta[SOL] ?? 0;
    const mints = Object.keys(delta).filter((m) => m !== SOL && !STABLES.includes(m) && delta[m] !== 0);
    if (mints.length !== 1) continue; // token-to-token swaps are skipped
    const qty = delta[mints[0]];
    if ((qty > 0 && sol >= 0) || (qty < 0 && sol <= 0)) continue; // not a SOL trade
    const p: Pos = tokens.get(mints[0]) ?? { bought: 0, sold: 0, cost: 0, got: 0, first: tx.timestamp };
    if (qty > 0) { p.bought += qty; p.cost -= sol; }
    else { p.sold -= qty; p.got += sol; p.hold ??= (tx.timestamp - p.first) / 60; }
    tokens.set(mints[0], p);
  }

  // Only score tokens whose buys are inside the fetched history.
  const known = [...tokens.values()].filter((p) => p.bought > 0 && p.sold <= p.bought * 1.001);
  const closed = known.filter((p) => p.sold > 0).map((p) => ({ pnl: p.got - p.cost * (p.sold / p.bought), hold: p.hold! }));
  if (!closed.length) throw new Error("Not enough SOL trades to roast this wallet.");
  const round = (n: number) => Math.round(n * 100) / 100;
  return {
    tokensScored: closed.length,
    estimatedPnlSol: round(closed.reduce((s, c) => s + c.pnl, 0)),
    winRatePercent: Math.round((100 * closed.filter((c) => c.pnl > 0).length) / closed.length),
    worstTradeSol: round(Math.min(...closed.map((c) => c.pnl))),
    shortestHoldMinutes: round(Math.min(...closed.map((c) => c.hold))),
    bagsStillHeld: known.filter((p) => p.sold < p.bought * 0.1).length,
  };
}
