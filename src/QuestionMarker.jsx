// Phase 5 D-05: the mark on a question space. It is a graphic with no words of its own; the accessible name
// comes from the caller (copy.js WAYSIDE.markerLabel). It replaces the space's plain circle pair and keeps the
// space's own color, so a question space still reads as the color it is. No animation.
export default function QuestionMarker({ x, y, fill, label }) {
  return (
    <g role="img" aria-label={label}>
      <circle cx={x} cy={y} r={10} fill="rgba(0,0,0,0.3)" />
      <circle cx={x} cy={y} r={9} fill={fill} stroke="rgba(0,0,0,0.25)" strokeWidth={0.8} />
      <text
        x={x}
        y={y + 4.5}
        textAnchor="middle"
        fontSize={13}
        fontWeight={700}
        fontFamily="'EB Garamond',Georgia,serif"
        fill="#daa520"
        stroke="#1a0e16"
        strokeWidth={3}
        paintOrder="stroke"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        ?
      </text>
    </g>
  );
}
