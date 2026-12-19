import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { categoryById } from '../algorithms/categories';
import { algorithmPath, algorithmsIn, findAlgorithm } from '../algorithms/registry';
import { InputPanel } from '../components/InputPanel';
import { PlayerControls } from '../components/PlayerControls';
import type { ArrayAlgorithm, ArrayInput, StatKey } from '../engine/types';
import { usePlayer } from '../engine/usePlayer';
import { ArrayBars } from '../visualizers/ArrayBars';
import { Legend } from '../visualizers/Legend';
import { NotFound } from './NotFound';

const STAT_LABELS: Record<StatKey, string> = {
  comparisons: 'Comparisons',
  swaps: 'Swaps',
  writes: 'Writes',
};

const defaultSize = (a: ArrayAlgorithm) => (a.category === 'searching' ? 15 : 24);

export function AlgorithmPage() {
  const { category = '', slug = '' } = useParams();
  const algorithm = findAlgorithm(category, slug);
  if (!algorithm) return <NotFound />;
  // Keyed so that switching algorithms starts from a fresh state.
  return <Workbench key={algorithm.slug} algorithm={algorithm} />;
}

function Workbench({ algorithm }: { algorithm: ArrayAlgorithm }) {
  const [size, setSize] = useState(() => defaultSize(algorithm));
  const [input, setInput] = useState<ArrayInput>(() => algorithm.makeInput(defaultSize(algorithm)));
  const steps = useMemo(() => algorithm.run(input), [algorithm, input]);
  const player = usePlayer(steps.length, steps);
  const step = steps[player.index];
  const maxValue = useMemo(() => Math.max(1, ...input.values), [input]);
  const category = categoryById(algorithm.category);
  const siblings = algorithmsIn(algorithm.category).filter((a) => a.slug !== algorithm.slug);

  useEffect(() => {
    document.title = `${algorithm.name} | AlgoNinja`;
    return () => {
      document.title = 'AlgoNinja | Algorithm Visualizer';
    };
  }, [algorithm]);

  // Keyboard shortcuts, ignored while typing or adjusting a control.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target instanceof Element ? e.target : null;
      if (el?.closest('input, textarea, select, [contenteditable="true"]') || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === ' ' && !el?.closest('button, a')) {
        e.preventDefault();
        player.toggle();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        player.next();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        player.prev();
      } else if (e.key === 'Home') {
        e.preventDefault();
        player.reset();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [player]);

  const randomize = (n = size) => setInput(algorithm.makeInput(n));
  const changeSize = (n: number) => {
    setSize(n);
    randomize(n);
  };
  const applyCustom = (custom: ArrayInput) => {
    setSize(custom.values.length);
    setInput(custom);
  };

  return (
    <>
      <section className="algo-head band zone">
        <div className="wrap">
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link to="/algorithms">Algorithms</Link>
            <span aria-hidden="true">/</span>
            <Link to={`/algorithms?category=${algorithm.category}`}>{category?.name}</Link>
          </nav>
          <div className="algo-title">
            <h1>{algorithm.name}</h1>
            <div className="chip-row">
              <span className={`chip ${algorithm.difficulty.toLowerCase()}`}>{algorithm.difficulty}</span>
              {algorithm.tags.map((tag) => (
                <span key={tag} className="chip">
                  {tag}
                </span>
              ))}
            </div>
          </div>
          <div className="algo-meta">
          <p className="lead">{algorithm.summary}</p>
          <dl className="complexity" aria-label="Complexity">
            {(
              [
                ['Best time', algorithm.complexity.best],
                ['Average time', algorithm.complexity.average],
                ['Worst time', algorithm.complexity.worst],
                ['Extra space', algorithm.complexity.space],
              ] as const
            ).map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          </div>
        </div>
      </section>

      <section className="band workbench-band">
        <div className="wrap workbench">
          <div className="stage">
            {input.target !== undefined && (
              <p className="target">
                Searching for <strong>{input.target}</strong>
              </p>
            )}
            <ArrayBars frame={step.frame} maxValue={maxValue} label={`${algorithm.name}, step ${player.index + 1}: ${step.note}`} />
            <div className="caption" aria-live="polite">
              <span className="caption-step">
                Step {player.index + 1} of {steps.length}
              </span>
              <p>{step.note}</p>
            </div>
            <PlayerControls player={player} />
          </div>

          <aside className="side">
            <section className="panel" aria-labelledby="stats-heading">
              <h3 id="stats-heading">Counters</h3>
              <dl className="stats">
                {algorithm.stats.map((key) => (
                  <div key={key}>
                    <dt>{STAT_LABELS[key]}</dt>
                    <dd>{step.stats[key]}</dd>
                  </div>
                ))}
                <div>
                  <dt>Elements</dt>
                  <dd>{input.values.length}</dd>
                </div>
              </dl>
            </section>

            <section className="panel" aria-labelledby="legend-heading">
              <h3 id="legend-heading">Legend</h3>
              <Legend states={algorithm.legend} />
            </section>

            <InputPanel algorithm={algorithm} size={size} onSizeChange={changeSize} onRandomize={() => randomize()} onCustomInput={applyCustom} />

            <section className="panel shortcuts" aria-labelledby="keys-heading">
              <h3 id="keys-heading">Keyboard</h3>
              <ul>
                <li>
                  <kbd>Space</kbd> play or pause
                </li>
                <li>
                  <kbd>←</kbd> <kbd>→</kbd> step back or forward
                </li>
                <li>
                  <kbd>Home</kbd> restart
                </li>
              </ul>
            </section>
          </aside>
        </div>
      </section>

      {siblings.length > 0 && (
        <section className="band zone" aria-labelledby="more-heading">
          <div className="wrap">
            <h2 id="more-heading">More {category?.name.toLowerCase()} algorithms</h2>
            <ul className="sibling-list">
              {siblings.map((a) => (
                <li key={a.slug}>
                  <Link to={algorithmPath(a)}>
                    <span>{a.name}</span>
                    <span className="muted">{a.complexity.average}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  );
}
