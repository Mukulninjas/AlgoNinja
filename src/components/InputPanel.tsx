import { useState, type FormEvent } from 'react';
import type { ArrayAlgorithm, ArrayInput } from '../engine/types';
import { ShuffleIcon } from './Icons';

export const MIN_SIZE = 2;
export const MAX_SIZE = 100;
const MIN_VALUE = 1;
const MAX_VALUE = 999;

interface Props {
  algorithm: ArrayAlgorithm;
  size: number;
  onSizeChange(size: number): void;
  onRandomize(): void;
  onCustomInput(input: ArrayInput): void;
}

/** Parses "5, 3 8" style input. Returns an error message instead of throwing. */
export function parseValues(text: string): number[] | string {
  const parts = text.split(/[\s,]+/).filter(Boolean);
  if (parts.length < MIN_SIZE) return `Enter at least ${MIN_SIZE} numbers.`;
  if (parts.length > MAX_SIZE) return `Enter at most ${MAX_SIZE} numbers.`;
  const values = parts.map(Number);
  const bad = parts.find((_, i) => !Number.isInteger(values[i]) || values[i] < MIN_VALUE || values[i] > MAX_VALUE);
  if (bad !== undefined) return `"${bad}" is not a whole number from ${MIN_VALUE} to ${MAX_VALUE}.`;
  return values;
}

export function InputPanel({ algorithm, size, onSizeChange, onRandomize, onCustomInput }: Props) {
  const [text, setText] = useState('');
  const [target, setTarget] = useState('');
  const [error, setError] = useState('');

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const parsed = parseValues(text);
    if (typeof parsed === 'string') {
      setError(parsed);
      return;
    }
    let targetValue: number | undefined;
    if (algorithm.needsTarget) {
      targetValue = Number(target);
      if (target.trim() === '' || !Number.isInteger(targetValue)) {
        setError('Enter a whole number to search for.');
        return;
      }
    }
    setError('');
    const values = algorithm.requiresSorted ? [...parsed].sort((a, b) => a - b) : parsed;
    onCustomInput({ values, target: targetValue });
  };

  return (
    <section className="panel input-panel" aria-labelledby="input-heading">
      <h3 id="input-heading">Input</h3>

      <div className="field">
        <label htmlFor="size-slider">
          Array size <span className="muted">({size})</span>
        </label>
        <input
          type="range"
          id="size-slider"
          min={5}
          max={MAX_SIZE}
          value={Math.max(5, size)}
          onChange={(e) => onSizeChange(Number(e.target.value))}
        />
      </div>

      <button type="button" className="btn" onClick={onRandomize}>
        <ShuffleIcon width={18} height={18} /> New random input
      </button>

      <form className="custom" onSubmit={submit} noValidate>
        <label htmlFor="custom-values">Your own numbers</label>
        <input
          type="text"
          id="custom-values"
          inputMode="numeric"
          placeholder="e.g. 38, 27, 43, 3, 9, 82, 10"
          value={text}
          onChange={(e) => setText(e.target.value)}
          aria-describedby="custom-hint custom-error"
        />
        {algorithm.needsTarget && (
          <>
            <label htmlFor="custom-target">Target</label>
            <input type="number" id="custom-target" inputMode="numeric" placeholder="e.g. 43" value={target} onChange={(e) => setTarget(e.target.value)} />
          </>
        )}
        <p id="custom-hint" className="hint muted">
          Whole numbers from {MIN_VALUE} to {MAX_VALUE}, separated by commas or spaces.
          {algorithm.requiresSorted && ' They are sorted first, because binary search needs sorted input.'}
        </p>
        <p id="custom-error" className="error" role="alert">
          {error}
        </p>
        <button type="submit" className="btn primary">
          Visualize
        </button>
      </form>
    </section>
  );
}
