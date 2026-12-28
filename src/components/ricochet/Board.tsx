'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { flightMs, PREVIEW_MS } from '@/lib/ricochet/config';
import { entryState } from '@/lib/ricochet/engine';
import type { Puzzle } from '@/lib/ricochet/generator';

interface Props {
  puzzle: Puzzle;
  /** flash: shown for the preview, then gone. still: the opening board at rest. */
  mirrors: 'flash' | 'still' | 'none';
  /** Puzzle number, so each preview animates afresh. */
  round: number;
  /** The player's answer while the shot flies and the result shows. */
  chosen: { port: number; correct: boolean } | null;
  /** The shot has reached its exit. */
  landed: boolean;
  onLand: () => void;
  disabled: boolean;
  onPick: (port: number) => void;
}

const SIDES = ['top', 'right', 'bottom', 'left'];

/** Column and row of a port in the (N+2)-track grid, counting from 0. */
function place(size: number, port: number): [number, number] {
  const side = Math.floor(port / size);
  const i = (port % size) + 1;
  if (side === 0) return [i, 0];
  if (side === 1) return [size + 1, i];
  if (side === 2) return [i, size + 1];
  return [0, i];
}

/** Ports in order around the edge, for the arrow keys. */
function ring(size: number): number[] {
  const up = Array.from({ length: size }, (_, i) => i);
  return [...up, ...up.map((i) => size + i), ...up.map((i) => 3 * size - 1 - i), ...up.map((i) => 4 * size - 1 - i)];
}

/** Width of the ring of ports, in cells. Wide enough that 8×8 ports stay easy to hit. */
const RING = 0.9;

/** The shot's way through cell centres, in grid units. */
function route({ size, entry, exit, trace }: Puzzle): [number, number][] {
  const along = (i: number) => (i === 0 ? RING / 2 : i > size ? size + RING * 1.5 : RING + i - 0.5);
  const centre = ([c, r]: [number, number]): [number, number] => [along(c), along(r)];
  return [centre(place(size, entry)), ...trace.path.map((p) => centre([p.col + 1, p.row + 1])), centre(place(size, exit))];
}

/** Flies the shot along its route, drawing the trail behind it. */
function Shot({ puzzle, correct, landed, onLand }: { puzzle: Puzzle; correct: boolean; landed: boolean; onLand: () => void }) {
  const head = useRef<SVGCircleElement>(null);
  const trail = useRef<SVGPolylineElement>(null);
  const done = useRef(onLand);
  useEffect(() => {
    done.current = onLand;
  });

  useLayoutEffect(() => {
    const points = route(puzzle);
    const duration = flightMs(points.length - 1);
    // Distance travelled at each point: the end steps are shorter than the rest.
    const reach = [0];
    for (let i = 1; i < points.length; i++)
      reach.push(reach[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const began = performance.now();
    let frame = 0;
    const draw = () => {
      const t = still ? 1 : Math.min(1, (performance.now() - began) / duration);
      const distance = t * reach[reach.length - 1];
      let i = 0;
      while (i < points.length - 2 && reach[i + 1] < distance) i++;
      const [x0, y0] = points[i];
      const [x1, y1] = points[i + 1];
      const part = (distance - reach[i]) / (reach[i + 1] - reach[i]);
      head.current?.setAttribute('cx', String(x0 + (x1 - x0) * part));
      head.current?.setAttribute('cy', String(y0 + (y1 - y0) * part));
      trail.current?.setAttribute('stroke-dashoffset', String(1 - t));
      if (t < 1) frame = requestAnimationFrame(draw);
      else done.current();
    };
    draw();
    return () => cancelAnimationFrame(frame);
  }, [puzzle]);

  const tone = !landed ? 'text-(--c-accent)' : correct ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400';
  return (
    <svg aria-hidden="true" viewBox={`0 0 ${puzzle.size + 2 * RING} ${puzzle.size + 2 * RING}`} className={`pointer-events-none absolute inset-0 size-full ${tone}`}>
      <polyline
        ref={trail}
        className="ricochet-path"
        points={route(puzzle).join(' ')}
        fill="none"
        pathLength={1}
        strokeDasharray="1"
        stroke="currentColor"
        strokeWidth="0.09"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <circle ref={head} data-shot r="0.17" fill="currentColor" />
    </svg>
  );
}

export default function Board({ puzzle, mirrors, round, chosen, landed, onLand, disabled, onPick }: Props) {
  const { size, cells, entry, exit } = puzzle;
  const tracks = `${RING}fr repeat(${size}, minmax(0, 1fr)) ${RING}fr`;
  const order = ring(size);
  const [cursor, setCursor] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const focused = order[cursor % order.length] === entry ? (cursor + 1) % order.length : cursor % order.length;

  // A new puzzle fades in, and replaces the buttons: keep a keyboard user on the board.
  const hadFocus = useRef(false);
  const first = useRef(true);
  useLayoutEffect(() => {
    if (!first.current && !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
      root.current?.animate([{ opacity: 0.5, transform: 'scale(0.98)' }, { opacity: 1, transform: 'none' }], { duration: 120, easing: 'ease-out' });
    first.current = false;
    if (hadFocus.current) root.current?.querySelector<HTMLElement>('[tabindex="0"]')?.focus({ preventScroll: true });
  }, [puzzle]);

  const move = (step: number) => {
    let next = focused;
    do next = (next + step + order.length) % order.length;
    while (order[next] === entry);
    setCursor(next);
    root.current?.querySelector<HTMLElement>(`[data-port="${order[next]}"]`)?.focus();
  };

  const heading = entryState(size, entry)!.direction;

  return (
    <div
      ref={root}
      role="group"
      aria-label={`${size} by ${size} board. Choose where the shot comes out.`}
      className="relative grid size-full touch-manipulation select-none"
      style={{ gridTemplateColumns: tracks, gridTemplateRows: tracks }}
      onFocus={() => (hadFocus.current = true)}
      onBlur={(e) => {
        // Losing focus because the button went away is not leaving the board.
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) hadFocus.current = false;
      }}
      onKeyDown={(e) => {
        const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
        if (step) {
          e.preventDefault();
          move(step);
        } else if (e.repeat && (e.key === 'Enter' || e.key === ' ')) e.preventDefault();
      }}
    >
      {cells.map((cell, i) => (
        <div
          key={i}
          data-cell={cell || 'empty'}
          aria-hidden="true"
          style={{ gridColumn: (i % size) + 2, gridRow: Math.floor(i / size) + 2 }}
          className="border-slate-200 dark:border-[#2F3336] border-r border-b"
        >
          {cell && mirrors !== 'none' && (
            // Removed, not faded out, afterwards: nothing is left to see.
            <svg
              key={round}
              data-mirror
              viewBox="0 0 10 10"
              className={`size-full text-(--c-accent) ${mirrors === 'flash' ? 'ricochet-flash' : ''}`}
              style={mirrors === 'flash' ? { animationDuration: `${PREVIEW_MS}ms` } : undefined}
            >
              <line
                x1="2" x2="8" y1={cell === '/' ? 8 : 2} y2={cell === '/' ? 2 : 8}
                stroke="currentColor" strokeWidth="1.1" strokeLinecap="round"
              />
            </svg>
          )}
        </div>
      ))}

      {/* The outline of the field. */}
      <div
        aria-hidden="true"
        className="pointer-events-none border border-slate-300 dark:border-[#3A3F44] rounded-[2px]"
        style={{ gridColumn: `2 / ${size + 2}`, gridRow: `2 / ${size + 2}` }}
      />

      {order.map((port, at) => {
        const [col, row] = place(size, port);
        const side = SIDES[Math.floor(port / size)];
        const name = `${side} ${(port % size) + 1}`;
        const cellStyle = { gridColumn: col + 1, gridRow: row + 1 };

        if (port === entry)
          return (
            <div
              key={port}
              data-entry={port}
              role="img"
              aria-label={`Shot enters at ${name}`}
              style={cellStyle}
              className="flex items-center justify-center"
            >
              <svg viewBox="0 0 10 10" className="size-[82%] text-(--c-accent)" style={{ transform: `rotate(${heading * 90}deg)` }}>
                <path d="M5 9V2M2 5l3-3 3 3" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          );

        // Nothing about the result shows until the shot lands.
        const picked = chosen?.port === port;
        const answer = landed && port === exit;
        const wrong = landed && picked && !chosen!.correct;
        const tone = answer
          ? 'ricochet-pop border-emerald-600 bg-emerald-600 text-white'
          : wrong
            ? 'border-rose-600 bg-rose-600 text-white'
            : picked
              ? 'border-(--c-accent) bg-(--c-accent)/30 text-transparent'
              : 'border-slate-200 text-transparent dark:border-[#2F3336] group-hover:border-(--c-accent) group-hover:bg-(--c-accent)/15';
        // Fitted to the short side of its slot, so the port stays round.
        const fit = Math.floor(port / size) % 2 === 0 ? 'h-[84%]' : 'w-[84%]';
        return (
          <button
            key={port}
            type="button"
            data-port={port}
            aria-label={`Exit ${name}${answer ? ', correct exit' : wrong ? ', wrong' : ''}`}
            tabIndex={at === focused ? 0 : -1}
            // Not `disabled`: that would drop keyboard focus between puzzles.
            aria-disabled={disabled}
            onFocus={() => setCursor(at)}
            onClick={() => !disabled && onPick(port)}
            style={cellStyle}
            className="group flex items-center justify-center rounded-[6px]! cursor-pointer aria-disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--c-accent)"
          >
            <span className={`flex aspect-square ${fit} items-center justify-center rounded-full border text-[10px] leading-none transition-transform duration-75 group-active:scale-75 motion-reduce:transition-none ${tone}`}>
              {answer ? '✓' : wrong ? '✕' : ''}
            </span>
          </button>
        );
      })}

      {chosen && <Shot puzzle={puzzle} correct={chosen.correct} landed={landed} onLand={onLand} />}
    </div>
  );
}
