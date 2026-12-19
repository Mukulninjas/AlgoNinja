import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { lineMap } from './code';
import { timing, usePlayer } from './usePlayer';

const SRC = ['int f() {', '    int x = 1;', '    return x;', '}'].join('\n');

test('lineMap finds each anchor by line prefix', () => {
  expect(lineMap(SRC, { init: 'int x = 1;', ret: 'return x;' })).toEqual({ init: 2, ret: 3 });
});

test('lineMap rejects missing and ambiguous anchors', () => {
  expect(() => lineMap(SRC, { nope: 'while' })).toThrow(/matched 0 lines/);
  expect(() => lineMap(SRC, { many: 'int' })).toThrow(/matched 2 lines/);
});

test('higher speed means shorter delay', () => {
  for (let s = 2; s <= 10; s++) expect(timing(s).delay).toBeLessThanOrEqual(timing(s - 1).delay);
});

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

test('player steps, seeks and stays in bounds', () => {
  const { result } = renderHook(() => usePlayer(5, 'a'));
  act(() => result.current.prev());
  expect(result.current.index).toBe(0);
  act(() => result.current.next());
  expect(result.current.index).toBe(1);
  act(() => result.current.seek(99));
  expect(result.current.index).toBe(4);
  act(() => result.current.next());
  expect(result.current.index).toBe(4);
  act(() => result.current.reset());
  expect(result.current.index).toBe(0);
});

test('player plays to the end and stops', () => {
  const { result } = renderHook(() => usePlayer(4, 'a'));
  act(() => result.current.play());
  expect(result.current.playing).toBe(true);
  for (let i = 0; i < 10; i++) act(() => vi.advanceTimersByTime(1000));
  expect(result.current.index).toBe(3);
  expect(result.current.playing).toBe(false);
});

test('playing again from the end restarts', () => {
  const { result } = renderHook(() => usePlayer(3, 'a'));
  act(() => result.current.seek(2));
  act(() => result.current.play());
  expect(result.current.index).toBe(0);
  expect(result.current.playing).toBe(true);
});

test('changing the reset key rewinds and pauses', () => {
  const { result, rerender } = renderHook(({ k }) => usePlayer(5, k), { initialProps: { k: 'a' } });
  act(() => result.current.seek(3));
  act(() => result.current.play());
  rerender({ k: 'b' });
  expect(result.current.index).toBe(0);
  expect(result.current.playing).toBe(false);
});
