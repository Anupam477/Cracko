import React from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  FileText,
  Sparkles,
  Trophy,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import CrackoLogo from '../CrackoLogo';

/**
 * Student Portal Sidebar Navigation — Cracko Design System
 * Supports desktop collapse and responsive mobile drawer.
 */
export default function StudentSidebar({
  currentTab,
  onSelectTab,
  collapsed = false,
  onToggleCollapse,
  mobileOpen = false,
  onCloseMobile,
  activeUser,
  theme = 'light',
}) {
  const handlePick = (tab) => {
    onSelectTab(tab);
    if (onCloseMobile) onCloseMobile();
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="ck-drawer-backdrop"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`student-sidebar ck-sidebar ${collapsed ? 'is-collapsed' : ''} ${mobileOpen ? 'is-mobile-open' : ''}`}
      >
        <div>
          {/* Brand Logo + Collapse Toggle */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: collapsed ? 'center' : 'space-between',
              gap: '8px',
              padding: '0.2rem 0.4rem 1.35rem',
            }}
          >
            <Link
              to="/"
              className="student-logo-wrap"
              style={{ padding: 0, justifyContent: collapsed ? 'center' : 'flex-start' }}
              title="Cracko Home"
            >
              <CrackoLogo
                size={30}
                variant={theme === 'dark' ? 'dark' : 'light'}
                showWordmark={!collapsed}
              />
            </Link>

            {onToggleCollapse && !collapsed && (
              <button
                type="button"
                className="ck-sidebar-toggle ck-sidebar-collapse-desktop"
                onClick={onToggleCollapse}
                title="Collapse sidebar"
                aria-label="Collapse sidebar"
              >
                <PanelLeftClose size={14} />
              </button>
            )}
          </div>

          {onToggleCollapse && collapsed && (
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.85rem' }}>
              <button
                type="button"
                className="ck-sidebar-toggle ck-sidebar-collapse-desktop"
                onClick={onToggleCollapse}
                title="Expand sidebar"
                aria-label="Expand sidebar"
              >
                <PanelLeftOpen size={14} />
              </button>
            </div>
          )}

          {/* OVERVIEW Group */}
          <div className="student-nav-group">
            <div className="student-nav-label ck-sidebar-hide">OVERVIEW</div>
            <button
              type="button"
              className={`student-nav-link ck-sidebar-center ${currentTab === 'dashboard' ? 'active' : ''}`}
              onClick={() => handlePick('dashboard')}
              title="Dashboard"
            >
              <LayoutDashboard size={17} />
              <span className="ck-sidebar-hide">Dashboard</span>
            </button>
          </div>

          {/* LEARNING Group */}
          <div className="student-nav-group">
            <div className="student-nav-label ck-sidebar-hide">LEARNING</div>

            <button
              type="button"
              className={`student-nav-link ck-sidebar-center ${currentTab === 'tests' ? 'active' : ''}`}
              onClick={() => handlePick('tests')}
              title="My Tests"
            >
              <FileText size={17} />
              <span className="ck-sidebar-hide">My Tests</span>
            </button>

            <button
              type="button"
              className={`student-nav-link ck-sidebar-center ${currentTab === 'practice' ? 'active' : ''}`}
              onClick={() => handlePick('practice')}
              title="Practice"
            >
              <Sparkles size={17} />
              <span className="ck-sidebar-hide">Practice</span>
            </button>

            <button
              type="button"
              className={`student-nav-link ck-sidebar-center ${currentTab === 'results' ? 'active' : ''}`}
              onClick={() => handlePick('results')}
              title="Results"
            >
              <Trophy size={17} />
              <span className="ck-sidebar-hide">Results</span>
            </button>
          </div>
        </div>

        {/* Compact user badge aligned with header initials (replaces sidebar promo box) */}
        {currentTab !== 'results' && (
          <div className="student-portal-footer-card ck-sidebar-hide">
            <div className="student-portal-badge" style={{ backgroundColor: '#2F6B52' }}>
              {activeUser?.initials || 'ST'}
            </div>
            <div style={{ minWidth: 0 }}>
              <div className="student-portal-info-title" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {activeUser?.name || 'Student'}
              </div>
              <div className="student-portal-info-desc">
                {activeUser?.identifier || 'Student account'}
              </div>
            </div>
          </div>
        )}
      </aside>
    </>
  );
}
