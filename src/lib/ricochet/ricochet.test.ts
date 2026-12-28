// Run with: npm run test:ricochet
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { feedbackMs, GAME_MS, PREVIEW_MS, TIERS, tierFor } from './config.ts';
import { EAST, NORTH, SOUTH, WEST, entryState, reflect, simulate, trace, type Board, type Cell, type Direction } from './engine.ts';
import { DEMO_SEED, OPENING, freshSeed, layoutKey, puzzle, random, type Puzzle } from './generator.ts';
import { idle, reduce, type State } from './machine.ts';
import { replay, suspicious, type Answer } from './score.ts';
import { fromCookie, parse } from './storage.ts';

const board = (rows: string[]): Board => ({
  size: rows.length,
  cells: rows.flatMap((r) => [...r].map((c) => (c === '.' ? '' : c) as Cell)),
});

/* ── Engine ── */

test('every direction and reflector combination', () => {
  const all: Direction[] = [NORTH, EAST, SOUTH, WEST];
  assert.deepEqual(all.map((d) => reflect(d, '')), all);
  assert.deepEqual(all.map((d) => reflect(d, '/')), [EAST, NORTH, WEST, SOUTH]);
  assert.deepEqual(all.map((d) => reflect(d, '\\')), [WEST, SOUTH, EAST, NORTH]);
});

test('an empty board crosses straight from all four boundaries', () => {
  const empty = board(['...', '...', '...']);
  for (let i = 0; i < 3; i++) {
    assert.equal(simulate(empty, i).exit, 6 + i, 'top to bottom');
    assert.equal(simulate(empty, 3 + i).exit, 9 + i, 'right to left');
    assert.equal(simulate(empty, 6 + i).exit, i, 'bottom to top');
    assert.equal(simulate(empty, 9 + i).exit, 3 + i, 'left to right');
  }
  assert.equal(simulate(empty, 0).length, 3);
  assert.equal(simulate(empty, 0).reflections, 0);
});

test('successive reflections and corners', () => {
  const result = simulate(board(['\\.\\', '...', '\\./']), 9);
  assert.deepEqual([result.reflections, result.length], [5, 9]);
  assert.equal(result.exit, 0);
  assert.equal(result.complexity, 19);
  assert.equal(simulate(board(['/']), 0).exit, 3);
  assert.equal(simulate(board(['\\']), 0).exit, 1);
});

test('every entry has its own exit, never itself, and the shot reverses', () => {
  const next = random(7);
  for (let n = 0; n < 500; n++) {
    const size = 2 + Math.floor(next() * 7);
    const cells = Array.from({ length: size * size }, () => (['', '/', '\\'] as const)[Math.floor(next() * 3)]);
    for (let port = 0; port < size * 4; port++) {
      const { exit, cycle } = simulate({ size, cells }, port);
      assert.equal(cycle, false);
      assert.notEqual(exit, port);
      assert.equal(simulate({ size, cells }, exit!).exit, port);
    }
  }
});

test('cycles are detected from a start inside the board', () => {
  const loop = board(['/\\', '\\/']);
  const result = trace(loop, { row: 0, col: 0, direction: EAST });
  // Starting on the '/' and leaving it northward exits; entering the loop needs a heading that stays in.
  const inner = trace(loop, { row: 0, col: 0, direction: WEST });
  assert.ok(result.cycle || inner.cycle);
});

test('invalid configurations are reported', () => {
  assert.equal(simulate({ size: 2, cells: [''] }, 0).invalid, true);
  assert.equal(simulate({ size: 1, cells: ['x' as Cell] }, 0).invalid, true);
  assert.equal(simulate(board(['.']), 4).invalid, true);
  assert.equal(entryState(3, -1), null);
  assert.equal(trace(board(['.']), { row: 1, col: 0, direction: NORTH }).invalid, true);
});

/* ── Generator ── */

test('puzzles are reproducible, solvable and meet their tier', () => {
  for (const tier of TIERS) {
    let fallbacks = 0;
    for (let seed = 0; seed < 2000; seed++) {
      const p = puzzle(seed, seed % 17, tier);
      assert.equal(p.size, tier.size);
      assert.equal(simulate(p, p.entry).exit, p.exit);
      assert.ok(p.trace.reflections >= tier.minReflections && p.trace.length >= tier.size);
      assert.ok(p.cells.includes('/') && p.cells.includes('\\'));
      if (p.fallback) fallbacks++;
    }
    assert.equal(fallbacks, 0, `${tier.size}: fallback used`);
    assert.deepEqual(puzzle(99, 3, tier), puzzle(99, 3, tier));
    assert.notDeepEqual(puzzle(99, 3, tier), puzzle(99, 4, tier));
  }
});

test('the fallback is deterministic and valid at every size', () => {
  for (const tier of TIERS) {
    const p = puzzle(1, 0, tier, [], 0);
    assert.equal(p.fallback, true);
    assert.equal(simulate(p, p.entry).exit, p.exit);
    assert.ok(p.trace.reflections >= tier.minReflections, `${tier.size}: ${p.trace.reflections}`);
    assert.ok(p.trace.length >= tier.size);
    assert.ok(p.cells.includes('/') && p.cells.includes('\\'));
    assert.deepEqual(puzzle(2, 5, tier, [], 0), p);
  }
});

test('entries and exits are spread around the edge', () => {
  const entries = new Set<number>();
  const exits = new Set<number>();
  for (let seed = 0; seed < 500; seed++) {
    const p = puzzle(seed, 0, TIERS[2]);
    entries.add(p.entry);
    exits.add(p.exit);
  }
  assert.equal(entries.size, 20);
  assert.equal(exits.size, 20);
});

test('no layout repeats in a run, and no path shape within three boards', () => {
  for (let seed = 0; seed < 600; seed++) {
    const dealt: Puzzle[] = [];
    for (let index = 0; index < 14; index++) {
      const p = puzzle(seed, index, TIERS[tierFor(index)], dealt);
      assert.equal(p.fallback, false);
      assert.ok(!dealt.some((q) => q.key === p.key), `seed ${seed}, board ${index}: layout`);
      assert.ok(!dealt.slice(-3).some((q) => q.shape === p.shape), `seed ${seed}, board ${index}: path`);
      dealt.push(p);
    }
  }
});

test('rotated and mirrored boards count as the same layout', () => {
  const key = (rows: string[]) => layoutKey(board(rows));
  const original = key(['/..', '..\\', '...']);
  assert.equal(key(['..\\', '...', './.']), original, 'quarter turn');
  assert.equal(key(['..\\', '/..', '...']), original, 'left to right');
  assert.equal(key(['...', '\\..', '../']), original, 'half turn');
  assert.notEqual(key(['/..', '../', '...']), original);
});

test('a new run does not open like the demo or the last runs', () => {
  const recent: number[] = [];
  const next = random(11);
  const open = (seed: number) => puzzle(seed, 0, TIERS[0]).key;
  for (let i = 0; i < 300; i++) {
    const seed = freshSeed(recent.slice(-8), () => Math.floor(next() * 2 ** 32));
    assert.ok(![DEMO_SEED, ...recent.slice(-8)].map(open).includes(open(seed)), `run ${i}`);
    recent.push(seed);
  }
});

/* ── Difficulty ── */

test('progression thresholds', () => {
  assert.deepEqual([0, 1, 2, 4, 6, 8, 9, 12, 40].map((n) => TIERS[tierFor(n)].size), [3, 3, 4, 5, 6, 6, 7, 8, 8]);
});

/* ── Machine ── */

const begin = (seed: number) => reduce(reduce(idle, { type: 'request' }), { type: 'begin', seed, sessionId: 's' });

/** Plays a run through the machine, answering `think` ms after the mirrors vanish. */
function play(seed: number, right: boolean[], think = 400) {
  let state: State = begin(seed);
  let now = 0;
  for (const good of right) {
    now += PREVIEW_MS + think;
    state = reduce(state, { type: 'hide' });
    const p = state.puzzle!;
    const wrong = [0, 1, 2, 3].find((n) => n !== p.exit && n !== p.entry)!;
    state = reduce(state, { type: 'answer', port: good ? p.exit : wrong, at: now });
    assert.equal(state.phase, 'feedback');
    now += feedbackMs(good, p.trace.path.length + 1);
    state = reduce(state, { type: 'next', at: now });
  }
  return state;
}

test('every puzzle previews first; answers open when the mirrors are gone', () => {
  const start = begin(3);
  const port = start.puzzle!.exit;
  assert.equal(start.phase, 'previewing');
  assert.equal(reduce(start, { type: 'answer', port, at: PREVIEW_MS - 1 }), start);
  assert.equal(reduce(start, { type: 'answer', port, at: PREVIEW_MS }).solved, 1);
  assert.equal(reduce(start, { type: 'hide' }).phase, 'predicting');
});

test('correct and wrong answers, automatic next puzzle, progression', () => {
  const state = play(5, [true, false, true, true, true]);
  assert.deepEqual([state.solved, state.answers.length, state.index, state.phase], [4, 5, 5, 'previewing']);
  assert.equal(state.puzzle!.size, 5);
  const result = replay(5, state.answers);
  assert.ok(result.ok);
  assert.deepEqual([result.stats.correct, result.stats.incorrect], [4, 1]);
});

test('one answer per puzzle; late, entry-port and repeated taps are refused', () => {
  const start = begin(3);
  const p = start.puzzle!;
  assert.equal(reduce(start, { type: 'answer', port: p.entry, at: 900 }), start);
  assert.equal(reduce(start, { type: 'answer', port: p.exit, at: GAME_MS + 1 }), start);
  assert.equal(reduce(start, { type: 'answer', port: p.exit, at: GAME_MS }).solved, 1);
  const once = reduce(start, { type: 'answer', port: p.exit, at: 900 });
  assert.equal(reduce(once, { type: 'answer', port: p.exit, at: 901 }), once);
});

test('the clock ends every phase, a shot in flight included', () => {
  const previewing = begin(1);
  const predicting = reduce(previewing, { type: 'hide' });
  const flying = reduce(predicting, { type: 'answer', port: predicting.puzzle!.exit, at: GAME_MS - 1 });
  for (const state of [previewing, predicting, flying]) assert.equal(reduce(state, { type: 'expire' }).phase, 'completed');
  const over = reduce(flying, { type: 'expire' });
  assert.equal(over.solved, 1);
  assert.equal(reduce(over, { type: 'next', at: GAME_MS }), over);
  assert.equal(reduce(over, { type: 'hide' }), over);
  assert.equal(reduce(over, { type: 'begin', seed: 1, sessionId: null }), over);
});

test('every run opens with the board already on screen', () => {
  for (const seed of [0, 1, 3, 4242, 2 ** 32 - 1]) {
    assert.equal(begin(seed).puzzle, OPENING);
    const result = replay(seed, [{ port: OPENING.exit, at: PREVIEW_MS }]);
    assert.ok(result.ok);
    assert.equal(result.stats.correct, 1);
  }
});

test('a restart is told apart from the run it replaces', () => {
  const first = begin(3);
  const again = reduce(reduce(first, { type: 'request' }), { type: 'begin', seed: 3, sessionId: 's' });
  assert.equal(again.run, first.run + 1);
  assert.deepEqual([again.phase, again.solved, again.answers.length], ['previewing', 0, 0]);
});

test('no board is dealt that could not finish its preview', () => {
  const state = reduce(begin(3), { type: 'answer', port: begin(3).puzzle!.exit, at: 900 });
  assert.equal(reduce(state, { type: 'next', at: GAME_MS - PREVIEW_MS }).phase, 'completed');
  assert.equal(reduce(state, { type: 'next', at: GAME_MS - PREVIEW_MS - 1 }).phase, 'previewing');
});

/* ── Replay ── */

test('replay rejects tampered runs', () => {
  const { answers } = play(8, [true, true, true]);
  const bad = (list: Answer[], reason: string) => assert.deepEqual(replay(8, list), { ok: false, reason });
  bad([{ port: 99, at: 900 }], 'port');
  bad([{ port: OPENING.entry, at: 900 }], 'port');
  bad([{ ...answers[0], at: PREVIEW_MS - 100 }], 'too early');
  bad([answers[0], { ...answers[1], at: answers[0].at + 50 }], 'too early');
  bad([{ ...answers[0], at: GAME_MS + 1 }], 'too late');
  bad([{ ...answers[0], at: Number.NaN }], 'too early');
  bad(Array(201).fill(answers[0]), 'count');
});

test('instant answers are flagged, quick human ones are not', () => {
  const run = (think: number) => {
    const result = replay(4, play(4, Array(6).fill(true), think).answers);
    assert.ok(result.ok);
    return suspicious(result.attempts);
  };
  assert.equal(run(0), true);
  assert.equal(run(100), true);
  assert.equal(run(200), false);
});

test('tapping at random scores almost nothing', () => {
  const next = random(123);
  let total = 0;
  const runs = 300;
  for (let seed = 0; seed < runs; seed++) {
    let state = begin(seed);
    let now = 0;
    while (state.phase === 'previewing') {
      now += PREVIEW_MS;
      const p = state.puzzle!;
      let port = Math.floor(next() * p.size * 4);
      if (port === p.entry) port = (port + 1) % (p.size * 4);
      if (now > GAME_MS) break;
      state = reduce(state, { type: 'answer', port, at: now });
      now += feedbackMs(state.last!.correct, state.puzzle!.trace.path.length + 1);
      state = reduce(state, { type: 'next', at: now });
    }
    total += state.solved;
  }
  assert.ok(total / runs < 1.8, `random average ${total / runs}`);
});

/* ── Storage ── */

test('the guest is read from its cookie, and junk in storage is ignored', () => {
  assert.deepEqual(fromCookie('a=1; ricochet_player=id.secret'), { id: 'id', secret: 'secret' });
  assert.equal(fromCookie('ricochet_player='), null);
  assert.equal(fromCookie(''), null);
  assert.equal(parse('{"best":-1,"server":{"personal":"9"}}').best, 0);
  assert.equal(parse('{"server":{"personal":"9"}}').server!.personal, null);
  assert.equal(parse('nonsense').player, null);
});
