import { Link } from 'react-router-dom';

/** Page banner with breadcrumb, used on inner pages */
export default function PageBanner({ image, crumb, title, children }) {
  return (
    <section className="page-banner" style={{ backgroundImage: `url('${image}')` }}>
      <div className="container">
        <nav aria-label="breadcrumb">
          <ol className="breadcrumb">
            <li className="breadcrumb-item"><Link to="/">Home</Link></li>
            <li className="breadcrumb-item active" aria-current="page">{crumb}</li>
          </ol>
        </nav>
        <h1>{title}</h1>
        {children && <p>{children}</p>}
      </div>
    </section>
  );
}
