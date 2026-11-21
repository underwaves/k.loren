import { useEffect, useState } from 'react';

export default function App() {
  const [path, setPath] = useState(() => window.location.pathname);

  useEffect(() => {
    const onPopState = () => setPath(window.location.pathname);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const isAdmin = path === '/admin' || path.startsWith('/admin/');

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0B1030] to-[#1B2A5C] text-[#F8F5EE]">
      {isAdmin ? (
        <div className="p-8 text-center">LORENTZX Admin Foundation</div>
      ) : (
        <div className="p-8 text-center">LORENTZX Customer Queue Foundation</div>
      )}
    </div>
  );
}
