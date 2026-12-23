type Pt = { x: number; y: number };

export function MiniChart(props: {
  points: Pt[];
  color: string;
  label: string;
  xMax: number;
  xTicks: { x: number; label: string }[];
  yMin?: number;
  yMax?: number;
  ink: string;
  inkSoft: string;
  grid: string;
}) {
  const W = 320, H = 150, L = 36, R = 12, T = 14, B = 26;
  const ys = props.points.map((p) => p.y);
  let lo = props.yMin ?? Math.min(...ys), hi = props.yMax ?? Math.max(...ys);
  if (props.yMin === undefined || props.yMax === undefined) {
    if (hi - lo < 2) { lo -= 1; hi += 1; }
    const pad = (hi - lo) * 0.15;
    lo -= pad; hi += pad;
  }
  const px = (x: number) => L + ((x - 1) / Math.max(1, props.xMax - 1)) * (W - L - R);
  const py = (y: number) => T + (1 - (y - lo) / (hi - lo || 1)) * (H - T - B);
  const sorted = [...props.points].sort((a, b) => a.x - b.x);
  const path = sorted.map((p, j) => (j === 0 ? "M" : "L") + px(p.x).toFixed(1) + " " + py(p.y).toFixed(1)).join(" ");
  const fmt = (v: number) => (Math.round(v * 10) / 10).toString().replace(".", ",");
  const ticks = props.yMin !== undefined && props.yMax !== undefined ? [lo, (lo + hi) / 2, hi] : [lo + (hi - lo) * 0.1, (lo + hi) / 2, hi - (hi - lo) * 0.1];
  const showLabels = sorted.length <= 14;
  return (
    <div>
      <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>{props.label}</div>
      <svg viewBox={"0 0 " + W + " " + H} width="100%" role="img" aria-label={props.label} style={{ display: "block" }}>
        {ticks.map((v, j) => (
          <g key={j}>
            <line x1={L} x2={W - R} y1={py(v)} y2={py(v)} stroke={props.grid} strokeWidth={1} />
            <text x={L - 6} y={py(v) + 4} textAnchor="end" fontSize={11} fill={props.inkSoft}>{fmt(v)}</text>
          </g>
        ))}
        {props.xTicks.map((tk) => (
          <text key={tk.x} x={px(tk.x)} y={H - 8} textAnchor="middle" fontSize={11} fill={props.inkSoft}>{tk.label}</text>
        ))}
        {sorted.length > 1 && <path d={path} fill="none" stroke={props.color} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />}
        {sorted.map((p) => (
          <g key={p.x}>
            <circle cx={px(p.x)} cy={py(p.y)} r={sorted.length > 30 ? 2.5 : 4.5} fill={props.color} />
            {showLabels && <text x={px(p.x)} y={py(p.y) - 9} textAnchor="middle" fontSize={11} fontWeight={600} fill={props.ink}>{fmt(p.y)}</text>}
          </g>
        ))}
      </svg>
    </div>
  );
}

export const WEEK_TICKS = [1, 4, 8, 12].map((w) => ({ x: w, label: w + ". hf" }));
