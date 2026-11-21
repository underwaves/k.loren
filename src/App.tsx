import { useCallback, useEffect, useState } from 'react';
import { StarryBackground } from './components/effects/StarryBackground';
import { StarClickEffect } from './components/effects/StarClickEffect';
import { CustomerPage } from './pages/CustomerPage';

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
        <div className="relative z-10 p-8 text-center">
          <p className="text-[#F6E3A1] font-heading">LORENTZX Admin (Phase 3)</p>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="mt-4 px-4 py-2 rounded-xl bg-[#1B2A5C] border border-[#E6C36A]/40 text-xs"
          >
            กลับหน้าลูกค้า
          </button>
        </div>
      ) : (
        <CustomerPage onNavigateAdmin={() => navigate('/admin')} />
      )}
    </div>
  );
}
