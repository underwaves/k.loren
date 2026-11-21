import { useCallback, useEffect, useState } from 'react';
import { StarryBackground } from './components/effects/StarryBackground';
import { StarClickEffect } from './components/effects/StarClickEffect';
import { CustomerPage } from './pages/CustomerPage';
import { AdminPage } from './pages/AdminPage';

export default function App() {
  const [path, setPath] = useState(() => window.location.pathname);

  useEffect(() => {
    const onPopState = () => setPath(window.location.pathname);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((to: string) => {
    window.history.pushState({}, '', to);
    setPath(to);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const isAdmin = path === '/admin' || path.startsWith('/admin/');

  return (
    <div className="relative min-h-screen bg-[#0B1030] text-[#F8F5EE] overflow-x-hidden">
      <StarryBackground />
      <StarClickEffect />

      {isAdmin ? (
        <AdminPage onNavigatePublic={() => navigate('/')} />
      ) : (
        <CustomerPage onNavigateAdmin={() => navigate('/admin')} />
      )}
    </div>
  );
}
