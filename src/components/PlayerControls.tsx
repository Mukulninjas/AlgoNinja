import { MAX_SPEED, MIN_SPEED, type Player } from '../engine/usePlayer';
import { NextIcon, PauseIcon, PlayIcon, PrevIcon, RestartIcon } from './Icons';

export function PlayerControls({ player }: { player: Player }) {
  const { index, last, playing, speed } = player;
  const atEnd = index >= last;

  return (
    <div className="controls" role="group" aria-label="Playback controls">
      <div className="controls-buttons">
        <button type="button" className="icon-btn" onClick={player.reset} disabled={index === 0} aria-label="Restart" title="Restart (Home)">
          <RestartIcon />
        </button>
        <button type="button" className="icon-btn" onClick={player.prev} disabled={index === 0} aria-label="Previous step" title="Previous step (←)">
          <PrevIcon />
        </button>
        <button
          type="button"
          className="icon-btn play"
          onClick={player.toggle}
          aria-label={playing ? 'Pause' : atEnd ? 'Replay' : 'Play'}
          title={playing ? 'Pause (Space)' : 'Play (Space)'}
        >
          {playing ? <PauseIcon /> : <PlayIcon />}
        </button>
        <button type="button" className="icon-btn" onClick={player.next} disabled={atEnd} aria-label="Next step" title="Next step (→)">
          <NextIcon />
        </button>
      </div>

      <label className="scrub">
        <span className="sr-only">Step</span>
        <input
          type="range"
          id="step-scrubber"
          min={0}
          max={last}
          value={index}
          onChange={(e) => player.seek(Number(e.target.value))}
          aria-valuetext={`Step ${index + 1} of ${last + 1}`}
        />
      </label>

      <label className="speed">
        <span>Speed</span>
        <input
          type="range"
          id="speed-slider"
          min={MIN_SPEED}
          max={MAX_SPEED}
          value={speed}
          onChange={(e) => player.setSpeed(Number(e.target.value))}
          aria-valuetext={`Speed ${speed} of ${MAX_SPEED}`}
        />
      </label>
    </div>
  );
}
