import { Link } from 'react-router-dom';

export function NotFound() {
  return (
    <section className="band">
      <div className="wrap empty">
        <h1>Page not found</h1>
        <p className="muted">That algorithm or page does not exist (yet).</p>
        <Link to="/algorithms" className="btn primary">
          Browse algorithms
        </Link>
      </div>
    </section>
  );
}
