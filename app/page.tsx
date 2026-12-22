"use client";
import { useState } from "react";

function makeCard(stats: any, roast: string) {
  const c = document.createElement("canvas");
  c.width = c.height = 1080;
  const x = c.getContext("2d")!;
  x.fillStyle = "#090909"; x.fillRect(0, 0, 1080, 1080);
  x.fillStyle = "#fff"; x.font = "40px system-ui"; x.fillText("Estimated PnL", 80, 130);
  x.fillStyle = "#B6FF3B"; x.font = "bold 150px system-ui";
  x.fillText(`${stats.estimatedPnlSol} SOL`, 80, 290, 920);
  x.fillStyle = "#999"; x.font = "34px system-ui";
  x.fillText(`Win rate ${stats.winRatePercent}%, worst trade ${stats.worstTradeSol} SOL`, 80, 370, 920);
  x.fillStyle = "#fff"; x.font = "42px system-ui";
  let y = 480;
  for (const para of roast.split("\n").filter(Boolean)) {
    let line = "";
    for (const word of para.split(" ")) {
      if (line && x.measureText(`${line} ${word}`).width > 920) { x.fillText(line, 80, y); y += 56; line = word; }
      else line = line ? `${line} ${word}` : word;
    }
    x.fillText(line, 80, y, 920); y += 80;
  }
  x.fillStyle = "#B6FF3B"; x.fillText(location.host, 80, 1020);
  return c.toDataURL("image/png");
}

export default function Home() {
  const [wallet, setWallet] = useState("");
  const [card, setCard] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function roast() {
    setBusy(true); setMsg(""); setCard("");
    try {
      const res = await fetch("/api/roast", { method: "POST", body: JSON.stringify({ wallet: wallet.trim() }) });
      const d = await res.json();
      if (d.error) setMsg(d.error); else setCard(makeCard(d.stats, d.roast));
    } catch { setMsg("Something broke. Try again."); }
    setBusy(false);
  }

  const box = { padding: 14, borderRadius: 8, border: "1px solid #333", fontSize: 16 };
  return (
    <main style={{ maxWidth: 560, margin: "0 auto", padding: "64px 20px" }}>
      <h1 style={{ fontSize: 48 }}>Roast My Wallet</h1>
      <p>Paste a Solana address. No connecting, no signing.</p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        <input aria-label="Solana address" placeholder="Wallet address" value={wallet} onChange={(e) => setWallet(e.target.value)} style={{ ...box, flex: 1, background: "#141414", color: "#fff" }} />
        <button onClick={roast} disabled={busy} style={{ ...box, background: "#B6FF3B", color: "#090909", fontWeight: 700 }}>{busy ? "Roasting…" : "Roast me"}</button>
      </div>
      <p role="alert">{msg}</p>
      {card && (<>
        <img src={card} alt="Your roast card" style={{ width: "100%", border: "1px solid #333" }} />
        <p><a href={card} download="roast.png" style={{ color: "#B6FF3B" }}>Download card</a></p>
      </>)}
      <p style={{ color: "#999", fontSize: 13 }}>PnL is an estimate from up to 1,000 recent transactions. Entertainment only.</p>
    </main>
  );
}
