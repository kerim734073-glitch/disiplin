import { useEffect, useState, type CSSProperties } from "react";

export function Timers(props: { color: string; ink: string; soft: string; edge: string; bg: string }) {
  const [rest, setRest] = useState(0);
  const [restRun, setRestRun] = useState(false);
  const [ivWork, setIvWork] = useState(30);
  const [ivRest] = useState(15);
  const [ivRounds, setIvRounds] = useState(4);
  const [ivLeft, setIvLeft] = useState(0);
  const [ivPhase, setIvPhase] = useState<"work" | "rest" | "done" | "idle">("idle");
  const [ivRound, setIvRound] = useState(1);
  const [ivRun, setIvRun] = useState(false);

  useEffect(() => {
    if (!restRun) return;
    const id = setInterval(() => setRest((v) => (v <= 1 ? 0 : v - 1)), 1000);
    return () => clearInterval(id);
  }, [restRun]);
  useEffect(() => { if (rest === 0) setRestRun(false); }, [rest]);

  useEffect(() => {
    if (!ivRun) return;
    const id = setInterval(() => setIvLeft((v) => v - 1), 1000);
    return () => clearInterval(id);
  }, [ivRun]);
  useEffect(() => {
    if (!ivRun || ivLeft > 0) return;
    if (ivPhase === "work") {
      if (ivRound >= ivRounds) { setIvPhase("done"); setIvRun(false); setIvLeft(0); }
      else { setIvPhase("rest"); setIvLeft(ivRest); }
    } else if (ivPhase === "rest") {
      setIvPhase("work"); setIvRound((r) => r + 1); setIvLeft(ivWork);
    }
  }, [ivLeft, ivRun, ivPhase, ivRound, ivRounds, ivRest, ivWork]);

  const mmss = (s: number) => Math.floor(Math.max(0, s) / 60) + ":" + String(Math.max(0, s) % 60).padStart(2, "0");
  const b: CSSProperties = { padding: "10px 12px", minHeight: 44, borderRadius: 10, border: "1.5px solid " + props.color, background: "transparent", color: props.ink, fontSize: 14, fontWeight: 700, cursor: "pointer" };
  const startRest = (s: number) => { setRest(s); setRestRun(true); };

  return (
    <div style={{ display: "grid", gap: 12 }}>
      <div style={{ padding: 12, borderRadius: 12, border: "1px solid " + props.edge, background: props.bg }}>
        <div style={{ fontSize: 14, fontWeight: 800, color: props.ink }}>Dinlenme sayacı</div>
        <div style={{ fontSize: 40, fontWeight: 800, color: rest === 0 && !restRun ? props.soft : props.color, textAlign: "center", margin: "4px 0" }}>{mmss(rest)}</div>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", justifyContent: "center" }}>
          {[30, 45, 60, 90].map((s) => <button key={s} type="button" style={b} onClick={() => startRest(s)}>{s} sn</button>)}
          <button type="button" style={b} onClick={() => setRestRun((r) => (rest > 0 ? !r : r))}>{restRun ? "Duraklat" : "Devam"}</button>
          <button type="button" style={b} onClick={() => { setRestRun(false); setRest(0); }}>Sıfırla</button>
        </div>
      </div>
      <div style={{ padding: 12, borderRadius: 12, border: "1px solid " + props.edge, background: props.bg }}>
        <div style={{ fontSize: 14, fontWeight: 800, color: props.ink }}>Kondisyon devresi sayacı</div>
        <div style={{ fontSize: 13, color: props.soft, marginTop: 2 }}>Çalışma {ivWork} sn · dinlenme {ivRest} sn · {ivRounds} tur</div>
        <div style={{ textAlign: "center", margin: "4px 0" }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: props.ink }}>
            {ivPhase === "idle" ? "Hazır" : ivPhase === "done" ? "Devre bitti!" : (ivPhase === "work" ? "ÇALIŞ" : "DİNLEN") + " · tur " + ivRound + " / " + ivRounds}
          </div>
          <div style={{ fontSize: 40, fontWeight: 800, color: ivPhase === "rest" ? props.soft : props.color }}>{mmss(ivPhase === "idle" ? ivWork : ivLeft)}</div>
        </div>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", justifyContent: "center" }}>
          <button type="button" style={b} onClick={() => { setIvPhase("work"); setIvRound(1); setIvLeft(ivWork); setIvRun(true); }}>Başlat</button>
          <button type="button" style={b} onClick={() => setIvRun((r) => (ivPhase === "work" || ivPhase === "rest" ? !r : r))}>{ivRun ? "Duraklat" : "Devam"}</button>
          <button type="button" style={b} onClick={() => { setIvRun(false); setIvPhase("idle"); setIvLeft(0); setIvRound(1); }}>Sıfırla</button>
        </div>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", justifyContent: "center", marginTop: 6 }}>
          <button type="button" style={b} onClick={() => setIvRounds((r) => Math.max(1, r - 1))}>Tur −</button>
          <button type="button" style={b} onClick={() => setIvRounds((r) => Math.min(10, r + 1))}>Tur +</button>
          <button type="button" style={b} onClick={() => { setIvWork((w) => (w === 30 ? 40 : w === 40 ? 20 : 30)); }}>{ivWork} sn çalışma</button>
        </div>
      </div>
    </div>
  );
}
