import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  LayoutGrid,
  Users,
  ShieldCheck,
  Settings,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import CrackoLogo from './CrackoLogo';

/**
 * Shared Admin Console Sidebar — Cracko Design System
 * Supports desktop collapse and mobile slide-in drawer.
 */
export default function AdminSidebar({
  activeRoute = 'overview',
  pendingCount = 0,
  collapsed = false,
  onToggleCollapse,
  mobileOpen = false,
  onCloseMobile,
}) {
  const navigate = useNavigate();

  const closeOnMobile = () => {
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
        className={`admin-sidebar ck-sidebar ${collapsed ? 'is-collapsed' : ''} ${mobileOpen ? 'is-mobile-open' : ''}`}
      >
        <div>
          <div
            className="admin-sidebar-header"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: collapsed ? 'center' : 'space-between',
              gap: '8px',
            }}
          >
            <Link
              to="/"
              className="admin-brand"
              style={{ justifyContent: collapsed ? 'center' : 'flex-start' }}
              title="Cracko Home"
            >
              <CrackoLogo size={30} variant="dark" showWordmark={!collapsed} />
              {!collapsed && <span className="admin-brand-badge">ADMIN</span>}
            </Link>

            {onToggleCollapse && !collapsed && (
              <button
                type="button"
                className="ck-sidebar-toggle ck-sidebar-collapse-desktop"
                onClick={onToggleCollapse}
                title="Collapse sidebar"
                aria-label="Collapse sidebar"
                style={{
                  background: 'rgba(255,255,255,0.08)',
                  borderColor: 'rgba(255,255,255,0.14)',
                  color: '#CBD5E1',
                }}
              >
                <PanelLeftClose size={14} />
              </button>
            )}
          </div>

          {onToggleCollapse && collapsed && (
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: '0.75rem' }}>
              <button
                type="button"
                className="ck-sidebar-toggle ck-sidebar-collapse-desktop"
                onClick={onToggleCollapse}
                title="Expand sidebar"
                aria-label="Expand sidebar"
                style={{
                  background: 'rgba(255,255,255,0.08)',
                  borderColor: 'rgba(255,255,255,0.14)',
                  color: '#CBD5E1',
                }}
              >
                <PanelLeftOpen size={14} />
              </button>
            </div>
          )}

          <div className="admin-sidebar-nav">
            <div className="admin-nav-section-title ck-sidebar-hide">Platform</div>

            <Link
              to="/admin/overview"
              onClick={closeOnMobile}
              className={`admin-nav-item ck-sidebar-center ${activeRoute === 'overview' ? 'active' : ''}`}
              title="Overview"
            >
              <LayoutGrid size={16} className="admin-nav-icon" />
              <span className="ck-sidebar-hide">Overview</span>
            </Link>

            <Link
              to="/admin/users"
              onClick={closeOnMobile}
              className={`admin-nav-item ck-sidebar-center ${activeRoute === 'users' ? 'active' : ''}`}
              title="Users & Approvals"
            >
              <Users size={16} className="admin-nav-icon" />
              <span className="ck-sidebar-hide">Users &amp; Approvals</span>
              {pendingCount > 0 && !collapsed && (
                <span className="admin-nav-badge">{pendingCount}</span>
              )}
            </Link>

            <div className="admin-nav-section-title ck-sidebar-hide" style={{ marginTop: '1.25rem' }}>
              Governance
            </div>

            <a
              href="#proctoring"
              onClick={(e) => {
                e.preventDefault();
                closeOnMobile();
                navigate('/admin/overview');
              }}
              className="admin-nav-item ck-sidebar-center"
              style={{ opacity: 0.72 }}
              title="Proctoring Audit"
            >
              <ShieldCheck size={16} className="admin-nav-icon" />
              <span className="ck-sidebar-hide">Proctoring Audit</span>
            </a>

            <a
              href="#settings"
              onClick={(e) => {
                e.preventDefault();
                closeOnMobile();
                navigate('/admin/users');
              }}
              className="admin-nav-item ck-sidebar-center"
              style={{ opacity: 0.72 }}
              title="Platform Security"
            >
              <Settings size={16} className="admin-nav-icon" />
              <span className="ck-sidebar-hide">Platform Security</span>
            </a>
          </div>
        </div>

        {/* Sidebar Footer Identity Card */}
        <div className="admin-sidebar-footer ck-sidebar-hide">
          <div className="admin-profile-card">
            <div className="admin-avatar">PA</div>
            <div className="admin-user-info">
              <div className="admin-user-name">Platform Admin</div>
              <div className="admin-user-role">Administrator</div>
            </div>
            <button
              type="button"
              title="Logout"
              onClick={() => navigate('/login/admin')}
              style={{
                background: 'transparent',
                border: 'none',
                color: '#8FA39C',
                cursor: 'pointer',
                padding: '4px',
              }}
            >
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
