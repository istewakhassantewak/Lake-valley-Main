import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, User } from 'lucide-react';
import { NAV_LINKS } from '../../utils/constants';
import { useScrolledPast } from '../../hooks/useScrollPosition';
import { useAuth } from '../../context/AuthContext';
import Button from '../Shared/Button';
import DarkModeToggle from '../Shared/DarkModeToggle';
import CurrencySelector from '../Shared/CurrencySelector';
import { cn } from '../../utils/helpers';

/**
 * Sticky transparent navbar with blur on scroll
 */
export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const scrolled = useScrolledPast(50);
  const location = useLocation();
  const { user } = useAuth();
  const isHome = location.pathname === '/';

  const navTransparent = isHome && !scrolled;

  return (
    <>
      <motion.header
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className={cn(
          'fixed top-0 left-0 right-0 z-50 transition-all duration-500',
          scrolled || !isHome
            ? 'glass shadow-glass py-3'
            : 'bg-transparent py-5'
        )}
      >
        <nav className="max-w-7xl mx-auto px-4 md:px-6 flex items-center justify-between" aria-label="Main navigation">
          {/* Logo */}
          <Link to="/" className="flex items-center group" aria-label="Lake Valley home">
            <img
              src="/Lake Valley Logo.png"
              alt="Lake Valley Logo"
              className="h-10 w-auto object-contain"
            />
          </Link>

          {/* Desktop Links */}
          <ul className="hidden lg:flex items-center gap-8">
            {NAV_LINKS.map((link) => (
              <li key={link.path}>
                <Link
                  to={link.path}
                  className={cn(
                    'text-sm font-medium transition-colors relative py-1',
                    navTransparent ? 'text-white/90 hover:text-white' : 'text-slate-700 dark:text-white hover:text-emerald-brand',
                    location.pathname === link.path && (navTransparent ? 'text-gold' : 'text-emerald-brand')
                  )}
                >
                  {link.label}
                  {location.pathname === link.path && (
                    <motion.span
                      layoutId="nav-indicator"
                      className="absolute -bottom-1 left-0 right-0 h-0.5 bg-gold rounded-full"
                    />
                  )}
                </Link>
              </li>
            ))}
          </ul>

          {/* Desktop Actions */}
          <div className="hidden lg:flex items-center gap-3">
            <CurrencySelector isDark={navTransparent} />
            <DarkModeToggle />
            {user ? (
              <Link to="/profile">
                <Button variant={navTransparent ? 'gold' : 'outline'} size="sm">
                  <User size={16} />
                  {user.displayName?.split(' ')[0] || 'Profile'}
                </Button>
              </Link>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login">
                  <Button variant={navTransparent ? 'gold' : 'outline'} size="sm">
                    Sign In
                  </Button>
                </Link>
                <Link to="/register">
                  <Button variant={navTransparent ? 'gold' : 'primary'} size="sm">
                    Sign Up
                  </Button>
                </Link>
              </div>
            )}
            <Link to="/contact#booking">
              <Button variant={navTransparent ? 'gold' : 'primary'} size="sm">
                Book Visit
              </Button>
            </Link>
          </div>

          {/* Mobile Toggle */}
          <div className="flex lg:hidden items-center gap-2">
            <CurrencySelector isDark={navTransparent} />
            <DarkModeToggle />
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className={cn('p-2 rounded-xl', navTransparent ? 'text-white' : 'text-deep-green dark:text-white')}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </nav>
      </motion.header>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed inset-0 z-40 lg:hidden"
          >
            <div className="absolute inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25 }}
              className="absolute right-0 top-0 bottom-0 w-80 max-w-[85vw] glass p-6 pt-24"
            >
              <ul className="space-y-1">
                {NAV_LINKS.map((link, i) => (
                  <motion.li
                    key={link.path}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                  >
                    <Link
                      to={link.path}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        'block px-4 py-3 rounded-xl text-base font-medium transition-colors',
                        location.pathname === link.path
                          ? 'bg-emerald-brand/10 text-emerald-brand'
                          : 'text-slate-700 dark:text-slate-300 hover:bg-emerald-brand/5'
                      )}
                    >
                      {link.label}
                    </Link>
                  </motion.li>
                ))}
              </ul>
              <div className="mt-6 space-y-3">
                {user ? (
                  <Link to="/profile" onClick={() => setMobileOpen(false)}>
                    <Button variant="outline" size="md" className="w-full">
                      <User size={16} /> My Profile
                    </Button>
                  </Link>
                ) : (
                  <>
                    <Link to="/login" onClick={() => setMobileOpen(false)}>
                      <Button variant="outline" size="md" className="w-full">
                        Sign In
                      </Button>
                    </Link>
                    <Link to="/register" onClick={() => setMobileOpen(false)}>
                      <Button variant="primary" size="md" className="w-full">
                        Sign Up
                      </Button>
                    </Link>
                  </>
                )}
                <Link to="/contact#booking" onClick={() => setMobileOpen(false)}>
                  <Button variant="primary" size="md" className="w-full">
                    Book Visit
                  </Button>
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
