import { ImageResponse } from "next/og";

import { buildShape } from "@/lib/points/shapes";

export const alt = "Luiz Silva, desenvolvedor full stack: um barco feito de pontos no mar";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** O barco de pontos do site, visto de frente e parado. */
function boat() {
  const points = buildShape("barco", 5000);
  let path = "";
  for (let i = 0; i < points.length; i += 4) {
    const [x, y, z] = points.subarray(i, i + 3);
    const depth = 3.4 - z;
    const px = 890 + (x * 900) / depth;
    const py = 400 - ((y * 0.95 - z * 0.22) * 900) / depth;
    if (px > 0 && px < size.width && py > 0 && py < size.height)
      path += `M${px.toFixed(1)} ${py.toFixed(1)}h2v2h-2z`;
  }
  return path;
}

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#000", color: "#fff" }}>
        <svg width="1200" height="630" viewBox="0 0 1200 630" style={{ position: "absolute" }}>
          <path d={boat()} fill="#bdbdbd" />
        </svg>
        <div style={{ display: "flex", flexDirection: "column", padding: 72, lineHeight: 1 }}>
          <div style={{ fontSize: 100, letterSpacing: -4 }}>Luiz Silva</div>
          <div style={{ fontSize: 46, marginTop: 20, color: "#a0a0a0" }}>Desenvolvedor full stack</div>
        </div>
      </div>
    ),
    size,
  );
}
