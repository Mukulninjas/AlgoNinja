export type CategoryId = 'sorting' | 'searching' | 'pathfinding' | 'graphs' | 'dp' | 'greedy';

export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export interface Complexity {
  best: string;
  average: string;
  worst: string;
  space: string;
}

/** Running totals shown under the visualizer. */
export interface Stats {
  comparisons: number;
  swaps: number;
  writes: number;
}

export type StatKey = keyof Stats;

/**
 * One frame of an animation. `line` is the 1-based line of the algorithm's C++
 * source that this step corresponds to (0 = no specific line). Phase 2 uses it
 * to highlight the code in sync with the visualizer.
 */
export interface Step<F> {
  line: number;
  note: string;
  frame: F;
  stats: Stats;
}

/* ---------------------------------------------------------------- arrays -- */

export type BarState = 'idle' | 'compare' | 'swap' | 'sorted' | 'active' | 'dim' | 'found';

export interface Pointer {
  label: string;
  index: number;
}

export interface ArrayFrame {
  values: number[];
  states: BarState[];
  pointers: Pointer[];
}

export interface ArrayInput {
  values: number[];
  target?: number;
}

/* ------------------------------------------------------------ algorithms -- */

export interface AlgorithmBase {
  slug: string;
  name: string;
  category: CategoryId;
  difficulty: Difficulty;
  /** One sentence shown on cards and under the title. */
  summary: string;
  complexity: Complexity;
  /** Short facts such as "Stable" or "In-place". */
  tags: string[];
  code: { cpp: string };
}

export interface ArrayAlgorithm extends AlgorithmBase {
  visualizer: 'array';
  /** Bar states this algorithm uses, shown in the legend. */
  legend: BarState[];
  /** Counters worth showing for this algorithm. */
  stats: StatKey[];
  /** Search algorithms take a target value as well as the array. */
  needsTarget?: boolean;
  /** Binary search needs sorted input; the UI sorts custom input first. */
  requiresSorted?: boolean;
  makeInput(size: number): ArrayInput;
  run(input: ArrayInput): Step<ArrayFrame>[];
}

/** Grows into a union as grid, graph, DP and tree visualizers are added. */
export type Algorithm = ArrayAlgorithm;
