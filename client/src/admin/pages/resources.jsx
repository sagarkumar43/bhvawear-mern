import ResourceManager from '../components/ResourceManager';

const common = [
  { name: 'order', label: 'Display order', type: 'number', col: 'col-md-6', help: 'Lower numbers appear first.' },
  { name: 'active', label: 'Live', type: 'switch', switchLabel: 'Show on website', col: 'col-md-6 d-flex align-items-end pb-2' }
];

export function CategoriesPage() {
  return (
    <ResourceManager
      endpoint="/categories" title="Categories" singular="Category"
      subtitle="Fabric families shown on the home page, categories page, filters and footer."
      defaults={{ name: '', slug: '', icon: 'bi-grid', description: '', order: 0, active: true }}
      fields={[
        { name: 'name', label: 'Name', required: true, col: 'col-md-6' },
        { name: 'slug', label: 'URL slug', required: true, slug: true, slugFrom: 'name', col: 'col-md-6', help: 'Used in links like /products?category=cotton' },
        { name: 'icon', label: 'Icon', type: 'icon', col: 'col-md-6', help: <>Any <a href="https://icons.getbootstrap.com/" target="_blank" rel="noreferrer">Bootstrap Icon</a> class, e.g. bi-flower1</> },
        { name: 'image', label: 'Image', type: 'image', col: 'col-md-6' },
        { name: 'description', label: 'Description', type: 'textarea', rows: 2 },
        ...common
      ]}
      columns={[
        { label: 'Name', render: c => <><i className={`bi ${c.icon} me-1`} /> <strong>{c.name}</strong><div className="small text-muted">{c.description}</div></> },
        { label: 'Slug', render: c => <code>{c.slug}</code> }
      ]}
    />
  );
}

export function CollectionsPage() {
  return (
    <ResourceManager
      endpoint="/collections" title="Collections" singular="Collection"
      subtitle="Curated groups (Premium, Trending…). Assign products to collections from the product form."
      defaults={{ name: '', slug: '', tagline: '', description: '', order: 0, active: true }}
      fields={[
        { name: 'name', label: 'Name', required: true, col: 'col-md-6' },
        { name: 'slug', label: 'URL slug', required: true, slug: true, slugFrom: 'name', col: 'col-md-6', help: 'Used in links like /collections#col-premium' },
        { name: 'tagline', label: 'Tagline', col: 'col-md-6' },
        { name: 'image', label: 'Banner image', type: 'image', col: 'col-md-6' },
        { name: 'description', label: 'Description', type: 'textarea', rows: 3 },
        ...common
      ]}
      columns={[
        { label: 'Name', render: c => <><strong>{c.name}</strong><div className="small text-muted">{c.tagline}</div></> },
        { label: 'Slug', render: c => <code>{c.slug}</code> }
      ]}
    />
  );
}

export function HeroSlidesPage() {
  return (
    <ResourceManager
      endpoint="/hero-slides" title="Hero Slider" singular="Slide"
      subtitle="Large banner slides at the top of the home page."
      defaults={{ eyebrow: '', title: '', text: '', primaryLabel: 'Explore Fabrics', primaryLink: '/products', secondaryLabel: 'Get a Quote', secondaryLink: '/enquiry', showSearch: false, order: 0, active: true }}
      fields={[
        { name: 'eyebrow', label: 'Small heading', col: 'col-md-6', placeholder: 'Premium Collection 2026' },
        { name: 'image', label: 'Background image', type: 'image', col: 'col-md-6', help: 'Wide image, at least 1920×900 px.' },
        { name: 'title', label: 'Title', required: true, help: 'Wrap words in *asterisks* to show them in gold italics, e.g. Fabrics woven for *timeless* luxury' },
        { name: 'text', label: 'Text', type: 'textarea', rows: 2 },
        { name: 'primaryLabel', label: 'Main button text', col: 'col-md-6' },
        { name: 'primaryLink', label: 'Main button link', col: 'col-md-6', placeholder: '/products?category=linen' },
        { name: 'secondaryLabel', label: 'Second button text', col: 'col-md-6' },
        { name: 'secondaryLink', label: 'Second button link', col: 'col-md-6', placeholder: '/enquiry' },
        { name: 'showSearch', label: 'Search box', type: 'switch', switchLabel: 'Show a fabric search box instead of buttons' },
        ...common
      ]}
      columns={[
        { label: 'Slide', render: s => <><div className="small text-muted">{s.eyebrow}</div><strong>{s.title.replace(/\*/g, '')}</strong></> },
        { label: 'Buttons', render: s => (s.showSearch ? <span className="badge text-bg-light">Search box</span> : [s.primaryLabel, s.secondaryLabel].filter(Boolean).join(' · ')) }
      ]}
    />
  );
}

export function TestimonialsPage() {
  return (
    <ResourceManager
      endpoint="/testimonials" title="Testimonials" singular="Testimonial"
      subtitle="Customer quotes shown on the home page."
      defaults={{ name: '', role: '', text: '', rating: 5, order: 0, active: true }}
      fields={[
        { name: 'name', label: 'Customer name', required: true, col: 'col-md-6' },
        { name: 'role', label: 'Role & company', col: 'col-md-6', placeholder: 'Sourcing Head, Urban Thread Apparel' },
        { name: 'text', label: 'Quote', type: 'textarea', rows: 4, required: true },
        { name: 'rating', label: 'Rating', type: 'rating', col: 'col-md-6' },
        { name: 'order', label: 'Display order', type: 'number', col: 'col-md-6' },
        { name: 'active', label: 'Live', type: 'switch', switchLabel: 'Show on website' }
      ]}
      columns={[
        { label: 'Customer', render: t => <><strong>{t.name}</strong><div className="small text-muted">{t.role}</div></> },
        { label: 'Quote', render: t => <span className="small d-inline-block text-truncate" style={{ maxWidth: 360 }}>{t.text}</span> },
        { label: 'Rating', render: t => <span className="text-warning">{'★'.repeat(t.rating)}</span> }
      ]}
    />
  );
}
