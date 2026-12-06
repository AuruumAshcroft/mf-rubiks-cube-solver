# Rubik's Cube Solver

[![Make.fun bounty](https://make.fun/badge/rubiks-cube-solver-01-run-20261206.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206)
[![Node.js](https://img.shields.io/badge/node-%3E%3D22-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

A Rubik's Cube solver for the [make.fun bounty "Build the best Rubik's Cube solver, 6 December 2026"](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206) ($150). It reads 10 scrambled cubes and answers each with a short move sequence in the half-turn metric.

## How it works

My own implementation of Herbert Kociemba's two-phase algorithm, written from the algorithm's published description. Phase 1 drives the cube into the subgroup `<U, D, R2, F2, L2, B2>`; phase 2 finishes inside it. Three things make it stronger than a plain first-solution two-phase solver:

- **A stronger phase-1 heuristic.** Besides the usual slice+flip and slice+twist pruning tables, it builds a joint twist×flip table (2,187 × 2,048 states) that captures the orientation interaction the other two miss. Profiling showed phase-1 enumeration was 99% of the search nodes; this table nearly doubles the phase-1 solutions tried per node budget.
- **A full corner-permutation pruning table for phase 2** (40,320 states), which dominates the usual 6-corner table, combined with the standard slice+edge-permutation+parity table.
- **Six search variants** — three choices of phase-1 axis (U/D, F/B, R/L, via whole-cube rotations) × the cube and its inverse — each with its own fixed share of a node budget. A quick first solution guarantees an answer; the improvement search then tries every phase-1 solution up to depth 12 and keeps the shortest.

The budget is counted in **search nodes only, never in wall-clock time**, so two executions produce byte-identical outputs. Standard library only, no network, no clock, no environment reads.

## Results (practice set, graded with the kit's own scorer)

| | Score | Avg. moves |
|---|---|---|
| **This solver** | **716,323** | **18.80** |
| House baseline (two-phase 1.0.0, first solution) | 585,405 | 21.80 |

Practice solutions: 19, 20, 19, 19, 19, 19, 20, 18, 19, 16 moves (pars 16, 14, 15, 14, 16, 14, 16, 15, 15, 15). Runtime ≈ 20 s for the whole set on one CPU, inside the 60 s budget; the 40,000,000-node-per-cube budget is the saturation point — a 60,000,000 budget scores identically.

## Run it

```sh
MAKEFUN_INPUT_DIR=practice/input MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` is the entry point (Node 22, types stripped natively); the engine lives in `solver.mjs`. Input is `/input/<id>/cube.txt` (54-letter facelet string, Kociemba order); output is `/output/<id>/solution.txt` (moves whitespace-separated, half-turn metric).

## Layout

- `main.ts` — entry point: reads the cubes, writes the solutions.
- `solver.mjs` — the engine: cube model, coordinates, move/pruning tables, two-phase search, variants, budgets.
- `LICENSE` — MIT.
- `.makefun/owner.json` — the payout wallet claim for this entry.

## License

MIT. The two-phase algorithm is Herbert Kociemba's; the cube model (facelet order and the six face turns) follows the competition kit's documented subject model, because that model is the task's definition of a cube. Everything else — the tables, the search driver, the variants and the budgets — is my own work.
