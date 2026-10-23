import { useTranslation } from 'react-i18next';
import { allSkillAttributes, type SkillAttribute } from '@/shared/domain/enums';
import type { SkillRating } from '../types';

const MAX = 10;

/** Octagon radar of the eight skill attributes (1-10). Attributes without votes are drawn hollow. */
export const SkillRadar = ({
  ratings,
  color = 'var(--primary)',
  size = 240,
  attributes = allSkillAttributes,
}: {
  ratings: SkillRating[];
  color?: string;
  size?: number;
  attributes?: SkillAttribute[];
}) => {
  const { t } = useTranslation();
  const center = size / 2;
  const radius = size / 2 - 34;
  const byAttribute = new Map(ratings.map((r) => [r.attribute, r]));

  const point = (index: number, value: number) => {
    const angle = (Math.PI * 2 * index) / attributes.length - Math.PI / 2;
    const r = (value / MAX) * radius;
    return [center + r * Math.cos(angle), center + r * Math.sin(angle)] as const;
  };

  const polygon = attributes
    .map((attribute, i) => point(i, byAttribute.get(attribute)?.value ?? 0).join(','))
    .join(' ');

  return (
    // Visible overflow: the value under the bottom label reaches past the view box.
    <svg
      viewBox={`0 0 ${size} ${size}`}
      className="w-full max-w-[260px] overflow-visible"
      role="img"
      aria-label="Skill radar"
    >
      {[2, 4, 6, 8, 10].map((level) => (
        <polygon
          key={level}
          points={attributes.map((_, i) => point(i, level).join(',')).join(' ')}
          fill={level === 10 ? 'var(--surface-2)' : 'none'}
          stroke="var(--border-strong)"
          strokeWidth={level === 10 ? 1 : 0.6}
          strokeDasharray={level === 10 ? undefined : '2 3'}
        />
      ))}
      {attributes.map((_, i) => {
        const [x, y] = point(i, MAX);
        return <line key={i} x1={center} y1={center} x2={x} y2={y} stroke="var(--border)" strokeWidth={0.6} />;
      })}
      <polygon points={polygon} fill={color} fillOpacity={0.22} stroke={color} strokeWidth={2} strokeLinejoin="round" />
      {attributes.map((attribute, i) => {
        const rating = byAttribute.get(attribute);
        const [x, y] = point(i, rating?.value ?? 0);
        const [lx, ly] = point(i, MAX + 2.6);
        const voted = (rating?.voteCount ?? 0) > 0;
        return (
          <g key={attribute}>
            <circle
              cx={x}
              cy={y}
              r={3.5}
              fill={voted ? color : 'var(--surface)'}
              stroke={color}
              strokeWidth={1.5}
            />
            <text
              x={lx}
              y={ly}
              textAnchor="middle"
              dominantBaseline="middle"
              className="fill-[var(--muted)] font-display text-[11px] font-bold"
            >
              {t(`enums.skillShort.${attribute}`)}
            </text>
            <text
              x={lx}
              y={ly + 12}
              textAnchor="middle"
              dominantBaseline="middle"
              className="fill-[var(--foreground)] text-[10px] font-semibold"
            >
              {rating ? rating.value.toFixed(1) : '–'}
            </text>
          </g>
        );
      })}
    </svg>
  );
};
