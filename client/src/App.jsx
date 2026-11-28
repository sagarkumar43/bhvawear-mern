import { lazy, Suspense } from 'react';
import { Navigate, Outlet, Route, Routes, useLocation, useSearchParams } from 'react-router-dom';
import Layout from './components/Layout';
import { SiteProvider } from './context/SiteContext';
import { EnquiryProvider } from './context/EnquiryContext';
import Home from './pages/Home';
import About from './pages/About';
import Products from './pages/Products';
import ProductDetails from './pages/ProductDetails';
import Categories from './pages/Categories';
import Collections from './pages/Collections';
import Contact from './pages/Contact';
import Enquiry from './pages/Enquiry';
import NotFound from './pages/NotFound';
import { ADMIN_PATH } from './admin/config';

// The admin panel is a separate bundle, only downloaded when /BHVA-Dashboard/ is opened
const AdminApp = lazy(() => import('./admin/AdminApp'));

/** Old static URLs (e.g. product-details.html?id=cot-001) keep working */
function LegacyRedirect({ to }) {
  const { search, hash } = useLocation();
  return <Navigate to={`${to}${search}${hash}`} replace />;
}
function LegacyProductRedirect() {
  const [params] = useSearchParams();
  const id = params.get('id');
  return <Navigate to={id ? `/products/${id}` : '/products'} replace />;
}

/** Public website: loads catalogue + settings from the API, then renders the pages */
function PublicSite() {
  return (
    <SiteProvider>
      <EnquiryProvider>
        <Outlet />
      </EnquiryProvider>
    </SiteProvider>
  );
}

const AdminLoading = () => (
  <div className="site-loader"><div className="spinner-border text-secondary" role="status" /></div>
);

export default function App() {
  return (
    <Routes>
      {/* Admin panel — only reachable at this exact (case-sensitive) path */}
      <Route path={`${ADMIN_PATH}/*`} caseSensitive
             element={<Suspense fallback={<AdminLoading />}><AdminApp /></Suspense>} />

      <Route element={<PublicSite />}>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="about" element={<About />} />
          <Route path="products" element={<Products />} />
          <Route path="products/:id" element={<ProductDetails />} />
          <Route path="categories" element={<Categories />} />
          <Route path="collections" element={<Collections />} />
          <Route path="contact" element={<Contact />} />
          <Route path="enquiry" element={<Enquiry />} />

          <Route path="index.html" element={<LegacyRedirect to="/" />} />
          <Route path="about.html" element={<LegacyRedirect to="/about" />} />
          <Route path="products.html" element={<LegacyRedirect to="/products" />} />
          <Route path="product-details.html" element={<LegacyProductRedirect />} />
          <Route path="categories.html" element={<LegacyRedirect to="/categories" />} />
          <Route path="collections.html" element={<LegacyRedirect to="/collections" />} />
          <Route path="contact.html" element={<LegacyRedirect to="/contact" />} />
          <Route path="enquiry.html" element={<LegacyRedirect to="/enquiry" />} />

          <Route path="*" element={<NotFound />} />
        </Route>
      </Route>
    </Routes>
  );
}
