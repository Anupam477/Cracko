import React from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  FileText,
  PenLine,
  Users,
  ClipboardCheck,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import CrackoLogo from '../CrackoLogo';

/**
 * Teacher Console Sidebar Navigation — Cracko Design System
 * Supports desktop collapse and responsive mobile drawer.
 */
export default function TeacherSidebar({
  currentTab,
  onSelectTab,
  collapsed = false,
  onToggleCollapse,
  mobileOpen = false,
  onCloseMobile,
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
        className={`teacher-sidebar ck-sidebar ${collapsed ? 'is-collapsed' : ''} ${mobileOpen ? 'is-mobile-open' : ''}`}
      >
        <div>
          {/* Logo and Collapse Toggle */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: collapsed ? 'center' : 'space-between',
              gap: '8px',
              padding: '0.2rem 0.4rem 1.25rem',
            }}
          >
            <Link
              to="/"
              className="teacher-logo-wrap"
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

          {/* OVERVIEW Section */}
          <div className="teacher-nav-group">
            <div className="teacher-nav-label ck-sidebar-hide">OVERVIEW</div>
            <button
              type="button"
              className={`teacher-nav-link ck-sidebar-center ${currentTab === 'dashboard' ? 'active' : ''}`}
              onClick={() => handlePick('dashboard')}
              title="Dashboard"
            >
              <LayoutDashboard size={17} />
              <span className="ck-sidebar-hide">Dashboard</span>
            </button>
          </div>

          {/* ASSESSMENTS Section */}
          <div className="teacher-nav-group">
            <div className="teacher-nav-label ck-sidebar-hide">ASSESSMENTS</div>

            <button
              type="button"
              className={`teacher-nav-link ck-sidebar-center ${currentTab === 'tests' ? 'active' : ''}`}
              onClick={() => handlePick('tests')}
              title="Tests"
            >
              <FileText size={17} />
              <span className="ck-sidebar-hide">Tests</span>
            </button>

            <button
              type="button"
              className={`teacher-nav-link ck-sidebar-center ${currentTab === 'create-test' ? 'active' : ''}`}
              onClick={() => handlePick('create-test')}
              title="Create Test"
            >
              <PenLine size={17} />
              <span className="ck-sidebar-hide">Create Test</span>
            </button>

            <button
              type="button"
              className={`teacher-nav-link ck-sidebar-center ${currentTab === 'students' ? 'active' : ''}`}
              onClick={() => handlePick('students')}
              title="Students"
            >
              <Users size={17} />
              <span className="ck-sidebar-hide">Students</span>
            </button>

            <button
              type="button"
              className={`teacher-nav-link ck-sidebar-center ${currentTab === 'submissions' ? 'active' : ''}`}
              onClick={() => handlePick('submissions')}
              title="Submissions & Proctoring"
            >
              <ClipboardCheck size={17} />
              <span className="ck-sidebar-hide">Submissions &amp; Proctoring</span>
            </button>
          </div>
        </div>

        {/* Teacher Portal Footer Callout */}
        <div className="teacher-portal-card ck-sidebar-hide">
          <div className="teacher-portal-card-badge">T</div>
          <div>
            <div className="teacher-portal-card-title">Teacher portal</div>
            <div className="teacher-portal-card-desc">AI draft questions and grade answers.</div>
          </div>
        </div>
      </aside>
    </>
  );
}
