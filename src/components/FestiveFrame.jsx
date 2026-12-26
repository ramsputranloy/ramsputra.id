import "./FestiveFrame.css";

function CornerSprig() {
  const branches = [
    [10, 14, 142, 22], [12, 15, 95, 62], [12, 17, 48, 119],
    [20, 22, 115, 45], [15, 27, 65, 91], [31, 19, 89, 38],
  ];
  return (
    <svg viewBox="0 0 180 155" fill="none" aria-hidden="true">
      {branches.map(([x, y, endX, endY], index) => (
        <g key={index}>
          <path d={"M" + x + " " + y + " L" + endX + " " + endY} stroke="#527a50" strokeWidth="2.5" />
          {Array.from({ length: 12 }, (_, n) => {
            const t = (n + 1) / 13;
            const px = x + (endX - x) * t;
            const py = y + (endY - y) * t;
            const dx = endX - x;
            const dy = endY - y;
            const length = Math.hypot(dx, dy);
            const ux = dx / length;
            const uy = dy / length;
            const size = 12 * (1 - t * .55);
            return [-1, 1].map((side) => (
              <path key={side} d={"M" + px + " " + py + " l" + (ux * size - uy * size * side) + " " + (uy * size + ux * size * side)}
                stroke={n % 3 === 0 ? "#80a77a" : "#3b694b"} strokeWidth="2.3" strokeLinecap="round" />
            ));
          })}
        </g>
      ))}
      <path d="M70 24v38 M35 45v43 M106 24v21" stroke="#c9a55a" strokeWidth="1.5" />
      <g className="festive-ornament">
        <rect x="64" y="60" width="12" height="6" rx="2" fill="#e4bd6c" />
        <circle cx="70" cy="76" r="12" fill="#b73142" />
        <ellipse cx="66" cy="72" rx="3" ry="5" fill="#ef8580" opacity=".7" />
        <rect x="29" y="85" width="12" height="6" rx="2" fill="#e4bd6c" />
        <circle cx="35" cy="101" r="12" fill="#c59b43" />
        <path d="M24 98q11 7 22 0 M24 104q11 7 22 0" stroke="#f4d68c" strokeWidth="1.5" />
        <path d="m106 43 3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1z" fill="#e6bd66" />
      </g>
    </svg>
  );
}

export default function FestiveFrame() {
  return (
    <div className="festive-frame" aria-hidden="true">
      <div className="festive-lights" />
      <div className="festive-corner festive-left"><CornerSprig /></div>
      <div className="festive-corner festive-right"><CornerSprig /></div>
      <div className="festive-corner festive-bottom-left"><CornerSprig /></div>
      <div className="festive-corner festive-bottom-right"><CornerSprig /></div>
      <div className="festive-side-lights festive-side-left" />
      <div className="festive-side-lights festive-side-right" />
      <div className="festive-snow">
        {Array.from({ length: 14 }, (_, index) => (
          <i key={index} style={{
            "--snow-x": (index % 2 ? 90 + index % 5 : 4 + index % 5) + "%",
            "--snow-delay": (-index * 0.73) + "s",
            "--snow-duration": (4 + index % 4) + "s",
          }} />
        ))}
      </div>
      <div className="festive-spark festive-spark-left">✦</div>
      <div className="festive-spark festive-spark-right">✧</div>
    </div>
  );
}
