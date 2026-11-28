import { useEffect } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './AuthContext';
import AdminLayout from './components/AdminLayout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ProductsList from './pages/ProductsList';
import ProductForm from './pages/ProductForm';
import Enquiries from './pages/Enquiries';
import Settings from './pages/Settings';
import Account from './pages/Account';
import { CategoriesPage, CollectionsPage, HeroSlidesPage, TestimonialsPage } from './pages/resources';
import { adminUrl } from './config';
import './admin.css';

function Gate() {
  const { token, admin, checking } = useAuth();
  if (checking) return <div className="adm-center"><div className="spinner-border text-secondary" role="status" /></div>;
  if (!token || !admin) return <Login />;
  return (
    <Routes>
      <Route element={<AdminLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="products" element={<ProductsList />} />
        <Route path="products/new" element={<ProductForm />} />
        <Route path="products/:id" element={<ProductForm />} />
        <Route path="categories" element={<CategoriesPage />} />
        <Route path="collections" element={<CollectionsPage />} />
        <Route path="hero-slides" element={<HeroSlidesPage />} />
        <Route path="testimonials" element={<TestimonialsPage />} />
        <Route path="enquiries" element={<Enquiries />} />
        <Route path="settings" element={<Settings />} />
        <Route path="account" element={<Account />} />
        <Route path="*" element={<Navigate to={adminUrl()} replace />} />
      </Route>
    </Routes>
  );
}

export default function AdminApp() {
  // Keep the admin out of search engines
  useEffect(() => {
    const meta = document.createElement('meta');
    meta.name = 'robots'; meta.content = 'noindex, nofollow';
    document.head.appendChild(meta);
    document.body.classList.add('adm-body');
    return () => { meta.remove(); document.body.classList.remove('adm-body'); };
  }, []);

  return (
    <AuthProvider>
      <Gate />
    </AuthProvider>
  );
}
