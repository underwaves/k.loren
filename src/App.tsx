import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { StarryBackground } from './components/effects/StarryBackground';
import { StarClickEffect } from './components/effects/StarClickEffect';
import { CustomerPage } from './pages/CustomerPage';

const AdminPage = lazy(() =>
  import('./pages/AdminPage').then((m) => ({ default: m.AdminPage }))
);

export default function App() {
  const [path, setPath] = useState(() => window.location.pathname);
  const [themeMode, setThemeMode] = useState<'night' | 'day'>(() => {
    try {
      const saved = window.localStorage.getItem('lorentzx_theme_mode');
      return saved === 'day' ? 'day' : 'night';
    } catch {
      return 'night';
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (themeMode === 'day') {
      root.classList.add('theme-day');
      root.classList.remove('dark');
    } else {
      root.classList.remove('theme-day');
      root.classList.add('dark');
    }
    try {
      window.localStorage.setItem('lorentzx_theme_mode', themeMode);
    } catch {
      // ignore localStorage errors
    }
  }, [themeMode]);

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

  const toggleTheme = useCallback(() => {
    setThemeMode((prev) => (prev === 'night' ? 'day' : 'night'));
  }, []);

  const isAdmin = path === '/admin' || path.startsWith('/admin/');

  return (
    <div className="relative min-h-screen bg-[#0B1030] text-[#F8F5EE] overflow-x-clip transition-colors duration-500">
      <StarryBackground themeMode={themeMode} />
      <StarClickEffect />

      {isAdmin ? (
        <Suspense
          fallback={
            <div className="relative z-10 min-h-screen flex items-center justify-center text-sm text-[#F6E3A1]">
              กำลังโหลดหน้าจัดการหลังบ้าน...
            </div>
          }
        >
          <AdminPage
            onNavigatePublic={() => navigate('/')}
            themeMode={themeMode}
            onToggleTheme={toggleTheme}
          />
        </Suspense>
      ) : (
        <CustomerPage
          onNavigateAdmin={() => navigate('/admin')}
          themeMode={themeMode}
          onToggleTheme={toggleTheme}
        />
      )}
    </div>
  );
}
