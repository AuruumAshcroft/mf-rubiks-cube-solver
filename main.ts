// mf-rubiks-cube-solver — main.ts (entry point, Node 22).
// Reads every /input/<id>/cube.txt, writes /output/<id>/solution.txt.
// Budgeted by search nodes only, never by the clock, so two executions
// produce byte-identical outputs. Stdlib only.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { moveName, solveCube } from './solver.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

for (const id of readdirSync(I).sort()) {
  const facelets = readFileSync(join(I, id, 'cube.txt'), 'utf8');
  const { moves } = solveCube(facelets);
  mkdirSync(join(O, id), { recursive: true });
  // An empty answer still counts as answered (0 points); it is only ever
  // written when the search found nothing, which the node budget makes
  // practically impossible — stage 1 alone always finds a solution.
  writeFileSync(join(O, id, 'solution.txt'), (moves ?? []).map(moveName).join(' ') + '\n');
}
