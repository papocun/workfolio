'use client';

import { useEffect, useRef, useState } from 'react';
import { Info } from '@keyline-icons/react';
import { Popover, PopoverButton, PopoverPanel } from '@/components/animate-ui/components/headless/popover';
import { rankedEnabled } from '@/lib/ricochet/api';
import { GAME_MS, PREVIEW_MS, TIERS } from '@/lib/ricochet/config';
import { DEMO_SEED, puzzle as generate } from '@/lib/ricochet/generator';
import Board from './Board';
import Leaderboard from './Leaderboard';
import NameAsk from './NameAsk';
import { focusRing, muted, primaryButton, strong, textButton } from './ui';
import { useRicochet, type Outcome } from './useRicochet';

/** The demo board at rest. A run never opens with it. */
const DEMO = generate(DEMO_SEED, 0, TIERS[0]);
const noop = () => {};

/** Redraws on its own, so the board is not re-rendered every frame. */
function Clock({ running, finished, clock }: { running: boolean; finished: boolean; clock: () => number }) {
  const text = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let frame = 0;
    const draw = () => {
      const left = Math.max(0, GAME_MS - Math.max(0, clock()));
      if (text.current) text.current.textContent = `${(left / 1000).toFixed(1)}s`;
      if (bar.current) bar.current.style.transform = `scaleX(${left / GAME_MS})`;
      frame = requestAnimationFrame(draw);
    };
    if (running) draw();
    return () => cancelAnimationFrame(frame);
  }, [running, clock]);

  // The loop stops short of the deadline, so the end is written here.
  useEffect(() => {
    if (!finished) return;
    if (text.current) text.current.textContent = '0.0s';
    if (bar.current) bar.current.style.transform = 'scaleX(0)';
  }, [finished]);

  return (
    <>
      <span ref={text} data-testid="time" className={`block text-[20px] font-semibold leading-6 tracking-[-0.03em] tabular-nums ${strong}`}>
        {(GAME_MS / 1000).toFixed(1)}s
      </span>
      <div aria-hidden="true" className="absolute inset-x-0 -bottom-1.5 h-0.5 bg-slate-200 dark:bg-[#2F3336]">
        <div ref={bar} className="h-full origin-left bg-(--c-accent)" />
      </div>
    </>
  );
}

function Results({ solved, outcome, name }: { solved: number; outcome: Outcome; name: string | null }) {
  // Decided once, so saving does not remove the form before it says so.
  const [unnamed] = useState(!name);
  const server = outcome.kind === 'server' ? outcome : null;
  const newGlobal = !!server?.newGlobal;
  const newPersonal = outcome.kind === 'local' ? outcome.newPersonal : !!server?.newPersonal;
  const note =
    outcome.kind === 'checking'
      ? rankedEnabled && 'checking score…'
      : outcome.kind === 'local'
        ? rankedEnabled && 'not ranked'
        : server?.status === 'unverified' && 'not verified';

  return (
    <div className="ricochet-rise absolute inset-3 flex flex-col items-center justify-center text-center">
      <p>
        <span data-testid="solved" className={`block text-[56px] font-semibold leading-none tracking-[-0.06em] tabular-nums ${strong}`}>
          {solved}
        </span>
        <span className={`mt-2 block text-[13px] leading-5 ${muted}`}>Puzzles solved</span>
      </p>

      <div role="status" className="text-[13px] leading-5">
        {newPersonal && <p className="ricochet-pop mt-2 font-medium text-(--c-accent)">New personal best!</p>}
        {newGlobal && <p className="ricochet-pop font-medium text-(--c-accent)">Congratulations! New global record.</p>}
        {note && <p className={`mt-2 ${muted}`}>{note}</p>}
      </div>

      {/* A scored run means the server knows this guest. */}
      {server && unnamed && <NameAsk />}
    </div>
  );
}

export default function RicochetGame() {
  const { state, running, result, outcome, personal, global, players, name, start, answer, clock } = useRicochet();
  const { phase, puzzle, index, solved, last, sessionId } = state;
  const root = useRef<HTMLDivElement>(null);
  const action = useRef<HTMLButtonElement>(null);

  // The score changes when the shot lands, not at the tap.
  const [landedShot, setLandedShot] = useState<typeof last>(null);
  const landed = last !== null && landedShot === last;
  const score = solved - (last?.correct && !landed ? 1 : 0);

  const over = phase === 'completed';

  // Rankings only between runs, so a run never plays out underneath them.
  const [wantsBoard, setWantsBoard] = useState(false);
  const canRank = phase === 'idle' || over;
  const ranking = wantsBoard && canRank;

  // Take a keyboard player to the board when a run starts, and to Restart when
  // it ends. Not on every board, so Tab can leave the board mid-run.
  const inside = () => root.current?.contains(document.activeElement) || document.activeElement === document.body;
  useEffect(() => {
    if (running && inside()) root.current?.querySelector<HTMLElement>('[data-port][tabindex="0"]')?.focus({ preventScroll: true });
    if (over && inside()) action.current?.focus({ preventScroll: true });
  }, [running, over, state.run]);

  const idle = !running || !puzzle;

  return (
    <div
      ref={root}
      data-cursor-off
      data-testid="ricochet"
      data-phase={phase}
      data-ranked={sessionId ? 'yes' : 'no'}
      className="w-(--game-width)"
    >
      <div className="flex h-7 items-center gap-1.5">
        <h2 className={`text-[18px] font-semibold leading-7 tracking-[-0.03em] ${strong}`}>ricochet</h2>
        <Popover className="relative inline-flex">
          <PopoverButton
            aria-label="How to play"
            className={`inline-flex size-7 items-center justify-center rounded-full! cursor-pointer hover:text-(--c-accent) ${focusRing} ${muted}`}
          >
            <Info size={15} strokeWidth={1.75} aria-hidden="true" />
          </PopoverButton>
          <PopoverPanel
            anchor={{ to: 'bottom-start', gap: 6 }}
            className="z-50 w-[260px] rounded-[12px] border border-slate-200 bg-white p-4 text-[13px] leading-[1.6] text-slate-600 dark:border-[#2F3336] dark:bg-[#16181C] dark:text-slate-300"
          >
            a shot enters at the arrow and turns at each mirror. the mirrors show for {PREVIEW_MS / 1000} seconds, then
            vanish. tap the port where the shot leaves. solve as many as you can in {GAME_MS / 1000} seconds.
          </PopoverPanel>
        </Popover>
        {rankedEnabled && (
          <button
            type="button"
            disabled={!canRank}
            onClick={() => setWantsBoard(!ranking)}
            className={`ml-auto ${textButton} disabled:cursor-default disabled:opacity-40`}
          >
            {ranking ? '← Back to game' : 'Leaderboard'}
          </button>
        )}
      </div>

      <div className="relative mt-3 grid h-10 grid-cols-3">
        <div>
          <span className={`block text-[12px] leading-4 ${muted}`}>time</span>
          <Clock key={String(running)} running={running} finished={over} clock={clock} />
        </div>
        {/* The results show the score large, so it is not shown twice. */}
        <div className={`text-center ${over ? 'invisible' : ''}`}>
          <span className={`block text-[12px] leading-4 ${muted}`}>score</span>
          <span
            key={score}
            data-testid="score"
            className={`block h-6 text-[20px] font-semibold leading-6 tabular-nums ${score ? 'ricochet-pop' : ''} ${strong}`}
          >
            {score}
          </span>
        </div>
        <div className="text-right">
          <span className={`block text-[12px] leading-4 ${muted}`}>personal best</span>
          <span data-testid="personal" className={`block text-[20px] font-semibold leading-6 tabular-nums ${strong}`}>
            {personal ?? '–'}
          </span>
        </div>
      </div>

      {/* The play area. The results lie over it, so it keeps its size. */}
      <div data-testid="area" className="relative mt-3 aspect-square rounded-[16px] border border-slate-200 p-3 dark:border-[#2F3336]">
        <div className={`size-full ${over || ranking ? 'invisible' : ''}`} inert={idle || ranking}>
          <Board
            puzzle={idle ? DEMO : puzzle}
            mirrors={idle ? 'still' : phase === 'previewing' ? 'flash' : 'none'}
            round={index}
            chosen={idle ? null : last}
            landed={landed}
            onLand={idle ? noop : () => setLandedShot(last)}
            disabled={phase !== 'predicting'}
            onPick={answer}
          />
        </div>
        {!ranking && over && result !== null && <Results solved={result} outcome={outcome} name={name} />}
        {/* Remounts when a late verdict lands, so the list includes it. */}
        {ranking && <Leaderboard key={outcome.kind} />}
      </div>

      {/* One button for both, always in the same place. */}
      <div className="mt-3 flex justify-center">
        <button
          ref={action}
          type="button"
          onKeyDown={(e) => e.repeat && e.preventDefault()}
          onClick={() => {
            setWantsBoard(false);
            void start();
          }}
          className={primaryButton}
        >
          {phase === 'idle' ? 'start' : 'restart'}
        </button>
      </div>

      <p data-testid="global" className={`mt-3 truncate text-center text-[13px] leading-5 ${muted}`}>
        global best <span className={`font-mono tabular-nums ${strong}`}>{global?.score ?? '–'}</span>
        {global && ` · ${global.name}`}
      </p>

      {rankedEnabled && (
        <p data-testid="players" className={`mt-2 h-4 text-right text-[12px] leading-4 tabular-nums ${muted}`}>
          {players !== null && `${players.toLocaleString('en')} ${players === 1 ? 'player' : 'players'}`}
        </p>
      )}

      <p role="status" className="sr-only">
        {landed && (last.correct ? 'Correct.' : 'Wrong.')}
        {over && result !== null && `Finished. ${result} solved.`}
      </p>
    </div>
  );
}
