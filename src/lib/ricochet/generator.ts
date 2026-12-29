/**
 * Seeded puzzles. The same seed, index, tier and earlier puzzles give the same
 * board in the browser and the Worker, so a run can be replayed exactly.
 */

import { TIERS, type Tier } from './config.ts';
import { entryState, reflect, simulate, type Board, type Cell, type Trace } from './engine.ts';

export const MAX_ATTEMPTS = 200;
/** The board shown before a run. */
export const DEMO_SEED = 1;
/** A path may not have the shape of any of this many before it. */
const RECENT_SHAPES = 3;

export interface Puzzle extends Board {
  entry: number;
  exit: number;
  trace: Trace;
  fallback: boolean;
  /** The mirrors, the same for every rotation and reflection of the board. */
  key: string;
  /** The turns and straight runs of the path, the same for its mirror image. */
  shape: string;
}

/** mulberry32: small, fast and identical everywhere. */
export function random(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const mix = (seed: number, index: number, size: number) =>
  (Math.imul(seed ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(index + 1, 0xc2b2ae35) ^ Math.imul(size, 0x27d4eb2f)) >>> 0;

const SWAP: Record<Cell, Cell> = { '': '', '/': '\\', '\\': '/' };

interface View {
  /** The index each cell is taken from, in reading order. */
  from: number[];
  /** Whether the symmetry turns the mirrors over. */
  flips: boolean;
}

const viewsBySize = new Map<number, View[]>();

/** Where each of the eight symmetries of a board takes its cells from. */
function viewsOf(size: number): View[] {
  let views = viewsBySize.get(size);
  if (!views) {
    const n = size - 1;
    const symmetries: [(r: number, c: number) => [number, number], boolean][] = [
      [(r, c) => [r, c], false], [(r, c) => [n - c, r], true], [(r, c) => [n - r, n - c], false], [(r, c) => [c, n - r], true],
      [(r, c) => [r, n - c], true], [(r, c) => [n - r, c], true], [(r, c) => [c, r], false], [(r, c) => [n - c, n - r], false],
    ];
    views = symmetries.map(([source, flips]) => {
      const from: number[] = [];
      for (let r = 0; r < size; r++)
        for (let c = 0; c < size; c++) {
          const [row, col] = source(r, c);
          from.push(row * size + col);
        }
      return { from, flips };
    });
    viewsBySize.set(size, views);
  }
  return views;
}

/** The view of the board that sorts first. Views are compared cell by cell, so only that one is written out. */
export function layoutKey({ size, cells }: Board): string {
  const views = viewsOf(size);
  const at = ({ from, flips }: View, i: number) => (flips ? SWAP[cells[from[i]]] : cells[from[i]]) || '.';
  const total = views[0].from.length;
  let first = views[0];
  for (let v = 1; v < views.length; v++) {
    const view = views[v];
    for (let i = 0; i < total; i++) {
      const a = at(view, i);
      const b = at(first, i);
      if (a === b) continue;
      if (a < b) first = view;
      break;
    }
  }
  let text = '';
  for (let i = 0; i < total; i++) text += at(first, i);
  return text;
}

function shapeOf(board: Board, entry: number, { path }: Trace): string {
  let direction = entryState(board.size, entry)!.direction;
  let straight = 0;
  let text = '';
  for (const { row, col } of path) {
    const cell = board.cells[row * board.size + col];
    if (!cell) {
      straight++;
      continue;
    }
    const next = reflect(direction, cell);
    text += straight + (next === (direction + 1) % 4 ? 'R' : 'L');
    direction = next;
    straight = 0;
  }
  text += straight;
  const mirrored = text.replace(/[LR]/g, (turn) => (turn === 'L' ? 'R' : 'L'));
  return text < mirrored ? text : mirrored;
}

const make = (board: Board, entry: number, trace: Trace, fallback: boolean): Puzzle => ({
  ...board, entry, exit: trace.exit!, trace, fallback, key: layoutKey(board), shape: shapeOf(board, entry, trace),
});

/** A boustrophedon of turns down and up every column. Always valid and never trivial. */
function serpentine(size: number): Puzzle {
  const cells: Cell[] = Array(size * size).fill('');
  for (let col = 0; col < size; col++) {
    const down = col % 2 === 0;
    const turn = down ? '\\' : '/';
    // Where the column is left, then where the next one is joined.
    if (col < size - 1 || size === 1) cells[(down ? size - 1 : 0) * size + col] = turn;
    if (col > 0) cells[(down ? 0 : size - 1) * size + col] = turn;
  }
  const board = { size, cells };
  return make(board, 0, simulate(board, 0), true);
}

function accepts(board: Board, result: Trace, tier: Tier): boolean {
  return (
    result.exit !== null &&
    result.reflections >= tier.minReflections &&
    result.length >= tier.size &&
    board.cells.includes('/') &&
    board.cells.includes('\\')
  );
}

/**
 * Deals one board that differs from the run's earlier ones. The mirror count and
 * number of turns vary; the variety rules are dropped one at a time, never the
 * tier's, if the attempts run short.
 */
export function puzzle(seed: number, index: number, tier: Tier, earlier: readonly Puzzle[] = [], attempts = MAX_ATTEMPTS): Puzzle {
  const next = random(mix(seed, index, tier.size));
  const int = (n: number) => Math.floor(next() * n);
  const total = tier.size * tier.size;
  const mirrors = tier.mirrors + int(3) - 1;
  const turns = tier.minReflections + int(3);
  const keys = new Set(earlier.map((p) => p.key));
  const shapes = new Set(earlier.slice(-RECENT_SHAPES).map((p) => p.shape));

  for (let attempt = 0; attempt < attempts; attempt++) {
    const cells: Cell[] = Array(total).fill('');
    for (let placed = 0; placed < mirrors; ) {
      const at = int(total);
      if (cells[at]) continue;
      cells[at] = next() < 0.5 ? '/' : '\\';
      placed++;
    }
    const board = { size: tier.size, cells };
    if (attempt < attempts * 0.9 && keys.has(layoutKey(board))) continue;
    // Try every entry from a random start, so a good layout is not thrown away.
    const first = int(tier.size * 4);
    for (let k = 0; k < tier.size * 4; k++) {
      const entry = (first + k) % (tier.size * 4);
      const result = simulate(board, entry);
      if (!accepts(board, result, tier) || (attempt < attempts / 2 && result.reflections < turns)) continue;
      if (attempt < attempts * 0.75 && shapes.has(shapeOf(board, entry, result))) continue;
      return make(board, entry, result, false);
    }
  }
  return serpentine(tier.size);
}

/** The board on screen before a run, which every run then opens with. One object, so the screen does not redraw it. */
export const OPENING = puzzle(DEMO_SEED, 0, TIERS[0]);

/** The board a run shows at `index`. The browser and the Worker's replay must both deal through this. */
export const deal = (seed: number, index: number, tier: Tier, earlier: readonly Puzzle[]): Puzzle =>
  index === 0 ? OPENING : puzzle(seed, index, tier, earlier);

/** A seed unlike those of the latest runs. */
export function freshSeed(
  recent: readonly number[],
  draw: () => number = () => crypto.getRandomValues(new Uint32Array(1))[0],
): number {
  const used = [DEMO_SEED, ...recent].map((seed) => puzzle(seed, 0, TIERS[0]));
  const keys = new Set(used.map((p) => p.key));
  const shapes = new Set([used[0], ...used.slice(1, 3)].map((p) => p.shape));
  for (let i = 0; i < 20; i++) {
    const seed = draw();
    const opening = puzzle(seed, 0, TIERS[0]);
    if (!keys.has(opening.key) && !shapes.has(opening.shape)) return seed;
  }
  return draw();
}
