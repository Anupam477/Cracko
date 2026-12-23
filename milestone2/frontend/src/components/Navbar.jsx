import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, Moon, Sun, X } from 'lucide-react';
import CrackoLogo from './CrackoLogo';

/**
 * Cracko Smooth Morphing Navigation Bar
 * Transparent full-width bar over the hero sky at top; glides smoothly
 * into a centered frosted-glass pill on scroll without per-frame layout thrashing.
 */
export default function Navbar({ theme = 'light', onToggleTheme }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const isDark = theme === 'dark';

  useEffect(() => {
    let ticking = false;
    const update = () => {
      const next = window.scrollY > 48;
      setScrolled((prev) => (prev === next ? prev : next));
      ticking = false;
    };
    update();
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className={`ck-nav-shell ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="ck-nav-bar">
        <Link to="/" aria-label="Cracko home" className="ck-nav-brand">
          <CrackoLogo size={30} variant={isDark ? 'dark' : 'light'} />
        </Link>

        <nav aria-label="Primary navigation" className="ck-nav-links">
          <a href="#integrity" className="ck-nav-link">Integrity</a>
          <a href="#features" className="ck-nav-link">Grading &amp; OCR</a>
          <a href="#portals" className="ck-nav-link">Portals</a>
          <a href="#faq" className="ck-nav-link">FAQ</a>
        </nav>

        <div className="ck-nav-actions">
          {onToggleTheme && (
            <button
              type="button"
              className="ck-theme-btn"
              onClick={onToggleTheme}
              aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {isDark ? <Sun size={15} /> : <Moon size={15} />}
            </button>
          )}
          <Link to="/login/teacher" className="ck-nav-link ck-nav-login-text">
            Teacher login
          </Link>
          <Link to="/login/student" className="ck-btn ck-btn-emerald ck-nav-cta">
            Student login
          </Link>
        </div>

        <div className="ck-mobile-actions">
          {onToggleTheme && (
            <button
              type="button"
              className="ck-theme-btn"
              onClick={onToggleTheme}
              aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              style={{ width: '32px', height: '32px' }}
            >
              {isDark ? <Sun size={15} /> : <Moon size={15} />}
            </button>
          )}
          <button
            type="button"
            className="ck-mobile-toggle"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            style={{
              position: 'fixed',
              top: '76px',
              left: '1rem',
              right: '1rem',
              backgroundColor: isDark ? 'rgba(15,24,21,0.97)' : 'rgba(255,255,255,0.97)',
              backdropFilter: 'blur(16px)',
              border: `1px solid ${isDark ? 'rgba(255,255,255,0.12)' : '#E3E8E6'}`,
              borderRadius: '18px',
              padding: '1rem',
              boxShadow: '0 20px 44px -18px rgba(13,17,16,0.28)',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.5rem',
              pointerEvents: 'auto',
            }}
          >
            <a href="#integrity" onClick={() => setMobileOpen(false)} className="ck-nav-link" style={{ padding: '0.5rem' }}>Integrity</a>
            <a href="#features" onClick={() => setMobileOpen(false)} className="ck-nav-link" style={{ padding: '0.5rem' }}>Grading &amp; OCR</a>
            <a href="#portals" onClick={() => setMobileOpen(false)} className="ck-nav-link" style={{ padding: '0.5rem' }}>Portals</a>
            <a href="#faq" onClick={() => setMobileOpen(false)} className="ck-nav-link" style={{ padding: '0.5rem' }}>FAQ</a>
            <div style={{ borderTop: `1px solid ${isDark ? 'rgba(255,255,255,0.1)' : '#E3E8E6'}`, paddingTop: '0.6rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <Link to="/login/student" onClick={() => setMobileOpen(false)} className="ck-btn ck-btn-emerald" style={{ width: '100%' }}>
                Student login
              </Link>
              <Link to="/login/teacher" onClick={() => setMobileOpen(false)} className="ck-btn ck-btn-white" style={{ width: '100%' }}>
                Teacher login
              </Link>
              <Link to="/login/admin" onClick={() => setMobileOpen(false)} className="ck-btn ck-btn-white" style={{ width: '100%' }}>
                Admin console
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
