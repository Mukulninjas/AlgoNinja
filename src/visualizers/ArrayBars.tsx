import type { ArrayFrame, Pointer } from '../engine/types';

interface Props {
  frame: ArrayFrame;
  /** Scale bars against this value so heights don't jump between steps. */
  maxValue: number;
  /** Short description for screen readers. */
  label: string;
  /** Hide pointer labels (used by the small home-page demo). */
  compact?: boolean;
}

const VALUE_LABEL_LIMIT = 20;

export function ArrayBars({ frame, maxValue, label, compact = false }: Props) {
  const { values, states, pointers } = frame;
  const n = values.length;
  const showValues = !compact && n <= VALUE_LABEL_LIMIT;
  const density = n > 60 ? 'dense' : n > 30 ? 'medium' : 'loose';

  // Several pointers can sit on the same index (e.g. lo and mid).
  const byIndex = new Map<number, string[]>();
  pointers.forEach((p: Pointer) => {
    if (p.index < 0 || p.index >= n) return;
    byIndex.set(p.index, [...(byIndex.get(p.index) ?? []), p.label]);
  });

  return (
    <figure className={`bars-figure ${compact ? 'compact' : ''}`}>
      <div className={`bars ${density}`} role="img" aria-label={label}>
        {values.map((value, i) => (
          <div
            key={i}
            className={`bar s-${states[i]}`}
            style={{ height: `${Math.max(2, (value / maxValue) * 100)}%` }}
            data-testid="bar"
            data-value={value}
            data-state={states[i]}
          >
            {showValues && <span className="bar-value">{value}</span>}
          </div>
        ))}
      </div>
      {!compact && (
        <div className="ptrs" aria-hidden="true">
          {[...byIndex.entries()].map(([index, labels]) => (
            <span key={index} className="ptr" style={{ left: `${((index + 0.5) / n) * 100}%` }}>
              {labels.join(' · ')}
            </span>
          ))}
        </div>
      )}
    </figure>
  );
}
