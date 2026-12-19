import { Link } from 'react-router-dom';
import { algorithmPath } from '../algorithms/registry';
import type { Algorithm } from '../engine/types';

export function AlgorithmCard({ algorithm }: { algorithm: Algorithm }) {
  return (
    <Link to={algorithmPath(algorithm)} className="algo-card">
      <div className="algo-card-head">
        <h3>{algorithm.name}</h3>
        <span className={`chip ${algorithm.difficulty.toLowerCase()}`}>{algorithm.difficulty}</span>
      </div>
      <p className="muted">{algorithm.summary}</p>
      <dl className="algo-card-facts">
        <div>
          <dt>Average</dt>
          <dd>{algorithm.complexity.average}</dd>
        </div>
        <div>
          <dt>Worst</dt>
          <dd>{algorithm.complexity.worst}</dd>
        </div>
        <div>
          <dt>Space</dt>
          <dd>{algorithm.complexity.space}</dd>
        </div>
      </dl>
    </Link>
  );
}
