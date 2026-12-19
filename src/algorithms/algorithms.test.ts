import { describe, expect, test } from 'vitest';
import type { ArrayAlgorithm } from '../engine/types';
import { CATEGORIES } from './categories';
import { ALGORITHMS } from './registry';

const random = (n: number) => Array.from({ length: n }, () => 1 + Math.floor(Math.random() * 999));

const INPUTS: number[][] = [
  [7],
  [2, 1],
  [1, 2, 3, 4, 5],
  [5, 4, 3, 2, 1],
  [3, 3, 1, 3, 2],
  [9, 9, 9, 9],
  random(31),
  random(100),
];

const sorting = ALGORITHMS.filter((a) => a.category === 'sorting');
const searching = ALGORITHMS.filter((a) => a.category === 'searching');

test('registry finds every algorithm folder', () => {
  expect(sorting.map((a) => a.slug).sort()).toEqual(['bubble-sort', 'heap-sort', 'insertion-sort', 'merge-sort', 'quick-sort', 'selection-sort']);
  expect(searching.map((a) => a.slug).sort()).toEqual(['binary-search', 'linear-search']);
  ALGORITHMS.forEach((a) => expect(CATEGORIES.some((c) => c.id === a.category)).toBe(true));
});

describe.each(ALGORITHMS.map((a) => [a.name, a] as const))('%s', (_, algo: ArrayAlgorithm) => {
  const codeLines = algo.code.cpp.split('\n').length;

  test('every step points at a real C++ line and has a caption', () => {
    const steps = algo.run(algo.makeInput(40));
    expect(steps.length).toBeGreaterThan(1);
    steps.forEach((s) => {
      expect(s.line).toBeGreaterThanOrEqual(0);
      expect(s.line).toBeLessThanOrEqual(codeLines);
      expect(s.note.trim()).not.toBe('');
      expect(s.frame.states).toHaveLength(s.frame.values.length);
    });
    expect(steps.some((s) => s.line > 0)).toBe(true);
  });

  test('counters never go down', () => {
    const steps = algo.run(algo.makeInput(40));
    steps.slice(1).forEach((s, i) => {
      const before = steps[i].stats;
      expect(s.stats.comparisons).toBeGreaterThanOrEqual(before.comparisons);
      expect(s.stats.swaps).toBeGreaterThanOrEqual(before.swaps);
      expect(s.stats.writes).toBeGreaterThanOrEqual(before.writes);
    });
  });

  test('random inputs have the requested size', () => {
    expect(algo.makeInput(17).values).toHaveLength(17);
  });
});

describe.each(sorting.map((a) => [a.name, a] as const))('%s sorts correctly', (_, algo) => {
  test.each(INPUTS.map((v) => [v.length, v] as const))('n = %i', (__, values) => {
    const copy = values.slice();
    const steps = algo.run({ values });
    const final = steps[steps.length - 1].frame;
    expect(values).toEqual(copy); // the input array is not mutated
    expect(final.values).toEqual(copy.slice().sort((a, b) => a - b));
    expect(final.states.every((s) => s === 'sorted')).toBe(true);
  });
});

describe.each(searching.map((a) => [a.name, a] as const))('%s finds the target', (_, algo) => {
  const prepare = (values: number[]) => (algo.requiresSorted ? values.slice().sort((a, b) => a - b) : values);

  test.each(INPUTS.map((v) => [v.length, v] as const))('present target, n = %i', (__, raw) => {
    const values = prepare(raw);
    const target = values[Math.floor(values.length / 2)];
    const final = algo.run({ values, target }).at(-1)!.frame;
    const foundAt = final.states.indexOf('found');
    expect(foundAt).toBeGreaterThanOrEqual(0);
    expect(values[foundAt]).toBe(target);
  });

  test.each(INPUTS.map((v) => [v.length, v] as const))('missing target, n = %i', (__, raw) => {
    const values = prepare(raw);
    const steps = algo.run({ values, target: 1000 });
    expect(steps.at(-1)!.frame.states).not.toContain('found');
    expect(steps.at(-1)!.note).toMatch(/not in the array/);
  });
});

test('binary search makes at most floor(log2 n) + 1 comparisons', () => {
  const algo = searching.find((a) => a.slug === 'binary-search')!;
  const values = Array.from({ length: 100 }, (_, i) => i + 1);
  const steps = algo.run({ values, target: 1000 });
  expect(steps.at(-1)!.stats.comparisons).toBeLessThanOrEqual(7);
});

test('bubble sort stops early on sorted input', () => {
  const algo = sorting.find((a) => a.slug === 'bubble-sort')!;
  expect(algo.run({ values: [1, 2, 3, 4, 5] }).at(-1)!.stats.comparisons).toBe(4);
});

test('selection sort skips needless swaps', () => {
  const algo = sorting.find((a) => a.slug === 'selection-sort')!;
  expect(algo.run({ values: [1, 2, 3] }).at(-1)!.stats.swaps).toBe(0);
});
