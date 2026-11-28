import { Link } from 'react-router-dom';
import { useSite } from '../context/SiteContext';

/** Category card. Pass onSelect to render a button (in-page filtering on the Categories page). */
export default function CategoryCard({ category: c, onSelect, selected = false }) {
  const { getProductsByCategory } = useSite();
  const count = getProductsByCategory(c.slug).length;
  const inner = (
    <>
      <div className="category-img"><img src={c.image} alt={`${c.name} fabric`} loading="lazy" /></div>
      <div className="category-overlay">
        <span className="category-icon"><i className={`bi ${c.icon}`} /></span>
        <h3>{c.name}</h3>
        <p>{c.description}</p>
        <span className="category-link">{count} fabrics <i className="bi bi-arrow-right" /></span>
      </div>
    </>
  );
  const cls = `category-card${selected ? ' selected' : ''}`;
  return onSelect
    ? <button type="button" className={cls} onClick={() => onSelect(c.slug)} aria-pressed={selected}>{inner}</button>
    : <Link to={`/products?category=${c.slug}`} className={cls}>{inner}</Link>;
}
