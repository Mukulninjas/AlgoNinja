import { Link } from 'react-router-dom';
import { CATEGORIES } from '../algorithms/categories';
import { ALGORITHMS, algorithmPath, algorithmsIn } from '../algorithms/registry';
import { CategoryGlyph } from '../components/CategoryGlyph';
import { ArrowIcon } from '../components/Icons';
import { LiveDemo } from '../components/LiveDemo';

const FIRST = ALGORITHMS[0];

const HOW = [
  {
    title: 'Watch it run',
    text: 'Every comparison, swap and write is its own step, coloured by what it does and labelled with the pointers you would write on paper: i, j, lo, mid, hi.',
  },
  {
    title: 'Step through it',
    text: 'Pause anywhere, go back a step, scrub the timeline or slow it down. Each step comes with one plain sentence saying what just happened and why.',
  },
  {
    title: 'Connect it to code',
    text: 'Every step is already tied to a line of C++. Next up: the code panel that highlights each line as it runs, with a line-by-line explanation.',
  },
];

export function Home() {
  return (
    <>
      <section className="hero band">
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <h1>See every step an algorithm takes.</h1>
            <p className="lead">
              AlgoNinja turns the algorithms behind DSA interviews into animations you can play, pause and step through: sorting and searching today, with
              pathfinding, graphs, dynamic programming and greedy algorithms on the way.
            </p>
            <div className="hero-ctas">
              <Link to={algorithmPath(FIRST)} className="btn primary">
                Start with {FIRST.name} <ArrowIcon width={18} height={18} />
              </Link>
              <Link to="/algorithms" className="btn">
                Browse all algorithms
              </Link>
            </div>
          </div>
          <LiveDemo />
        </div>
      </section>

      <section className="band" aria-labelledby="topics-heading">
        <div className="wrap">
          <div className="section-head">
            <h2 id="topics-heading">Pick a topic and watch it work</h2>
            <p className="muted">Each topic gets its own visualizer: bars for arrays, a grid for maps, nodes and edges for graphs, a table for DP.</p>
          </div>
          <div className="topic-grid">
            {CATEGORIES.map((category) => {
              const live = algorithmsIn(category.id);
              return (
                <article key={category.id} className={`topic ${live.length ? '' : 'soon'}`}>
                  <CategoryGlyph id={category.id} />
                  <div className="topic-head">
                    <h3>{category.name}</h3>
                    <span className="chip">{live.length ? `${live.length} algorithms` : 'Coming soon'}</span>
                  </div>
                  <p className="muted">{category.blurb}</p>
                  <ul className="topic-list">
                    {live.map((a) => (
                      <li key={a.slug}>
                        <Link to={algorithmPath(a)}>{a.name}</Link>
                      </li>
                    ))}
                    {category.planned.map((name) => (
                      <li key={name} className="planned">
                        {name}
                      </li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="band zone" aria-labelledby="how-heading">
        <div className="wrap">
          <div className="section-head">
            <h2 id="how-heading">Built for learning, not just watching</h2>
          </div>
          <div className="how-grid">
            {HOW.map((item) => (
              <div key={item.title} className="how">
                <h3>{item.title}</h3>
                <p className="muted">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="band" aria-labelledby="path-heading">
        <div className="wrap">
          <div className="section-head">
            <h2 id="path-heading">A learning path that builds on itself</h2>
            <p className="muted">Each topic uses ideas from the one before it, so work through them in order if you are starting out.</p>
          </div>
          <ol className="path">
            {CATEGORIES.map((category) => {
              const count = algorithmsIn(category.id).length;
              return (
                <li key={category.id} className={count ? 'live' : ''}>
                  <Link to={`/algorithms?category=${category.id}`}>
                    <span className="path-name">{category.name}</span>
                    <span className="path-meta muted">{count ? `${count} live` : `${category.planned.length} planned`}</span>
                  </Link>
                </li>
              );
            })}
          </ol>
        </div>
      </section>
    </>
  );
}
