import { ImageResponse } from "next/og";

export const alt = "Luiz Silva, desenvolvedor full stack: um barco navegando entre ilhas coloridas";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const ISLES = [
  { x: 900, y: 190, r: 120, color: "#ffb52e" },
  { x: 1080, y: 500, r: 80, color: "#e8449f" },
  { x: 690, y: 540, r: 62, color: "#2f9e57" },
];

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#22b8c6", color: "#062b40" }}>
        <svg width="1200" height="630" viewBox="0 0 1200 630" style={{ position: "absolute" }}>
          {ISLES.map(({ x, y, r, color }) => (
            <g key={color}>
              <circle cx={x} cy={y} r={r * 1.75} fill="#55cfd2" />
              <circle cx={x} cy={y} r={r * 1.4} fill="#8fe3de" />
              <circle cx={x} cy={y} r={r * 1.1} fill="#ffe7a3" />
              <circle cx={x} cy={y} r={r} fill={color} />
            </g>
          ))}
          {[0.45, 0.8, 0.55, 1, 0.6, 0.85, 0.4].map((level, n) => (
            <rect key={n} x={835 + n * 20} y={190 - level * 52} width="11" height={level * 104} fill="#062b40" />
          ))}
          <path d="M330 560Q440 500 520 420" stroke="#fff" strokeWidth="6" strokeDasharray="16 12" fill="none" />
          <g transform="translate(560 385) rotate(-38) scale(1.9)">
            <path d="M34 0Q14 -15 -24 -11L-24 11Q14 15 34 0Z" fill="#fff" stroke="#062b40" strokeWidth="3" />
            <path d="M9 -24Q24 0 9 24Q13 0 9 -24ZM-6 -17Q6 0 -6 17Q-2 0 -6 -17Z" fill="#d4264a" />
          </g>
        </svg>
        <div style={{ display: "flex", flexDirection: "column", padding: 72 }}>
          <div style={{ fontSize: 104, fontWeight: 800, letterSpacing: -4 }}>Luiz Silva</div>
          <div style={{ fontSize: 40, marginTop: 8 }}>Desenvolvedor full stack</div>
        </div>
      </div>
    ),
    size,
  );
}
