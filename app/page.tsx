"use client";
import { useEffect, useState } from "react";
import { Space_Grotesk } from "next/font/google";

const font = Space_Grotesk({ subsets: ["latin"] });
const LOADING = ["Digging through your trades…", "Counting the rugs…", "Finding your worst entry…", "Preheating the roast…"];

function makeCard(stats: any, roast: string) {
  const c = document.createElement("canvas");
  c.width = c.height = 1080;
  const x = c.getContext("2d")!;
  const color = stats.estimatedPnlSol < 0 ? "#FF4D6D" : "#B6FF3B";
  x.fillStyle = "#090909"; x.fillRect(0, 0, 1080, 1080);
  const glow = x.createRadialGradient(900, 100, 0, 900, 100, 800);
  glow.addColorStop(0, color + "40"); glow.addColorStop(1, color + "00");
  x.fillStyle = glow; x.fillRect(0, 0, 1080, 1080);
  x.strokeStyle = color; x.lineWidth = 8; x.strokeRect(30, 30, 1020, 1020);
  x.fillStyle = "#fff"; x.font = "bold 40px system-ui"; x.fillText("ROAST MY WALLET", 80, 130);
  x.fillStyle = color; x.font = "bold 150px system-ui"; x.fillText(`${stats.estimatedPnlSol} SOL`, 80, 310, 920);
  x.fillStyle = "#999"; x.font = "34px system-ui";
  x.fillText(`Estimated PnL, win rate ${stats.winRatePercent}%, worst trade ${stats.worstTradeSol} SOL`, 80, 380, 920);
  x.fillStyle = "#fff"; x.font = "42px system-ui";
  let y = 490;
  for (const para of roast.split("\n").filter(Boolean)) {
    let line = "";
    for (const word of para.split(" ")) {
      if (line && x.measureText(`${line} ${word}`).width > 920) { x.fillText(line, 80, y); y += 56; line = word; }
      else line = line ? `${line} ${word}` : word;
    }
    x.fillText(line, 80, y, 920); y += 82;
  }
  x.fillStyle = color; x.fillText(location.host, 80, 1000, 920);
  return c.toDataURL("image/png");
}

function Stat({ label, value, unit, i }: { label: string; value: number; unit: string; i: number }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const start = performance.now();
    let id = 0;
    const tick = (t: number) => {
      const p = Math.min(Math.max((t - start) / 1200, 0), 1);
      setN(value * (1 - Math.pow(1 - p, 3)));
      if (p < 1) id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [value]);
  return (
    <div className="stat rise" style={{ animationDelay: `${i * 0.12}s` }}>
      <b style={{ color: value < 0 ? "#FF4D6D" : "#B6FF3B" }}>{Number.isInteger(value) ? Math.round(n) : n.toFixed(2)}{unit}</b>
      <span>{label}</span>
    </div>
  );
}

export default function Home() {
  const [wallet, setWallet] = useState("");
  const [result, setResult] = useState<any>(null);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!busy) return;
    const id = setInterval(() => setStep((s) => (s + 1) % LOADING.length), 1800);
    return () => clearInterval(id);
  }, [busy]);

  async function roast() {
    if (busy || !wallet.trim()) return;
    setBusy(true); setMsg(""); setResult(null); setStep(0);
    try {
      const res = await fetch("/api/roast", { method: "POST", body: JSON.stringify({ wallet: wallet.trim() }) });
      const d = await res.json();
      if (d.error) setMsg(d.error); else setResult({ ...d, card: makeCard(d.stats, d.roast) });
    } catch { setMsg("Something broke. Try again."); }
    setBusy(false);
  }

  return (
    <main className={font.className}>
      <style>{CSS}</style>
      <div className="blob a" /><div className="blob b" />
      <h1 className="rise">Roast My <em>Wallet</em></h1>
      <p className="rise sub">Paste a Solana address. No connecting, no signing.</p>
      <div className="row rise">
        <input aria-label="Solana address" placeholder="Wallet address" value={wallet}
          onChange={(e) => setWallet(e.target.value)} onKeyDown={(e) => e.key === "Enter" && roast()} />
        <button onClick={roast} disabled={busy}>{busy ? "Cooking…" : "Roast me"}</button>
      </div>
      {busy && (<div className="loading" role="status"><div className="ring" /><p key={step} className="rise">{LOADING[step]}</p></div>)}
      {msg && <p className="error" role="alert">{msg}</p>}
      {result && (<>
        <div className="stats">
          <Stat i={0} label="Est. PnL (SOL)" value={result.stats.estimatedPnlSol} unit="" />
          <Stat i={1} label="Win rate" value={result.stats.winRatePercent} unit="%" />
          <Stat i={2} label="Tokens" value={result.stats.tokensScored} unit="" />
        </div>
        <img className="card" src={result.card} alt={result.roast} />
        <a className="dl rise" href={result.card} download="roast.png">Download card</a>
      </>)}
      <small>PnL is an estimate from up to 1,000 recent transactions. Entertainment only.</small>
    </main>
  );
}

const CSS = `
body { overflow-x: hidden; }
main { max-width: 580px; margin: 0 auto; padding: 72px 20px; text-align: center; }
.blob { position: fixed; z-index: -1; width: 460px; height: 460px; border-radius: 50%; filter: blur(120px); opacity: .22; animation: drift 12s ease-in-out infinite alternate; }
.a { background: #B6FF3B; top: -140px; left: -120px; }
.b { background: #8B5CF6; bottom: -160px; right: -120px; animation-delay: -6s; }
h1 { font-size: clamp(40px, 11vw, 68px); line-height: 1; margin: 0; letter-spacing: -2px; }
h1 em { font-style: normal; background: linear-gradient(90deg, #B6FF3B, #3BFFD0, #B6FF3B); background-size: 200%; -webkit-background-clip: text; background-clip: text; color: transparent; animation: shine 3s linear infinite; }
.sub { color: #aaa; margin: 18px 0 28px; }
.row { display: flex; flex-wrap: wrap; gap: 10px; }
input, button { font: inherit; border-radius: 14px; padding: 16px; }
input { flex: 1; min-width: 220px; background: #141414cc; color: #fff; border: 1px solid #333; transition: .25s; }
input:focus { outline: none; border-color: #B6FF3B; box-shadow: 0 0 24px #B6FF3B55; }
button { background: #B6FF3B; color: #090909; font-weight: 700; border: 0; cursor: pointer; animation: pulse 2s infinite; transition: transform .15s; }
button:hover { transform: translateY(-3px) rotate(-1deg); }
button:active { transform: scale(.95); }
.loading { padding-top: 40px; color: #ccc; }
.ring { width: 64px; height: 64px; margin: 0 auto; border-radius: 50%; border: 5px solid #222; border-top-color: #B6FF3B; animation: spin .8s linear infinite; }
.error { color: #FF4D6D; animation: shake .4s; }
.stats { display: flex; gap: 10px; margin-top: 28px; }
.stat { flex: 1; min-width: 0; background: #141414cc; border: 1px solid #262626; border-radius: 14px; padding: 14px 6px; }
.stat b { display: block; font-size: 24px; }
.stat span { font-size: 12px; color: #999; }
.card { width: 100%; margin-top: 16px; border-radius: 18px; animation: flip .9s .35s both cubic-bezier(.2,1.3,.4,1); transition: transform .3s; }
.card:hover { transform: scale(1.03) rotate(1deg); }
.dl { display: inline-block; margin-top: 16px; padding: 14px 28px; border: 1px solid #B6FF3B; border-radius: 14px; color: #B6FF3B; text-decoration: none; }
small { display: block; margin-top: 32px; color: #777; }
.rise { animation: rise .6s both; }
@keyframes rise { from { opacity: 0; transform: translateY(18px); } }
@keyframes shine { to { background-position: 200%; } }
@keyframes drift { to { transform: translate(120px, 90px) scale(1.25); } }
@keyframes pulse { 50% { box-shadow: 0 0 28px #B6FF3B88; } }
@keyframes spin { to { transform: rotate(360deg); } }
@keyframes shake { 25% { transform: translateX(-10px); } 75% { transform: translateX(10px); } }
@keyframes flip { from { opacity: 0; transform: perspective(900px) rotateY(90deg) scale(.8); } }
@media (prefers-reduced-motion: reduce) { * { animation: none !important; transition: none !important; } }
`;
