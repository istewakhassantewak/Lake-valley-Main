import { motion } from 'framer-motion';
import { Sun, Moon } from 'lucide-react';
import { useDarkMode } from '../../hooks/useDarkMode';

/**
 * Dark mode toggle button
 */
export default function DarkModeToggle({ className = '' }) {
  const { isDark, toggle } = useDarkMode();

  return (
    <motion.button
      onClick={toggle}
      whileTap={{ scale: 0.9 }}
      className={`p-2.5 rounded-xl transition-colors ${
        isDark
          ? 'bg-white/10 text-gold hover:bg-white/20'
          : 'bg-deep-green/5 text-deep-green hover:bg-deep-green/10'
      } ${className}`}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      {isDark ? <Sun size={18} /> : <Moon size={18} />}
    </motion.button>
  );
}
