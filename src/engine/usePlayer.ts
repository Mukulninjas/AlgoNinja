import { useCallback, useEffect, useState } from 'react';

export const MIN_SPEED = 1;
export const MAX_SPEED = 10;
export const DEFAULT_SPEED = 6;

// Speed 1 is slow enough to read each caption; 9–10 also skip frames so
// long runs (bubble sort on 100 bars) finish in reasonable time.
const DELAY_MS = [900, 600, 400, 260, 160, 100, 60, 30, 16, 16];
const STRIDE = [1, 1, 1, 1, 1, 1, 1, 1, 2, 6];

export const timing = (speed: number) => {
  const k = Math.min(MAX_SPEED, Math.max(MIN_SPEED, Math.round(speed))) - 1;
  return { delay: DELAY_MS[k], stride: STRIDE[k] };
};

/**
 * Drives playback over `total` precomputed steps. Resets to the first step
 * whenever `resetKey` changes (for example when a new input is generated).
 */
export function usePlayer(total: number, resetKey: unknown) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(DEFAULT_SPEED);
  const last = Math.max(0, total - 1);

  useEffect(() => {
    setIndex(0);
    setPlaying(false);
  }, [resetKey]);

  useEffect(() => {
    if (!playing) return;
    if (index >= last) {
      setPlaying(false);
      return;
    }
    const { delay, stride } = timing(speed);
    const id = setTimeout(() => setIndex((i) => Math.min(i + stride, last)), delay);
    return () => clearTimeout(id);
  }, [playing, index, speed, last]);

  const play = useCallback(() => {
    if (index >= last) setIndex(0);
    setPlaying(true);
  }, [index, last]);
  const pause = useCallback(() => setPlaying(false), []);
  const toggle = useCallback(() => (playing ? pause() : play()), [playing, play, pause]);
  const seek = useCallback(
    (i: number) => {
      setPlaying(false);
      setIndex(Math.min(last, Math.max(0, i)));
    },
    [last],
  );
  const next = useCallback(() => seek(index + 1), [seek, index]);
  const prev = useCallback(() => seek(index - 1), [seek, index]);
  const reset = useCallback(() => seek(0), [seek]);

  return { index, last, playing, speed, setSpeed, play, pause, toggle, seek, next, prev, reset };
}

export type Player = ReturnType<typeof usePlayer>;
