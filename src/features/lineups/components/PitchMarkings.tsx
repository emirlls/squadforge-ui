/** Pitch lines on a 68 x 100 canvas; our own goal is at the bottom. */
export const PitchMarkings = () => (
  <svg
    viewBox="0 0 68 100"
    className="pointer-events-none absolute inset-0 size-full"
    fill="none"
    stroke="var(--pitch-line)"
    strokeWidth="0.45"
    aria-hidden="true"
  >
    <rect x="2" y="2" width="64" height="96" rx="0.6" />
    <line x1="2" y1="50" x2="66" y2="50" />
    <circle cx="34" cy="50" r="9" />
    <circle cx="34" cy="50" r="0.6" fill="var(--pitch-line)" />
    {[
      { y: 2, dir: 1 },
      { y: 98, dir: -1 },
    ].map(({ y, dir }) => (
      <g key={y}>
        <rect x="14" y={dir === 1 ? y : y - 16} width="40" height="16" />
        <rect x="25" y={dir === 1 ? y : y - 6} width="18" height="6" />
        <circle cx="34" cy={y + dir * 11} r="0.55" fill="var(--pitch-line)" />
        <path d={`M 27 ${y + dir * 16} A 8 8 0 0 ${dir === 1 ? 0 : 1} 41 ${y + dir * 16}`} />
        <rect x="29.5" y={dir === 1 ? y - 1.6 : y} width="9" height="1.6" fill="rgba(255,255,255,0.15)" />
      </g>
    ))}
    {[
      [2, 2, 0],
      [66, 2, 90],
      [66, 98, 180],
      [2, 98, 270],
    ].map(([x, y, rotation]) => (
      <path key={`${x}-${y}`} d={`M ${x} ${y} m 1.5 0 a 1.5 1.5 0 0 1 -1.5 1.5`} transform={`rotate(${rotation} ${x} ${y})`} />
    ))}
  </svg>
);
