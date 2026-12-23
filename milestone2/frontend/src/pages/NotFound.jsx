import React from 'react';
import { Link } from 'react-router-dom';
import Button from '../components/Button';
import CrackoLogo from '../components/CrackoLogo';

/**
 * 404 Not Found Page — Cracko Editorial Design
 */
export default function NotFound() {
  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#F5F8F6',
        backgroundImage:
          'radial-gradient(65% 45% at 85% 5%, rgba(227, 242, 236, 0.8) 0%, transparent 70%), radial-gradient(50% 40% at 15% 95%, rgba(252, 232, 214, 0.4) 0%, transparent 70%)',
        padding: '2rem 1.5rem',
      }}
    >
      <div
        style={{
          maxWidth: '460px',
          width: '100%',
          backgroundColor: 'rgba(255, 255, 255, 0.92)',
          backdropFilter: 'blur(16px)',
          borderRadius: '22px',
          border: '1px solid rgba(13, 17, 16, 0.08)',
          padding: '2.75rem 2rem',
          textAlign: 'center',
          boxShadow: '0 24px 52px -24px rgba(13, 17, 16, 0.16)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1.5rem' }}>
          <CrackoLogo size={32} />
        </div>

        <span
          style={{
            display: 'inline-block',
            fontSize: '3.75rem',
            fontFamily: "'Embolism Spark', 'EB Garamond', Georgia, serif",
            fontWeight: 400,
            color: '#0D7A5F',
            lineHeight: 1,
            marginBottom: '0.75rem',
          }}
        >
          404
        </span>

        <h1
          style={{
            fontFamily: "'Embolism Spark', 'EB Garamond', Georgia, serif",
            fontSize: '1.85rem',
            fontWeight: 400,
            color: '#0D1110',
            marginBottom: '0.65rem',
          }}
        >
          Page not found
        </h1>

        <p
          style={{
            fontSize: '0.92rem',
            color: '#5A6260',
            lineHeight: 1.55,
            marginBottom: '1.85rem',
          }}
        >
          The page or portal route you requested does not exist or has been relocated within Cracko.
        </p>

        <Link to="/" style={{ textDecoration: 'none' }}>
          <Button variant="primary" fullWidth>
            Return to landing page
          </Button>
        </Link>
      </div>
    </div>
  );
}
