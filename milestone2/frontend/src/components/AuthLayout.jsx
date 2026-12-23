import React from 'react';
import { Link } from 'react-router-dom';
import Badge from './Badge';

/**
 * Split Layout for Authentication Pages
 * Left: Midnight navy panel with branding, tagline, AI badge, platinum line, trust points.
 * Right: Vertically centered ivory card for form interactions.
 * 
 * @param {object} props
 * @param {'student'|'teacher'|'admin'} props.role
 * @param {string} props.title
 * @param {string} props.subtitle
 * @param {React.ReactNode} props.children
 * @param {React.ReactNode} [props.footerLink]
 */
export default function AuthLayout({
  role = 'student',
  title,
  subtitle,
  children,
  footerLink,
}) {
  const roleDisplayNames = {
    student: 'Student portal',
    teacher: 'Teacher portal',
    admin: 'Administrator console',
  };

  const trustPoints = [
    {
      title: 'Server-side integrity logging',
      desc: 'Suspicion telemetry and proctoring metrics are recorded directly to server logs, preventing client tampering.',
    },
    {
      title: 'Real-time MediaPipe vision',
      desc: 'Automated gaze monitoring, face presence, and multi-person detection run unobtrusively during tests.',
    },
    {
      title: 'Gemini-powered evaluation',
      desc: 'Accurate handwriting OCR analysis and automated objective scoring with granular performance analytics.',
    },
  ];

  return (
    <div
      className="auth-split-layout"
      style={{
        display: 'flex',
        minHeight: '100vh',
        width: '100%',
        backgroundColor: '#F5F8F6',
        backgroundImage: 'radial-gradient(60% 45% at 88% 10%, rgba(227, 242, 236, 0.72) 0%, transparent 70%)',
      }}
    >
      {/* Left Panel: Midnight Navy (approx 45% width) */}
      <aside
        className="auth-left-panel"
        style={{
          width: '44%',
          backgroundColor: '#E2EEEA',
          backgroundImage: 'linear-gradient(180deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.04) 60%, rgba(255,255,255,0.55) 100%), url(/cracko-hero-bg.jpg)',
          backgroundSize: 'cover',
          backgroundPosition: 'center bottom',
          color: '#0D1110',
          padding: '3.25rem 3.25rem 2.75rem',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          position: 'relative',
          borderRight: '1px solid rgba(13, 17, 16, 0.08)',
        }}
      >
        <div>
          {/* Brand header */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '3rem' }}>
            <Link
              to="/"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                textDecoration: 'none',
                color: '#0D1110',
              }}
              aria-label="Back to Cracko home"
            >
              <div
                style={{
                  width: '34px',
                  height: '34px',
                  borderRadius: '10px',
                  background: 'linear-gradient(180deg, #16A37D 0%, #0A7157 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 4px 12px rgba(10, 113, 87, 0.25)',
                }}
              >
                <svg width="21" height="21" viewBox="0 0 64 64" fill="none">
                  <path d="M40.5 19C37.3 16.3 33.1 15 28.5 15.6C20.4 16.6 14.5 23.5 14.5 32C14.5 40.5 20.4 47.4 28.5 48.4C33.1 49 37.3 47.7 40.5 45" stroke="#FFFFFF" strokeWidth="7" strokeLinecap="round"/>
                  <path d="M35 23.5L46 32L35 40.5" stroke="#D6F5EA" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <span
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontSize: '1.22rem',
                  fontWeight: 600,
                  letterSpacing: '-0.03em',
                }}
              >
                Cracko
              </span>
            </Link>

            <span
              style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: '0.68rem',
                fontWeight: 600,
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                color: '#0A7157',
                backgroundColor: 'rgba(255,255,255,0.72)',
                border: '1px solid rgba(10, 113, 87, 0.2)',
                padding: '4px 10px',
                borderRadius: '9999px',
              }}
            >
              AI-powered
            </span>
          </div>

          {/* Platform Tagline & Context */}
          <div style={{ marginBottom: '2.5rem' }}>
            <h1
              style={{
                fontFamily: "'Embolism Spark', 'EB Garamond', Georgia, serif",
                fontSize: 'clamp(2.35rem, 3.4vw, 3rem)',
                color: '#0D1110',
                lineHeight: 1.08,
                marginBottom: '1rem',
                fontWeight: 400,
                letterSpacing: '0.005em',
              }}
            >
              Every exam,
              <br />
              fairly marked.
            </h1>
            <p
              style={{
                fontSize: '0.94rem',
                color: '#4B5552',
                lineHeight: 1.62,
                maxWidth: '42ch',
              }}
            >
              Local MediaPipe proctoring, handwriting OCR evaluation, and AI-assisted assessments in one calm workspace.
            </p>
          </div>

          {/* Thin Divider */}
          <div
            style={{
              height: '1px',
              backgroundColor: 'rgba(13, 17, 16, 0.12)',
              width: '100%',
              marginBottom: '2rem',
            }}
          />

          {/* Trust Points */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {trustPoints.map((point, index) => (
              <div key={index} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                <div
                  style={{
                    width: '20px',
                    height: '20px',
                    borderRadius: '50%',
                    backgroundColor: '#0D7A5F',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    marginTop: '2px',
                  }}
                >
                  <svg width="11" height="11" viewBox="0 0 20 20" fill="#FFFFFF">
                    <path
                      fillRule="evenodd"
                      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
                <div>
                  <h4
                    style={{
                      fontSize: '0.875rem',
                      fontFamily: 'var(--font-body)',
                      fontWeight: 600,
                      color: '#0D1110',
                      marginBottom: '0.18rem',
                    }}
                  >
                    {point.title}
                  </h4>
                  <p
                    style={{
                      fontSize: '0.8125rem',
                      color: '#5A6260',
                      lineHeight: 1.45,
                      margin: 0,
                    }}
                  >
                    {point.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom subtle note */}
        <div style={{ paddingTop: '2rem' }}>
          <p style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.7rem', color: '#5A6260', margin: 0 }}>
            Cracko Platform
          </p>
        </div>
      </aside>

      {/* Right Panel: White Form Container (approx 56% width) */}
      <main
        className="auth-right-panel"
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '2.5rem 1.5rem',
          position: 'relative',
        }}
      >
        {/* Top return link for convenient navigation */}
        <div
          style={{
            position: 'absolute',
            top: '1.5rem',
            right: '2rem',
          }}
        >
          <Link
            to="/"
            style={{
              fontSize: '0.8125rem',
              color: '#5F6B7D',
              textDecoration: 'none',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="19" y1="12" x2="5" y2="12"></line>
              <polyline points="12 19 5 12 12 5"></polyline>
            </svg>
            Back to landing page
          </Link>
        </div>

        {/* Card */}
        <div
          className="auth-form-card"
          style={{
            width: '100%',
            maxWidth: '460px',
            backgroundColor: 'rgba(255, 255, 255, 0.94)',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            borderRadius: '20px',
            border: '1px solid rgba(13, 17, 16, 0.09)',
            padding: '2.35rem 2.25rem',
            boxShadow: '0 24px 52px -24px rgba(13, 17, 16, 0.16), 0 4px 12px -2px rgba(13, 17, 16, 0.04)',
          }}
        >
          {/* Header of Form Card */}
          <div style={{ marginBottom: '1.65rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.85rem' }}>
              <Badge variant={role}>{roleDisplayNames[role] || 'Portal'}</Badge>
            </div>

            <h2
              style={{
                fontFamily: "'Embolism Spark', 'EB Garamond', Georgia, serif",
                fontSize: '2.05rem',
                fontWeight: 400,
                lineHeight: 1.08,
                color: '#0D1110',
                marginBottom: '0.45rem',
              }}
            >
              {title}
            </h2>

            {subtitle && (
              <p
                style={{
                  fontSize: '0.88rem',
                  color: '#5A6260',
                  lineHeight: 1.55,
                  margin: 0,
                }}
              >
                {subtitle}
              </p>
            )}
          </div>

          {/* Form Content */}
          {children}

          {/* Footer switch link */}
          {footerLink && (
            <div
              style={{
                marginTop: '1.65rem',
                paddingTop: '1.2rem',
                borderTop: '1px solid #E2E8E5',
                textAlign: 'center',
                fontSize: '0.875rem',
                color: '#5A6260',
              }}
            >
              {footerLink}
            </div>
          )}
        </div>
      </main>

      <style>{`
        @media (max-width: 960px) {
          .auth-split-layout {
            flex-direction: column;
          }
          .auth-left-panel {
            width: 100% !important;
            padding: 2rem 1.5rem !important;
          }
          .auth-right-panel {
            padding: 2rem 1rem !important;
          }
          .auth-form-card {
            padding: 1.75rem 1.5rem !important;
          }
        }
      `}</style>
    </div>
  );
}
