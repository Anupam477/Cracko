import React from 'react';

/**
 * Cracko Brand Mark & Wordmark
 * Calm academic emerald-jade squircle mark with open-C arc and precision chevron.
 */
export default function CrackoLogo({
  variant,
  theme = 'dark',
  size = 30,
  showWordmark = true,
  className = '',
}) {
  const isLightText =
    variant === 'dark' ? true : variant === 'light' ? false : theme === 'light';
  const wordColor = isLightText ? '#FFFFFF' : '#0D1110';

  return (
    <span
      className={className}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '9px',
        lineHeight: 1,
        userSelect: 'none',
      }}
    >
      <span
        aria-hidden="true"
        style={{
          width: `${size}px`,
          height: `${size}px`,
          borderRadius: `${Math.round(size * 0.28)}px`,
          background: 'linear-gradient(180deg, #16A37D 0%, #0A7157 100%)',
          boxShadow: '0 2px 8px rgba(10, 113, 87, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.28)',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <svg
          width={Math.round(size * 0.66)}
          height={Math.round(size * 0.66)}
          viewBox="0 0 64 64"
          fill="none"
        >
          <path
            d="M40.5 19C37.3 16.3 33.1 15 28.5 15.6C20.4 16.6 14.5 23.5 14.5 32C14.5 40.5 20.4 47.4 28.5 48.4C33.1 49 37.3 47.7 40.5 45"
            stroke="#FFFFFF"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <path
            d="M35 23.5L46 32L35 40.5"
            stroke="#D6F5EA"
            strokeWidth="7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      {showWordmark && (
        <span
          style={{
            fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
            fontSize: size >= 32 ? '1.18rem' : '1.06rem',
            fontWeight: 600,
            letterSpacing: '-0.03em',
            color: wordColor,
            lineHeight: 1,
          }}
        >
          Cracko
        </span>
      )}
    </span>
  );
}
