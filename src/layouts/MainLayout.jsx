import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import FloatingWhatsApp from '../components/layout/FloatingWhatsApp';
import { useSite } from '../providers/SiteProvider';

export default function MainLayout() {
  const { pathname } = useLocation();
  const { siteError } = useSite();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);

  return (
    <div className="flex min-h-screen flex-col bg-surface text-ink">
      <Navbar />
      <main className="flex-1">
        {siteError && (
          <div
            role="alert"
            className="mx-auto mt-4 flex max-w-7xl items-start gap-2 rounded-2xl border border-accent bg-accent/20 px-5 py-3 text-sm text-primary-dark"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{siteError}</span>
          </div>
        )}
        <Outlet />
      </main>
      <Footer />
      <FloatingWhatsApp />
    </div>
  );
}
