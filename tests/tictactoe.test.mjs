import { test } from 'node:test';
import assert from 'node:assert/strict';
import { aiMove, emptyBoard, freeCells, isFull, mulberry32, O, play, scoreMoves, winAt, winner, winningCells, X } from '../public/js/tictactoe.js';

const board = s => [...s.replace(/\s/g, '')].map(ch => ({ x: X, o: O }[ch] ?? 0));

test('play rejects taken and invalid cells', () => {
  const b = emptyBoard();
  assert.equal(play(b, 4, X), true);
  assert.equal(play(b, 4, O), false);
  assert.equal(play(b, 9, O), false);
  assert.equal(play(b, -1, O), false);
  assert.equal(play(b, '3', O), false);
  assert.equal(play(b, 1.5, O), false);
  assert.deepEqual(freeCells(b), [0, 1, 2, 3, 5, 6, 7, 8]);
});

test('winAt finds rows, columns and diagonals', () => {
  assert.deepEqual(winAt(board('xxx ... oo.'), 1), [0, 1, 2]);
  assert.deepEqual(winAt(board('o.. o.x ox.'), 3), [0, 3, 6]);
  assert.deepEqual(winAt(board('..x .x. xoo'), 6), [2, 4, 6]);
  assert.equal(winAt(board('xx. ... ...'), 0), null);
  assert.equal(winner(board('x.o .xo ..x')), X);
  assert.equal(winner(board('xox xoo oxx')), 0);
  assert.ok(isFull(board('xox xoo oxx')));
});

test('winningCells spots open lines', () => {
  assert.deepEqual(winningCells(board('xx. o.. o..'), X), [2]);
  assert.deepEqual(winningCells(board('xx. o.. o..'), O), []);
  assert.deepEqual(winningCells(board('x.. oo. x..'), O), [5]);
  assert.deepEqual(winningCells(board('x.. .x. ...'), X), [8]);
});

test('perfect play from the empty board is a draw', () => {
  for (const { v } of scoreMoves(emptyBoard(), X)) assert.ok(v <= 0);
  assert.ok(scoreMoves(emptyBoard(), X).some(m => m.v === 0));
});

test('every level takes an immediate win most of the time, hard always', () => {
  const b = board('xx. oo. ...');
  for (let s = 0; s < 20; s++) assert.equal(aiMove(b, X, 'hard', mulberry32(s)), 2);
  // O to move must block at 2 (and could win at 5).
  assert.equal(aiMove(board('xx. oo. x..'), O, 'hard', mulberry32(1)), 5);
  assert.equal(aiMove(board('xx. o.. ...'), O, 'hard', mulberry32(1)), 2);
});

function playOut(levelX, levelO, rng) {
  const b = emptyBoard();
  let p = X;
  for (;;) {
    const level = p === X ? levelX : levelO;
    const i = level === 'random' ? freeCells(b)[Math.floor(rng() * freeCells(b).length)] : aiMove(b, p, level, rng);
    play(b, i, p);
    if (winAt(b, i)) return p;
    if (isFull(b)) return 0;
    p = 3 - p;
  }
}

test('hard never loses, whoever starts', () => {
  const rng = mulberry32(7);
  for (let n = 0; n < 200; n++) {
    assert.notEqual(playOut('random', 'hard', rng), X);
    assert.notEqual(playOut('hard', 'random', rng), O);
    assert.notEqual(playOut('easy', 'hard', rng), X);
    assert.notEqual(playOut('normal', 'hard', rng), X);
  }
  assert.equal(playOut('hard', 'hard', rng), 0);
});

test('levels get stronger', () => {
  const rng = mulberry32(42);
  const losses = level => {
    let n = 0;
    for (let k = 0; k < 300; k++) if (playOut(level, 'hard', rng) === O) n++;
    return n;
  };
  const easy = losses('easy');
  const normal = losses('normal');
  assert.ok(easy > normal, `easy lost ${easy}, normal lost ${normal}`);
  assert.ok(normal > 0);
});

test('aiMove returns -1 on finished boards', () => {
  assert.equal(aiMove(board('xxx oo. ...'), O), -1);
  assert.equal(aiMove(board('xox xoo oxx'), X), -1);
});
