/**
 * Deterministic reflection on a square grid. Ports are numbered 0 to 4N-1:
 * top (left to right), right (top to bottom), bottom (left to right), left
 * (top to bottom).
 */

export type Cell = '' | '/' | '\\';

export interface Board {
  size: number;
  /** Row by row, size × size long. */
  cells: Cell[];
}

export const NORTH = 0;
export const EAST = 1;
export const SOUTH = 2;
export const WEST = 3;
export type Direction = 0 | 1 | 2 | 3;

const TURN: Record<Exclude<Cell, ''>, readonly Direction[]> = {
  '/': [EAST, NORTH, WEST, SOUTH],
  '\\': [WEST, SOUTH, EAST, NORTH],
};

export const reflect = (direction: Direction, cell: Cell): Direction => (cell ? TURN[cell][direction] : direction);

const ROW_STEP = [-1, 0, 1, 0];
const COL_STEP = [0, 1, 0, -1];

export interface State {
  row: number;
  col: number;
  direction: Direction;
}

export function entryState(size: number, port: number): State | null {
  if (!Number.isInteger(port) || port < 0 || port >= size * 4) return null;
  const side = Math.floor(port / size);
  const i = port % size;
  if (side === 0) return { row: 0, col: i, direction: SOUTH };
  if (side === 1) return { row: i, col: size - 1, direction: WEST };
  if (side === 2) return { row: size - 1, col: i, direction: NORTH };
  return { row: i, col: 0, direction: EAST };
}

/** The port a projectile at this position and heading has just left through. */
function exitPort(size: number, { row, col, direction }: State): number {
  if (direction === NORTH) return col;
  if (direction === EAST) return size + row;
  if (direction === SOUTH) return 2 * size + col;
  return 3 * size + row;
}

export interface Trace {
  exit: number | null;
  /** Cells in the order they were entered. A cell crossed twice appears twice. */
  path: { row: number; col: number }[];
  length: number;
  reflections: number;
  /** Turns weigh more than distance. */
  complexity: number;
  cycle: boolean;
  invalid: boolean;
}

const failed = (extra: Partial<Trace>): Trace => ({
  exit: null, path: [], length: 0, reflections: 0, complexity: 0, cycle: false, invalid: false, ...extra,
});

export function isBoard(board: Board): boolean {
  return (
    Number.isInteger(board.size) &&
    board.size > 0 &&
    board.cells.length === board.size * board.size &&
    board.cells.every((c) => c === '' || c === '/' || c === '\\')
  );
}

/**
 * Follows a projectile from a cell until it leaves. A shot entering from
 * outside can never loop (mirrors are reversible); a start inside the board can.
 */
export function trace(board: Board, start: State): Trace {
  const { size, cells } = board;
  const inside = (r: number, c: number) => r >= 0 && r < size && c >= 0 && c < size;
  if (!isBoard(board) || !inside(start.row, start.col)) return failed({ invalid: true });

  const seen = new Set<number>();
  const path: Trace['path'] = [];
  let { row, col, direction } = start;
  let reflections = 0;

  for (;;) {
    const state = (row * size + col) * 4 + direction;
    if (seen.has(state)) return failed({ path, length: path.length, reflections, cycle: true });
    seen.add(state);
    path.push({ row, col });

    const cell = cells[row * size + col];
    if (cell) reflections++;
    direction = reflect(direction, cell);

    const nextRow = row + ROW_STEP[direction];
    const nextCol = col + COL_STEP[direction];
    if (!inside(nextRow, nextCol)) break;
    row = nextRow;
    col = nextCol;
  }

  return {
    exit: exitPort(size, { row, col, direction }),
    path,
    length: path.length,
    reflections,
    complexity: reflections * 2 + path.length,
    cycle: false,
    invalid: false,
  };
}

export function simulate(board: Board, entry: number): Trace {
  const start = entryState(board.size, entry);
  return start ? trace(board, start) : failed({ invalid: true });
}
