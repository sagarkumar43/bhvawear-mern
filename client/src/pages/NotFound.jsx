import { Link } from 'react-router-dom';
import useDocumentTitle from '../hooks/useDocumentTitle';

export default function NotFound() {
  useDocumentTitle('Page not found | BHVA textiles');
  return (
    <section className="section">
      <div className="container">
        <div className="empty-state">
          <i className="bi bi-signpost-split" />
          <h1 className="mt-3">Page not found</h1>
          <p className="text-muted">The page you&apos;re looking for doesn&apos;t exist or has moved.</p>
          <div className="d-flex justify-content-center flex-wrap gap-2">
            <Link to="/" className="btn btn-dark btn-lg">Go to Home</Link>
            <Link to="/products" className="btn btn-outline-dark btn-lg">Browse fabrics</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
