import { CalendarClock, CheckCircle2, Gauge, RotateCcw, Sparkles, Users } from 'lucide-react';
import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/shared/lib/cn';
import { formatRating } from '@/shared/lib/format';
import {
  chatPoint,
  GOAL_POINT,
  HUDDLE_FINAL_STAGE,
  HuddleStage,
  huddlePlayers,
  huddleStrength,
  PASSING_MOVE_MS,
  passingMoveKeyframes,
  passingRouteSpots,
  type HuddlePlayer,
} from '../model/huddle';

const SHIRT = '#1d6fe0';

/** Pitch markings on a 100x125 grid (the stage is 4:5), drawn in once the players run on. */
const pitchLines = [
  'M4 4H96V121H4Z',
  'M4 62.5H96',
  'M50 51.5a11 11 0 1 1 0 22a11 11 0 1 1 0-22',
  'M28 4V21H72V4',
  'M28 121V104H72V121',
  'M41 4V9H59V4',
  'M41 121V116H59V121',
];

const toViewBox = ([x, y]: readonly [number, number]) => `${x},${y * 1.25}`;

const Chip = ({
  children,
  className,
  style,
}: {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}) => (
  <div
    className={cn(
      'absolute flex items-center gap-1.5 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap text-white backdrop-blur-sm sm:text-xs [&_svg]:size-3.5',
      className,
    )}
    style={style}
  >
    {children}
  </div>
);

function HuddleToken({ player, index, stage }: { player: HuddlePlayer; index: number; stage: number }) {
  const { t } = useTranslation();
  const onPitch = stage >= HuddleStage.Pitch;
  const benched = onPitch && !player.spot;
  const [x, y] = onPitch && player.spot ? player.spot : chatPoint(index);
  if (stage <= index) return null;

  return (
    <div
      className="absolute z-10 transition-[left,top] duration-[1000ms] ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none"
      style={{ left: `${x}%`, top: `${y}%`, transitionDelay: onPitch ? `${index * 70}ms` : '0ms' }}
    >
      <div className={cn('sf-pop transition duration-500', benched && 'scale-75 opacity-0')}>
        {/* The chat avatar becomes the shirt on the pitch. */}
        <div
          className={cn(
            'absolute top-0 left-0 grid size-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 font-display font-bold text-white shadow-lg transition-[scale,background-color,border-color] duration-700 sm:size-10',
            onPitch ? 'scale-100 border-white/90' : 'scale-[0.82] border-transparent',
          )}
          style={{ backgroundColor: onPitch ? SHIRT : player.color }}
        >
          <span className={cn('absolute text-xs transition-opacity duration-500', onPitch && 'opacity-0')}>
            {player.initials}
          </span>
          <span
            className={cn(
              'absolute text-sm transition-opacity duration-500 sm:text-base',
              !onPitch && 'opacity-0',
            )}
          >
            {player.number}
          </span>
          {player.captain && (
            <span
              className={cn(
                'absolute -top-1.5 -left-1.5 grid size-4 place-items-center rounded-full bg-amber-400 text-[9px] text-black transition-opacity delay-700 duration-500',
                !onPitch && 'opacity-0',
              )}
            >
              C
            </span>
          )}
          <span
            className={cn(
              'absolute -top-2 -right-4 rounded-full bg-amber-400 px-1 font-sans text-[9px] leading-4 font-bold text-black tabular transition-opacity delay-700 duration-500',
              !onPitch && 'opacity-0',
            )}
          >
            {formatRating(player.rating)}
          </span>
        </div>

        {/* The reply, which shrinks into the avatar. */}
        <div
          className={cn(
            'absolute top-0 left-[22px] w-max max-w-[13.5rem] origin-left -translate-y-1/2 rounded-2xl rounded-tl-md bg-[#1b2632] px-3 py-1.5 text-[12.5px] leading-tight text-white shadow-lg transition duration-500 sm:max-w-[15rem] sm:text-[13px]',
            onPitch && 'scale-[0.2] opacity-0',
          )}
        >
          <div className="mb-0.5 text-[10.5px] font-semibold" style={{ color: player.color }}>
            {player.name}
          </div>
          {t(`landing.huddle.messages.${player.key}`)}
        </div>

        {/* Name and position under the shirt. */}
        {player.spot && (
          <div
            className={cn(
              'absolute top-[22px] left-0 flex -translate-x-1/2 flex-col items-center transition-opacity delay-500 duration-500 sm:top-6',
              !onPitch && 'opacity-0',
            )}
          >
            <span className="rounded bg-black/55 px-1.5 py-px text-[10px] font-semibold whitespace-nowrap text-white sm:text-[11px]">
              {player.name}
            </span>
            <span className="font-display text-[9px] font-bold tracking-widest text-white/80">
              {player.code}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * The hero animation: the group chat's replies pile up, SquadForge sorts them out, the avatars run onto the pitch
 * and pass the ball into the net. `stage` comes from the parent so the headline can follow it.
 */
export function HeroHuddle({
  stage,
  reducedMotion,
  onReplay,
}: {
  stage: number;
  reducedMotion: boolean;
  onReplay: () => void;
}) {
  const { t } = useTranslation();
  const onPitch = stage >= HuddleStage.Pitch;
  const live = stage >= HuddleStage.Live;
  const ballRef = useRef<HTMLDivElement>(null);
  const goalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ball = ballRef.current;
    const goal = goalRef.current;
    if (!live || reducedMotion || !ball || !goal) return;
    const frames = passingMoveKeyframes();
    const options: KeyframeAnimationOptions = { duration: PASSING_MOVE_MS, iterations: Infinity };
    const animations = [ball.animate(frames.ball, options), goal.animate(frames.goal, options)];
    return () => animations.forEach((animation) => animation.cancel());
  }, [live, reducedMotion]);

  const route = [...passingRouteSpots(), GOAL_POINT].map(toViewBox).join(' ');

  return (
    <div className="relative mx-auto w-full max-w-[26rem] lg:max-w-[28rem]">
      <div
        role="img"
        aria-label={t('landing.hero.visualLabel')}
        className="relative aspect-[4/5] overflow-hidden rounded-[2rem] border border-white/10 bg-[#0b1218] shadow-[0_50px_120px_-40px_rgba(0,0,0,0.75)]"
      >
        <div className="absolute inset-0 [background-image:radial-gradient(rgba(255,255,255,0.07)_1px,transparent_1px)] [background-size:18px_18px]" />
        <div
          className={cn(
            'pitch absolute inset-0 transition-opacity duration-700',
            onPitch ? 'opacity-100' : 'opacity-0',
          )}
        />

        <svg
          viewBox="0 0 100 125"
          className={cn('absolute inset-0 size-full', onPitch && 'is-drawn')}
          fill="none"
          stroke="rgba(255,255,255,0.7)"
          strokeWidth="0.5"
          aria-hidden="true"
        >
          {pitchLines.map((d, i) => (
            <path
              key={d}
              d={d}
              pathLength={1}
              className="sf-draw"
              style={{ '--delay': `${200 + i * 90}ms` } as CSSProperties}
            />
          ))}
          {live && !reducedMotion && (
            <polyline
              points={route}
              className="sf-pass-line"
              stroke="rgba(255,255,255,0.5)"
              strokeWidth="0.45"
              strokeLinejoin="round"
            />
          )}
        </svg>

        {/* Group chat header. */}
        <div
          className={cn(
            'absolute inset-x-0 top-0 z-20 flex items-center gap-3 border-b border-white/10 bg-white/[0.04] px-4 py-2.5 backdrop-blur transition duration-500',
            onPitch && '-translate-y-full opacity-0',
          )}
        >
          <span className="grid size-8 place-items-center rounded-full bg-primary/20 text-primary">
            <Users className="size-4" />
          </span>
          <div className="leading-tight">
            <div className="text-sm font-semibold text-white">{t('landing.huddle.group')}</div>
            <div className="text-xs text-white/50">{t('landing.huddle.members')}</div>
          </div>
        </div>

        {huddlePlayers.map((player, index) => (
          <HuddleToken key={player.key} player={player} index={index} stage={stage} />
        ))}

        {/* SquadForge steps in. */}
        <div
          className={cn(
            'absolute inset-0 z-30 grid place-items-center bg-black/45 backdrop-blur-[2px] transition-opacity duration-500',
            stage === HuddleStage.Sorting ? 'opacity-100' : 'pointer-events-none opacity-0',
          )}
        >
          <div className="sf-shimmer flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-pop">
            <Sparkles className="size-4" />
            {t('landing.huddle.sorting')}
          </div>
        </div>

        {/* Match day chips. */}
        <div className={cn('transition-opacity duration-700', live ? 'opacity-100' : 'opacity-0')}>
          <Chip className="top-3 left-3">
            <CalendarClock />
            {t('landing.huddle.kickoff')}
          </Chip>
          <Chip className="top-3 right-3">
            <Gauge />
            {t('landing.huddle.strength')}{' '}
            <span className="tabular text-amber-300">{formatRating(huddleStrength)}</span>
          </Chip>
          <Chip className="bottom-3 left-3 bg-primary/90 text-primary-foreground">
            <CheckCircle2 />
            {t('landing.huddle.ready')}
          </Chip>
        </div>

        {/* The passing move. */}
        {live && !reducedMotion && (
          <>
            <div
              ref={ballRef}
              className="absolute z-20 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_0_2px_rgba(0,0,0,0.25),0_2px_6px_rgba(0,0,0,0.5)]"
              style={{ left: '0%', top: '0%', opacity: 0 }}
            />
            <div
              ref={goalRef}
              className="absolute top-[7%] left-1/2 z-20 font-display text-5xl font-extrabold tracking-wide text-white uppercase opacity-0 [text-shadow:0_4px_24px_rgba(0,0,0,0.5)]"
            >
              {t('landing.huddle.goal')}
            </div>
          </>
        )}
      </div>

      <div className="mt-3 flex h-8 justify-end">
        {stage >= HUDDLE_FINAL_STAGE && !reducedMotion && (
          <button
            type="button"
            onClick={onReplay}
            className="inline-flex animate-fade-in items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold text-muted transition hover:bg-surface-2 hover:text-foreground"
          >
            <RotateCcw className="size-3.5" />
            {t('landing.hero.replay')}
          </button>
        )}
      </div>
    </div>
  );
}
