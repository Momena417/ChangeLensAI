import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Eye, Settings, Zap } from 'lucide-react';

const NAV = [
  { to: '/', label: 'Dashboard' },
  { to: '/compare', label: 'Compare' },
  { to: '/history', label: 'History' },
  { to: '/settings', label: 'AI Setup' },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <header
        className={`sticky top-0 z-40 border-b transition-all ${
          scrolled ? 'border-slate-200 bg-white/90 shadow-sm backdrop-blur-md' : 'border-transparent bg-white/60 backdrop-blur-sm'
        }`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-electric-600 to-violet2-600 shadow-sm">
              <Eye className="h-5 w-5 text-white" strokeWidth={2.2} />
            </span>
            <span className="leading-tight">
              <span className="block font-display text-[15px] font-bold tracking-tight text-navy-900">
                CHANGE LENS <span className="text-electric-600">AI</span>
              </span>
              <span className="hidden text-[10px] font-medium text-navy-400 sm:block">
                Never miss what changed, what matters, or what to do next
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                    isActive ? 'bg-navy-50 text-navy-900' : 'text-navy-500 hover:bg-slate-100 hover:text-navy-800'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Link to="/settings" className="rounded-lg p-2 text-navy-500 transition-colors hover:bg-slate-100 hover:text-navy-800" title="AI Setup">
              <Settings className="h-5 w-5" />
            </Link>
            <Link to="/compare" className="btn-primary !px-4 !py-2 text-xs sm:text-sm">
              <Zap className="h-4 w-4" />
              New Comparison
            </Link>
          </div>
        </div>

        <nav className="flex items-center gap-1 overflow-x-auto border-t border-slate-100 px-4 py-2 md:hidden">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                  isActive ? 'bg-navy-50 text-navy-900' : 'text-navy-500'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">{children}</main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-6 text-xs text-navy-400 sm:flex-row sm:px-6 lg:px-8">
          <p>ChangeLens AI — compare documents, understand the impact, act with confidence.</p>
          <p>Runs entirely in your browser. Your documents never leave your device unless you enable AI.</p>
        </div>
      </footer>
    </div>
  );
}
