import type { ArrayFrame, BarState, Pointer, Stats, Step } from './types';

export interface StepMeta {
  /** C++ line this step corresponds to (0 = none). */
  line: number;
  /** Plain-language explanation of the step. */
  note: string;
  pointers?: Pointer[];
  /** Extra highlights; the operation's own highlight wins on overlap. */
  marks?: Record<number, BarState>;
}

/**
 * Records an array algorithm as a list of snapshot steps. Algorithms read and
 * change the array only through the tracer, so every visible change is a step.
 */
export class ArrayTracer {
  readonly steps: Step<ArrayFrame>[] = [];
  private readonly values: number[];
  private readonly sorted: boolean[];
  private readonly dimmed: boolean[];
  private readonly stats: Stats = { comparisons: 0, swaps: 0, writes: 0 };

  constructor(input: readonly number[]) {
    this.values = input.slice();
    this.sorted = input.map(() => false);
    this.dimmed = input.map(() => false);
  }

  get length(): number {
    return this.values.length;
  }

  get(i: number): number {
    return this.values[i];
  }

  /** A step that only explains or highlights; no counters change. */
  note(meta: StepMeta, highlight: Record<number, BarState> = {}): void {
    this.snapshot(meta, highlight);
  }

  compare(indices: number[], meta: StepMeta): void {
    this.stats.comparisons++;
    this.snapshot(meta, Object.fromEntries(indices.map((i) => [i, 'compare' as const])));
  }

  swap(i: number, j: number, meta: StepMeta): void {
    [this.values[i], this.values[j]] = [this.values[j], this.values[i]];
    this.stats.swaps++;
    this.snapshot(meta, { [i]: 'swap', [j]: 'swap' });
  }

  write(i: number, value: number, meta: StepMeta): void {
    this.values[i] = value;
    this.stats.writes++;
    this.snapshot(meta, { [i]: 'swap' });
  }

  /** Marks indices as in their final position; records a step if `meta` is given. */
  markSorted(indices: number[], meta?: StepMeta): void {
    indices.forEach((i) => { this.sorted[i] = true; });
    if (meta) this.snapshot(meta);
  }

  /** Greys out everything outside [lo, hi] (used by searches and divide-and-conquer). */
  focus(lo: number, hi: number): void {
    this.dimmed.forEach((_, i) => { this.dimmed[i] = i < lo || i > hi; });
  }

  clearFocus(): void {
    this.dimmed.fill(false);
  }

  /** Final step for sorting algorithms: everything is in place. */
  done(meta: StepMeta): void {
    this.sorted.fill(true);
    this.dimmed.fill(false);
    this.snapshot(meta);
  }

  private snapshot(meta: StepMeta, highlight: Record<number, BarState> = {}): void {
    const states = this.values.map((_, k): BarState => {
      if (highlight[k]) return highlight[k];
      if (meta.marks?.[k]) return meta.marks[k];
      if (this.sorted[k]) return 'sorted';
      if (this.dimmed[k]) return 'dim';
      return 'idle';
    });
    this.steps.push({
      line: meta.line,
      note: meta.note,
      frame: { values: this.values.slice(), states, pointers: meta.pointers ?? [] },
      stats: { ...this.stats },
    });
  }
}

export const randomValues = (size: number, min = 5, max = 100): number[] =>
  Array.from({ length: size }, () => min + Math.floor(Math.random() * (max - min + 1)));

export const ptr = (label: string, index: number): Pointer => ({ label, index });
