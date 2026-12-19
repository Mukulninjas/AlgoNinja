import { useSearchParams } from 'react-router-dom';
import { CATEGORIES, categoryById } from '../algorithms/categories';
import { ALGORITHMS } from '../algorithms/registry';
import { AlgorithmCard } from '../components/AlgorithmCard';
import type { Difficulty } from '../engine/types';

const DIFFICULTIES: Difficulty[] = ['Easy', 'Medium', 'Hard'];

export function Catalog() {
  const [params, setParams] = useSearchParams();
  const query = params.get('q') ?? '';
  const category = categoryById(params.get('category') ?? '')?.id;
  const difficulty = DIFFICULTIES.find((d) => d === params.get('difficulty'));

  const update = (key: string, value: string | undefined) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  const needle = query.trim().toLowerCase();
  const results = ALGORITHMS.filter(
    (a) =>
      (!category || a.category === category) &&
      (!difficulty || a.difficulty === difficulty) &&
      (!needle || `${a.name} ${a.summary} ${a.tags.join(' ')}`.toLowerCase().includes(needle)),
  );
  const shownCategories = CATEGORIES.filter((c) => !category || c.id === category);

  return (
    <>
      <section className="page-head band zone">
        <div className="wrap">
          <h1>Algorithms</h1>
          <p className="lead muted">Choose one to open its visualizer. Filter by topic or difficulty, or search by name.</p>

          <div className="filters">
            <label className="search">
              <span className="sr-only">Search algorithms</span>
              <input type="search" id="algo-search" placeholder="Search, e.g. stable, binary, heap" value={query} onChange={(e) => update('q', e.target.value)} />
            </label>
            <div className="chip-row" role="group" aria-label="Topic">
              <button type="button" className="filter-chip" aria-pressed={!category} onClick={() => update('category', undefined)}>
                All topics
              </button>
              {CATEGORIES.map((c) => (
                <button key={c.id} type="button" className="filter-chip" aria-pressed={category === c.id} onClick={() => update('category', c.id)}>
                  {c.name}
                </button>
              ))}
            </div>
            <div className="chip-row" role="group" aria-label="Difficulty">
              <button type="button" className="filter-chip" aria-pressed={!difficulty} onClick={() => update('difficulty', undefined)}>
                Any difficulty
              </button>
              {DIFFICULTIES.map((d) => (
                <button key={d} type="button" className="filter-chip" aria-pressed={difficulty === d} onClick={() => update('difficulty', d)}>
                  {d}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap catalog">
          {shownCategories.map((c) => {
            const items = results.filter((a) => a.category === c.id);
            const filtering = needle || difficulty;
            if (filtering && items.length === 0) return null;
            return (
              <section key={c.id} className="catalog-group" aria-labelledby={`cat-${c.id}`}>
                <div className="catalog-group-head">
                  <h2 id={`cat-${c.id}`}>{c.name}</h2>
                  <p className="muted">{c.blurb}</p>
                </div>
                {items.length > 0 ? (
                  <div className="card-grid">
                    {items.map((a) => (
                      <AlgorithmCard key={a.slug} algorithm={a} />
                    ))}
                  </div>
                ) : (
                  <p className="soon-note">
                    Coming soon: <span className="muted">{c.planned.join(', ')}.</span>
                  </p>
                )}
              </section>
            );
          })}
          {results.length === 0 && (needle || difficulty) && (
            <div className="empty">
              <h2>No algorithms match those filters</h2>
              <p className="muted">Try a different word, or clear the filters.</p>
              <button type="button" className="btn" onClick={() => setParams({}, { replace: true })}>
                Clear filters
              </button>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
