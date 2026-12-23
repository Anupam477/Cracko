import React from 'react';

/**
 * Badge Component
 * Displays role or AI status with exact design token colors.
 * Always includes readable text.
 * 
 * @param {object} props
 * @param {'student'|'teacher'|'admin'|'ai'|'default'} [props.variant='default']
 * @param {React.ReactNode} props.children
 * @param {string} [props.className]
 */
export default function Badge({ variant = 'default', children, className = '' }) {
  const stylesByVariant = {
    student: {
      backgroundColor: '#E3F2EC',
      color: '#0A614B',
      borderColor: '#B5DBD0',
    },
    teacher: {
      backgroundColor: '#E3F2EC',
      color: '#0B6E56',
      borderColor: '#B5DBD0',
    },
    admin: {
      backgroundColor: '#EAEFED',
      color: '#141A18',
      borderColor: '#C9D3CF',
    },
    ai: {
      backgroundColor: '#141A18',
      color: '#6EE7B7',
      borderColor: '#25332E',
    },
    success: {
      backgroundColor: '#E3F2EC',
      color: '#0D7A5F',
      borderColor: '#B5DBD0',
    },
    danger: {
      backgroundColor: '#FDF2F2',
      color: '#B8433F',
      borderColor: '#F3C6C4',
    },
    default: {
      backgroundColor: '#F0F5F3',
      color: '#0D1110',
      borderColor: '#DCE4E0',
    },
  };

  const currentStyle = stylesByVariant[variant] || stylesByVariant.default;

  return (
    <span
      className={`role-badge ${className}`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        padding: '3px 10px',
        fontSize: '12.5px',
        fontWeight: 500,
        lineHeight: 1.4,
        borderRadius: '9999px',
        border: `1px solid ${currentStyle.borderColor}`,
        backgroundColor: currentStyle.backgroundColor,
        color: currentStyle.color,
        letterSpacing: '0.01em',
        userSelect: 'none',
      }}
    >
      {children}
    </span>
  );
}
