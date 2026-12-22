const pick = (a: string[]) => a[Math.floor(Math.random() * a.length)];

export function makeRoast(s: any) {
  const { estimatedPnlSol: pnl, winRatePercent: win, worstTradeSol: worst, shortestHoldMinutes: hold, bagsStillHeld: bags, tokensScored: n } = s;
  const money =
    pnl <= -10 ? [`${pnl} SOL. That's not trading, that's charity.`, `Down ${-pnl} SOL. The dev thanks you for the new car.`]
    : pnl < 0 ? [`Down ${-pnl} SOL. Slow bleeding is still bleeding.`, `${pnl} SOL. You paid to stare at charts.`]
    : [`Up ${pnl} SOL. Screenshot it before you give it back.`, `+${pnl} SOL. Even a broken clock gets a green candle.`];
  const skill =
    win < 35 ? [`${win}% win rate. Do the opposite of yourself and retire.`, `You won ${win}% of the time. Coins flip better than you.`]
    : win < 55 ? [`${win}% win rate. All that screen time to be a coin flip.`, `${n} tokens and a ${win}% win rate. Perfectly mid.`]
    : [`${win}% win rate. Suspicious. Whose calls are you copying?`, `${win}% wins. Enjoy it while the group chat still likes you.`];
  const extra = [
    `Worst trade: ${worst} SOL. Did you buy the top on purpose?`,
    `Shortest hold: ${hold} minutes. Commitment issues.`,
    `${n} different tokens. Pick a struggle.`,
  ];
  if (bags > 0) extra.push(`Bags still held: ${bags}. They're not coming back.`);
  return [pick(money), pick(skill), pick(extra)].join("\n");
}
