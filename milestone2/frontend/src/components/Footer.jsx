import React from 'react';
import { Link } from 'react-router-dom';
import CrackoLogo from './CrackoLogo';

/**
 * Calm airy Cracko Footer — Light & Dark mode aware
 */
export default function Footer({ theme = 'light' }) {
  const isDark = theme === 'dark';

  return (
    <footer
      className="ck-footer"
      style={{
        backgroundColor: 'rgba(250, 253, 252, 0.78)',
        backdropFilter: 'blur(14px)',
        WebkitBackdropFilter: 'blur(14px)',
        borderTop: '1px solid rgba(13, 17, 16, 0.08)',
        padding: '4rem 0 2.25rem',
        marginTop: 'auto',
      }}
    >
      <div className="ck-wrap">
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
            gap: '2.25rem',
            paddingBottom: '2.75rem',
            borderBottom: '1px solid var(--ck-border-soft, #E6ECE9)',
          }}
        >
          <div style={{ maxWidth: '280px' }}>
            <Link to="/" style={{ textDecoration: 'none', display: 'inline-block', marginBottom: '0.85rem' }}>
              <CrackoLogo size={28} variant={isDark ? 'dark' : 'light'} />
            </Link>
            <p style={{ fontSize: '0.86rem', color: 'var(--ck-muted, #5E6865)', lineHeight: 1.55, margin: 0 }}>
              Every exam, fairly marked.
              <br />
              AI preparation, proctoring, and OCR in one calm workspace.
            </p>
          </div>

          <div>
            <p style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--ck-ink, #0D1110)', marginBottom: '0.8rem' }}>Product</p>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.55rem', fontSize: '0.85rem' }}>
              <li><a href="#integrity" style={{ color: 'var(--ck-muted, #5E6865)' }}>Exam integrity</a></li>
              <li><a href="#features" style={{ color: 'var(--ck-muted, #5E6865)' }}>Grading &amp; OCR</a></li>
              <li><a href="#portals" style={{ color: 'var(--ck-muted, #5E6865)' }}>Portals</a></li>
              <li><a href="#faq" style={{ color: 'var(--ck-muted, #5E6865)' }}>FAQ</a></li>
            </ul>
          </div>

          <div>
            <p style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--ck-ink, #0D1110)', marginBottom: '0.8rem' }}>Portals</p>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.55rem', fontSize: '0.85rem' }}>
              <li><Link to="/login/student" style={{ color: 'var(--ck-muted, #5E6865)' }}>Student portal</Link></li>
              <li><Link to="/login/teacher" style={{ color: 'var(--ck-muted, #5E6865)' }}>Teacher console</Link></li>
              <li><Link to="/login/admin" style={{ color: 'var(--ck-muted, #5E6865)' }}>Admin console</Link></li>
            </ul>
          </div>

          <div>
            <p style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--ck-ink, #0D1110)', marginBottom: '0.8rem' }}>Accounts</p>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.55rem', fontSize: '0.85rem' }}>
              <li><Link to="/signup/student" style={{ color: 'var(--ck-muted, #5E6865)' }}>Student signup</Link></li>
              <li><Link to="/signup/teacher" style={{ color: 'var(--ck-muted, #5E6865)' }}>Educator signup</Link></li>
            </ul>
          </div>
        </div>

        <div
          style={{
            paddingTop: '1.5rem',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '0.75rem',
            fontSize: '0.8rem',
            color: 'var(--ck-subtle, #6E7875)',
          }}
        >
          <span>© 2026 Cracko. All rights reserved.</span>
          <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.72rem' }}>
            CRACKO PLATFORM
          </span>
        </div>
      </div>
    </footer>
  );
}
