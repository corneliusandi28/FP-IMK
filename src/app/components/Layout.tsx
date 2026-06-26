import React, { useEffect } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router';
import { Brain, Settings, ArrowLeft, LogOut } from 'lucide-react';
import { useAppContext } from '../context/AppContext';

export const Layout: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const isHome = location.pathname === '/';
  const { user, signOut } = useAppContext();

  useEffect(() => {
    if (!user && location.pathname !== '/auth') {
      navigate('/auth');
    } else if (user && location.pathname === '/auth') {
      navigate('/');
    }
  }, [user, location.pathname, navigate]);

  if (!user && location.pathname !== '/auth') return null;
  if (location.pathname === '/auth') return <Outlet />;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-indigo-200">
      <header className="sticky top-0 z-10 bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-screen-xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {!isHome && (
              <Link 
                to="/" 
                className="p-2 -ml-2 mr-1 rounded-full hover:bg-slate-100 transition-colors"
                aria-label="Back to dashboard"
              >
                <ArrowLeft className="w-6 h-6 text-slate-700" />
              </Link>
            )}
            <Link to="/" className="flex items-center gap-2" aria-label="BrainSpark Home">
              <div className="bg-indigo-600 p-1.5 rounded-lg">
                <Brain className="w-6 h-6 text-white" />
              </div>
              <span className="font-bold text-xl tracking-tight text-slate-800">BrainSpark</span>
            </Link>
          </div>
          
          <nav className="flex items-center gap-2">
            <Link 
              to="/settings" 
              className="p-2 rounded-full hover:bg-slate-100 transition-colors flex items-center gap-2"
              aria-label="Accessibility and Settings"
            >
              <Settings className="w-6 h-6 text-slate-700" />
            </Link>
            <button
              onClick={signOut}
              className="p-2 rounded-full hover:bg-slate-100 transition-colors flex items-center gap-2 text-rose-600"
              aria-label="Log Out"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </nav>
        </div>
      </header>

      <main className="max-w-screen-xl mx-auto p-4 sm:p-6 lg:p-8">
        <Outlet />
      </main>
    </div>
  );
};
