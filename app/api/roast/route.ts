import { makeRoast } from "../../../lib/roast";
import { getStats } from "../../../lib/stats";

// In-memory only: swap for Redis or Supabase before serving real traffic.
const cache = new Map<string, { at: number; data: unknown }>();
const hits = new Map<string, number[]>();

export async function POST(req: Request) {
  const { wallet } = await req.json().catch(() => ({}));
  if (typeof wallet !== "string" || !/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(wallet))
    return Response.json({ error: "That isn't a Solana address." }, { status: 400 });
  const cached = cache.get(wallet);
  if (cached && Date.now() - cached.at < 3_600_000) return Response.json(cached.data);

  const ip = req.headers.get("x-forwarded-for") ?? "local";
  const recent = (hits.get(ip) ?? []).filter((t) => Date.now() - t < 60_000);
  if (recent.length >= 5) return Response.json({ error: "Too many roasts. Wait a minute." }, { status: 429 });
  hits.set(ip, [...recent, Date.now()]);

  try {
    const stats = await getStats(wallet);
    const roast = makeRoast(stats);
    const data = { stats, roast };
    cache.set(wallet, { at: Date.now(), data });
    return Response.json(data);
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 500 });
  }
}
