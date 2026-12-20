import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { logoutUser } from '../services/auth';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/menu', label: 'Menu' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/reservations', label: 'Reservations' },
  { to: '/contact', label: 'Contact' },
];

export function Navbar() {
  const { user, isAdmin } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const handleLogout = async () => {
    await logoutUser();
    navigate('/');
  };

  return (
    <header className="fixed top-0 inset-x-0 z-50 px-3 sm:px-6 pt-3 sm:pt-4 pointer-events-none">
      <div
        className={`pointer-events-auto max-w-7xl mx-auto px-5 sm:px-7 h-14 sm:h-16 rounded-2xl flex items-center justify-between gap-6 transition-all duration-300 border ${
          scrolled || mobileOpen
            ? 'bg-white/95 backdrop-blur-xl border-[#0D1F17]/18 shadow-lg shadow-[#1B4332]/8'
            : 'bg-[#FBF8F2]/88 backdrop-blur-md border-[#0D1F17]/12'
        }`}
      >
        <Link
          to="/"
          className="font-serif text-xl sm:text-2xl tracking-[0.18em] font-bold text-[#0D1F17] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B85634]"
        >
          LUMIÈRE
        </Link>

        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-7">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                `relative py-1 text-[13.5px] font-semibold tracking-[0.04em] whitespace-nowrap shrink-0 transition-colors ${
                  isActive
                    ? 'text-[#B85634] font-bold'
                    : 'text-[#18241E] hover:text-[#B85634]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {link.label}
                  {isActive && (
                    <motion.span
                      layoutId="nav-terracotta-bar"
                      transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute inset-x-0 -bottom-0.5 h-[2.5px] bg-[#B85634] rounded-full"
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-4 shrink-0">
          {user ? (
            <>
              <Link
                to={isAdmin ? '/admin' : '/dashboard'}
                className="text-[13.5px] tracking-[0.04em] font-bold text-[#0D1F17] hover:text-[#B85634] whitespace-nowrap shrink-0 transition-colors"
              >
                {isAdmin ? 'Admin' : 'Dashboard'}
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="px-4 py-2 rounded-lg text-[12px] font-bold tracking-[0.08em] border border-[#0D1F17]/30 text-[#0D1F17] hover:bg-[#0F2E22] hover:text-[#FBF8F2] whitespace-nowrap shrink-0 transition-colors cursor-pointer"
              >
                Sign Out
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="text-[13.5px] tracking-[0.04em] font-bold text-[#18241E] hover:text-[#B85634] whitespace-nowrap shrink-0 transition-colors"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="px-5 py-2 rounded-lg bg-[#0F2E22] text-[#FBF8F2] text-[12.5px] font-bold tracking-[0.08em] hover:bg-[#1F513B] whitespace-nowrap shrink-0 transition-colors"
              >
                Register
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          className="lg:hidden p-2 -mr-2 text-[#0D1F17] cursor-pointer"
        >
          {mobileOpen ? <X className="w-5 h-5" strokeWidth={1.7} /> : <Menu className="w-5 h-5" strokeWidth={1.7} />}
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-auto lg:hidden mt-2 max-w-7xl mx-auto rounded-2xl bg-white/98 backdrop-blur-xl border border-[#0D1F17]/18 p-6 shadow-xl"
          >
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              {NAV_LINKS.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.to === '/'}
                  className={({ isActive }) =>
                    `py-3 font-serif text-lg font-bold tracking-[0.04em] border-b border-[#EDF2EC] transition-colors ${
                      isActive ? 'text-[#B85634]' : 'text-[#0D1F17]'
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
              <div className="pt-5 flex flex-col gap-3">
                {user ? (
                  <>
                    <Link
                      to="/dashboard"
                      className="w-full text-center py-3 rounded-lg border border-[#1B4332]/25 text-xs font-medium tracking-[0.14em] text-[#0D1F17]"
                    >
                      Customer Dashboard
                    </Link>
                    {isAdmin && (
                      <Link
                        to="/admin"
                        className="w-full text-center py-3 rounded-lg bg-[#C86D4B] text-white text-xs font-semibold tracking-[0.14em]"
                      >
                        Admin Dashboard
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full py-3 rounded-lg bg-[#EDF2EC] text-[#0D1F17] text-xs font-medium tracking-[0.14em] cursor-pointer"
                    >
                      Sign Out
                    </button>
                  </>
                ) : (
                  <div className="grid grid-cols-2 gap-3">
                    <Link
                      to="/login"
                      className="text-center py-3 rounded-lg border border-[#1B4332]/25 text-xs font-medium tracking-[0.14em] text-[#0D1F17]"
                    >
                      Login
                    </Link>
                    <Link
                      to="/register"
                      className="text-center py-3 rounded-lg bg-[#1B4332] text-[#FBF8F2] text-xs font-semibold tracking-[0.14em]"
                    >
                      Register
                    </Link>
                  </div>
                )}
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
