/**
 * Semicircular gauge, hand-rolled SVG (no chart dependency).
 *
 * Value 0..100 maps to an angle of 180deg (far left) .. 0deg (far right),
 * measured from the +x axis with y pointing up. The colored arc and needle
 * both track the value; hue shifts red -> green as jubilance rises.
 */

const CX = 100;
const CY = 100;
const R = 80; // arc radius
const NEEDLE = 66;

function polar(deg: number, r: number): [number, number] {
  const rad = (deg * Math.PI) / 180;
  // SVG y grows downward, so subtract the sine to point "up".
  return [CX + r * Math.cos(rad), CY - r * Math.sin(rad)];
}

function angleFor(value: number): number {
  const clamped = Math.max(0, Math.min(100, value));
  return 180 * (1 - clamped / 100);
}

/** Upper-semicircle arc path from startDeg to endDeg (startDeg > endDeg). */
function arc(startDeg: number, endDeg: number): string {
  const [x0, y0] = polar(startDeg, R);
  const [x1, y1] = polar(endDeg, R);
  // sweep-flag 1 draws over the top; arcs here are always <= 180deg.
  return `M ${x0} ${y0} A ${R} ${R} 0 0 1 ${x1} ${y1}`;
}

export function Gauge({ value }: { value: number }) {
  const deg = angleFor(value);
  const [nx, ny] = polar(deg, NEEDLE);
  const hue = Math.round((Math.max(0, Math.min(100, value)) / 100) * 120); // 0=red,120=green

  return (
    <svg
      viewBox="0 0 200 150"
      width="100%"
      role="img"
      aria-label={`Jubilance ${value.toFixed(0)} out of 100`}
    >
      {/* track */}
      <path
        d={arc(180, 0)}
        fill="none"
        stroke="#2a2f3a"
        strokeWidth={14}
        strokeLinecap="round"
      />
      {/* value */}
      <path
        d={arc(180, deg)}
        fill="none"
        stroke={`hsl(${hue} 70% 50%)`}
        strokeWidth={14}
        strokeLinecap="round"
      />
      {/* needle */}
      <line
        x1={CX}
        y1={CY}
        x2={nx}
        y2={ny}
        stroke="#e8eaed"
        strokeWidth={3}
        strokeLinecap="round"
      />
      <circle cx={CX} cy={CY} r={5} fill="#e8eaed" />
      {/* readout */}
      <text
        x={CX}
        y={138}
        textAnchor="middle"
        fontSize={32}
        fontWeight={700}
        fill="#e8eaed"
      >
        {value.toFixed(0)}
      </text>
    </svg>
  );
}
