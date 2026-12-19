import type { ReactNode } from 'react';
import type { CategoryId } from '../engine/types';

/** Small drawing of what each topic looks like in the visualizer. */
export function CategoryGlyph({ id }: { id: CategoryId }) {
  return (
    <svg className="glyph" viewBox="0 0 120 64" aria-hidden="true">
      {GLYPHS[id]}
    </svg>
  );
}

const idle = 'var(--s-idle)';

const GLYPHS: Record<CategoryId, ReactNode> = {
  sorting: (
    <g>
      {[18, 26, 34, 42, 50, 58].map((h, i) => (
        <rect key={i} x={8 + i * 18} y={60 - h} width={13} height={h} rx={2} fill={i === 3 || i === 4 ? 'var(--s-compare)' : i === 5 ? 'var(--s-sorted)' : idle} />
      ))}
    </g>
  ),
  searching: (
    <g>
      {Array.from({ length: 7 }, (_, i) => (
        <rect
          key={i}
          x={6 + i * 16}
          y={20}
          width={13}
          height={24}
          rx={3}
          fill={i === 4 ? 'var(--s-sorted)' : i < 3 ? idle : 'var(--s-active)'}
          opacity={i < 3 ? 0.35 : i === 4 ? 1 : 0.55}
        />
      ))}
      <path d="M54 52h56" stroke="var(--s-active)" strokeWidth={2.5} strokeLinecap="round" />
    </g>
  ),
  pathfinding: (
    <g>
      {Array.from({ length: 4 }, (_, r) =>
        Array.from({ length: 8 }, (_, c) => {
          const path = (r === 3 && c < 3) || (c === 2 && r >= 1) || (r === 1 && c >= 2 && c < 7) || (c === 6 && r === 0);
          const wall = c === 4 && r >= 2;
          return (
            <rect
              key={`${r}-${c}`}
              x={4 + c * 14.5}
              y={2 + r * 15}
              width={12.5}
              height={13}
              rx={2}
              fill={wall ? 'var(--ink)' : path ? 'var(--s-compare)' : idle}
              opacity={wall || path ? 1 : 0.3}
            />
          );
        }),
      )}
    </g>
  ),
  graphs: (
    <g strokeWidth={2.5} stroke={idle}>
      <path d="M20 16 58 10M20 16 34 50M58 10 34 50M58 10 98 26M34 50 82 54M98 26 82 54" fill="none" />
      <path d="M20 16 58 10 98 26" fill="none" stroke="var(--s-sorted)" strokeWidth={3.5} />
      {[
        [20, 16, 'var(--s-sorted)'],
        [58, 10, 'var(--s-sorted)'],
        [34, 50, idle],
        [98, 26, 'var(--s-compare)'],
        [82, 54, idle],
      ].map(([x, y, f], i) => (
        <circle key={i} cx={x} cy={y} r={7.5} fill={f as string} stroke="var(--bg)" strokeWidth={2} />
      ))}
    </g>
  ),
  dp: (
    <g>
      {Array.from({ length: 4 }, (_, r) =>
        Array.from({ length: 6 }, (_, c) => {
          const filled = r * 6 + c < 15;
          const current = r * 6 + c === 15;
          return (
            <rect
              key={`${r}-${c}`}
              x={6 + c * 18.5}
              y={2 + r * 15}
              width={16}
              height={13}
              rx={2}
              fill={current ? 'var(--s-compare)' : filled ? 'var(--s-active)' : idle}
              opacity={current ? 1 : filled ? 0.35 + (r * 6 + c) / 30 : 0.25}
            />
          );
        }),
      )}
    </g>
  ),
  greedy: (
    <g>
      {[
        [6, 42, 'var(--s-sorted)', 8],
        [26, 30, idle, 22],
        [50, 34, 'var(--s-sorted)', 36],
        [64, 40, idle, 50],
        [86, 28, 'var(--s-sorted)', 8],
      ].map(([x, w, f, y], i) => (
        <rect key={i} x={x as number} y={(y as number) + 2} width={w as number} height={10} rx={3} fill={f as string} opacity={f === idle ? 0.45 : 1} />
      ))}
      <path d="M4 62h112" stroke={idle} strokeWidth={2} />
    </g>
  ),
};
