import type { BarState } from '../engine/types';

export const STATE_LABELS: Record<BarState, string> = {
  idle: 'Not yet processed',
  compare: 'Comparing',
  swap: 'Swapping / writing',
  sorted: 'In final position',
  active: 'Pivot, key or current minimum',
  dim: 'Outside the current range',
  found: 'Target found',
};

export function Legend({ states }: { states: BarState[] }) {
  return (
    <ul className="legend" aria-label="Colour legend">
      {(['idle', ...states] as BarState[]).map((s) => (
        <li key={s}>
          <span className={`swatch s-${s}`} aria-hidden="true" />
          {STATE_LABELS[s]}
        </li>
      ))}
    </ul>
  );
}
