import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { algorithmPath, findAlgorithm } from '../algorithms/registry';
import { usePlayer } from '../engine/usePlayer';
import type { ArrayAlgorithm } from '../engine/types';
import { ArrayBars } from '../visualizers/ArrayBars';
import { PauseIcon, PlayIcon } from './Icons';

const DEMOS = ['quick-sort', 'merge-sort', 'insertion-sort']
  .map((slug) => findAlgorithm('sorting', slug))
  .filter((a): a is ArrayAlgorithm => a !== undefined);

const DEMO_SIZE = 28;
const PAUSE_BETWEEN_MS = 1600;

const prefersReducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

/** The home-page picture: a real algorithm running on loop. */
export function LiveDemo() {
  const [round, setRound] = useState(0);
  const [autoplay] = useState(() => !prefersReducedMotion());
  const algorithm = DEMOS[round % DEMOS.length];
  const steps = useMemo(() => algorithm.run(algorithm.makeInput(DEMO_SIZE)), [algorithm, round]);
  const player = usePlayer(steps.length, steps);
  const step = steps[player.index];
  const maxValue = useMemo(() => Math.max(...steps[0].frame.values), [steps]);

  useEffect(() => {
    if (autoplay) {
      player.setSpeed(8);
      player.play();
    }
    // Start each new round once (`player` is a new object every render, so it is not a dependency).
  }, [steps, autoplay]);

  // When a round finishes, move on to the next algorithm.
  useEffect(() => {
    if (!autoplay || player.playing || player.index < player.last) return;
    const id = setTimeout(() => setRound((r) => r + 1), PAUSE_BETWEEN_MS);
    return () => clearTimeout(id);
  }, [autoplay, player.playing, player.index, player.last]);

  return (
    <div className="demo">
      <div className="demo-head">
        <div>
          <span className="demo-name">{algorithm.name}</span>
          <span className="muted"> on {DEMO_SIZE} values</span>
        </div>
        <button type="button" className="icon-btn" onClick={player.toggle} aria-label={player.playing ? 'Pause demo' : 'Play demo'}>
          {player.playing ? <PauseIcon /> : <PlayIcon />}
        </button>
      </div>
      <ArrayBars frame={step.frame} maxValue={maxValue} label={`${algorithm.name} demo: ${step.note}`} compact />
      <div className="demo-foot">
        <p className="demo-note" aria-live="off">
          {step.note}
        </p>
        <Link to={algorithmPath(algorithm)} className="demo-link">
          Open {algorithm.name}
        </Link>
      </div>
    </div>
  );
}
