import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  ChevronDown,
  LogOut,
  Menu,
  Moon,
  Settings,
  Sun,
  User,
  X,
  Check,
} from 'lucide-react';
import { getStoredUsers, saveStoredUsers } from '../utils/mockApi';
import { runWaterThemeTransition } from '../utils/waterTransition';

/**
 * Shared Cracko Inner Portal Header Bar + Profile & Settings Modal
 * Unifies breadcrumbs, mobile drawer trigger, live notifications popover,
 * theme toggle, and user profile menu across Student, Teacher, and Admin portals.
 */
export function PortalHeaderBar({
  portalName = 'Cracko Portal',
  sectionTitle = 'Overview',
  theme = 'light',
  onToggleTheme,
  onOpenMobileMenu,
  activeUser,
  notifications = [],
  onSignOut,
  extraLeft = null,
  hideBreadcrumbs = false,
}) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settingsTab, setSettingsTab] = useState('profile');
  const [readNotifs, setReadNotifs] = useState(false);

  const barRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (barRef.current && !barRef.current.contains(e.target)) {
        setNotifOpen(false);
        setProfileOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') {
        setNotifOpen(false);
        setProfileOpen(false);
        setSettingsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const unreadCount = readNotifs ? 0 : notifications.length;

  return (
    <>
      <header className="ck-inner-topbar" ref={barRef}>
        {/* Left: Mobile Drawer Trigger + Breadcrumbs */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', minWidth: 0 }}>
          {onOpenMobileMenu && (
            <button
              type="button"
              className="ck-mobile-menu-btn"
              onClick={onOpenMobileMenu}
              aria-label="Open navigation sidebar"
            >
              <Menu size={17} />
            </button>
          )}

          {!hideBreadcrumbs && (
            <nav className="ck-breadcrumbs" aria-label="Breadcrumb">
              <Link to="/" style={{ color: 'inherit', textDecoration: 'none', fontWeight: 500 }}>
                Cracko
              </Link>
              <span className="ck-breadcrumbs-sep">/</span>
              <span style={{ whiteSpace: 'nowrap' }}>{portalName}</span>
              <span className="ck-breadcrumbs-sep">/</span>
              <span className="ck-breadcrumbs-active">{sectionTitle}</span>
            </nav>
          )}

          {extraLeft}
        </div>

        {/* Right: Notifications + Theme + Profile Dropdown */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
          {/* Notifications Bell */}
          <div style={{ position: 'relative' }}>
            <button
              type="button"
              className="ck-header-icon-btn"
              onClick={() => {
                setNotifOpen((prev) => !prev);
                setProfileOpen(false);
                setReadNotifs(true);
              }}
              aria-label="Notifications"
              title="Notifications"
            >
              <Bell size={16} />
              {unreadCount > 0 && <span className="ck-notif-dot" />}
            </button>

            {notifOpen && (
              <div className="ck-header-popover" style={{ minWidth: '290px', maxWidth: '90vw' }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.45rem 0.65rem 0.6rem',
                    borderBottom: '1px solid rgba(13, 17, 16, 0.08)',
                    marginBottom: '0.35rem',
                  }}
                >
                  <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>Notifications</span>
                  <span
                    style={{
                      fontFamily: "'JetBrains Mono', monospace",
                      fontSize: '0.66rem',
                      color: '#0D7A5F',
                      backgroundColor: 'rgba(13, 122, 95, 0.1)',
                      padding: '2px 7px',
                      borderRadius: '9999px',
                    }}
                  >
                    {notifications.length} active
                  </span>
                </div>

                {notifications.length === 0 ? (
                  <div style={{ padding: '1rem 0.75rem', textAlign: 'center', fontSize: '0.8rem', color: '#64706D' }}>
                    All caught up — no new alerts.
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', maxHeight: '260px', overflowY: 'auto' }}>
                    {notifications.map((n) => (
                      <div
                        key={n.id}
                        style={{
                          padding: '0.55rem 0.65rem',
                          borderRadius: '10px',
                          backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.04)' : '#F6FAF8',
                          border: '1px solid rgba(13, 122, 95, 0.12)',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '6px', marginBottom: '2px' }}>
                          <span style={{ fontSize: '0.78rem', fontWeight: 600 }}>{n.title}</span>
                          {n.time && (
                            <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.64rem', color: '#64706D' }}>
                              {n.time}
                            </span>
                          )}
                        </div>
                        <div style={{ fontSize: '0.74rem', color: '#5A6260', lineHeight: 1.4 }}>{n.detail}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Theme Toggle */}
          <button
            type="button"
            className="ck-header-icon-btn"
            onClick={(e) => runWaterThemeTransition(e, onToggleTheme)}
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label="Toggle Theme"
          >
            {theme === 'dark' ? <Moon size={16} /> : <Sun size={16} />}
          </button>

          {/* User Profile Pill & Dropdown */}
          <div style={{ position: 'relative' }}>
            <button
              type="button"
              onClick={() => {
                setProfileOpen((prev) => !prev);
                setNotifOpen(false);
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '9px',
                padding: '3px 10px 3px 4px',
                borderRadius: '9999px',
                border: theme === 'dark' ? '1px solid rgba(255, 255, 255, 0.14)' : '1px solid rgba(13, 17, 16, 0.08)',
                backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.9)',
                color: 'inherit',
                cursor: 'pointer',
                transition: 'border-color 150ms ease, background-color 150ms ease',
              }}
            >
              <span
                style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #0D7A5F 0%, #10B981 100%)',
                  color: '#FFFFFF',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                {activeUser?.initials || 'CK'}
              </span>
              <span style={{ display: 'flex', flexDirection: 'column', textAlign: 'left', lineHeight: 1.15 }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>
                  {activeUser?.name || 'Cracko User'}
                </span>
                <span style={{ fontSize: '0.68rem', color: theme === 'dark' ? '#9CB0A8' : '#64706D' }}>
                  {activeUser?.roleTitle || 'Member'}
                </span>
              </span>
              <ChevronDown size={13} style={{ color: theme === 'dark' ? '#9CB0A8' : '#64706D' }} />
            </button>

            {profileOpen && (
              <div className="ck-header-popover">
                <div
                  style={{
                    padding: '0.55rem 0.72rem 0.65rem',
                    borderBottom: '1px solid rgba(13, 17, 16, 0.08)',
                    marginBottom: '0.35rem',
                  }}
                >
                  <div style={{ fontSize: '0.82rem', fontWeight: 600 }}>{activeUser?.name || 'Cracko User'}</div>
                  <div style={{ fontSize: '0.72rem', color: '#64706D', wordBreak: 'break-all' }}>
                    {activeUser?.email || 'account@cracko.edu'}
                  </div>
                </div>

                <button
                  type="button"
                  className="ck-popover-item"
                  onClick={() => {
                    setSettingsTab('profile');
                    setSettingsOpen(true);
                    setProfileOpen(false);
                  }}
                >
                  <User size={14} />
                  <span>Profile</span>
                </button>

                <button
                  type="button"
                  className="ck-popover-item"
                  onClick={() => {
                    setSettingsTab('settings');
                    setSettingsOpen(true);
                    setProfileOpen(false);
                  }}
                >
                  <Settings size={14} />
                  <span>Settings</span>
                </button>

                <div style={{ height: '1px', backgroundColor: 'rgba(13, 17, 16, 0.07)', margin: '0.35rem 0' }} />

                <button
                  type="button"
                  className="ck-popover-item"
                  onClick={onSignOut}
                  style={{ color: '#B8433F' }}
                >
                  <LogOut size={14} />
                  <span>Sign out</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {settingsOpen && (
        <AccountSettingsModal
          initialTab={settingsTab}
          theme={theme}
          onToggleTheme={onToggleTheme}
          activeUser={activeUser}
          onClose={() => setSettingsOpen(false)}
        />
      )}
    </>
  );
}

export function AccountSettingsModal({
  initialTab = 'profile',
  theme = 'light',
  onToggleTheme,
  activeUser,
  onClose,
}) {
  const [tab, setTab] = useState(initialTab);
  const [name, setName] = useState(activeUser?.name || '');
  const [department, setDepartment] = useState(activeUser?.department || 'Computer Science');
  const [college, setCollege] = useState(activeUser?.college || 'Cracko Partner Institution');
  const [savedNotice, setSavedNotice] = useState(false);

  const [audioAlerts, setAudioAlerts] = useState(() => {
    try {
      return localStorage.getItem('examai_pref_audio') !== 'false';
    } catch {
      return true;
    }
  });

  const handleSaveProfile = (e) => {
    e.preventDefault();
    const role = activeUser?.role || 'student';
    const trimmedName = name.trim() || activeUser?.name || 'User';

    const updateSessionKey = (key) => {
      try {
        const raw = sessionStorage.getItem(key) || localStorage.getItem(key);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        const next = {
          ...parsed,
          name: trimmedName,
          fullName: trimmedName,
          department: department.trim() || parsed.department,
          college: college.trim() || parsed.college,
        };
        const serialized = JSON.stringify(next);
        sessionStorage.setItem(key, serialized);
        localStorage.setItem(key, serialized);
      } catch {
        // ignore storage parse failure
      }
    };

    updateSessionKey('examai_auth_user');
    updateSessionKey(`examai_auth_${role}`);

    if (activeUser?.email) {
      try {
        const users = getStoredUsers();
        const updatedUsers = users.map((u) =>
          u.email?.toLowerCase() === activeUser.email.toLowerCase()
            ? {
                ...u,
                name: trimmedName,
                department: department.trim() || u.department,
                college: college.trim() || u.college,
              }
            : u
        );
        saveStoredUsers(updatedUsers);
      } catch {
        // ignore
      }
    }

    window.dispatchEvent(new Event('examai_auth_updated'));
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2200);
  };

  const toggleAudioAlerts = () => {
    const next = !audioAlerts;
    setAudioAlerts(next);
    try {
      localStorage.setItem('examai_pref_audio', String(next));
    } catch {
      // ignore
    }
  };

  const isDark = theme === 'dark';

  return (
    <div className="ck-account-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="Account profile and settings">
      <div className="ck-account-modal" onClick={(e) => e.stopPropagation()}>
        <div
          style={{
            padding: '1.25rem 1.5rem',
            borderBottom: `1px solid ${isDark ? 'rgba(255,255,255,0.09)' : '#E2E8E5'}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <div className="ck-app-eyebrow" style={{ marginBottom: '2px' }}>ACCOUNT</div>
            <h2 className="ck-app-title" style={{ fontSize: '1.55rem', margin: 0, color: 'inherit' }}>
              Profile &amp; Settings
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="ck-header-icon-btn"
          >
            <X size={16} />
          </button>
        </div>

        {/* Sub-tabs */}
        <div
          style={{
            display: 'flex',
            gap: '0.5rem',
            padding: '0.75rem 1.5rem 0',
            borderBottom: `1px solid ${isDark ? 'rgba(255,255,255,0.08)' : '#EEF2F0'}`,
          }}
        >
          {[
            { id: 'profile', label: 'Profile details' },
            { id: 'settings', label: 'Preferences' },
          ].map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                style={{
                  border: 'none',
                  background: 'transparent',
                  padding: '0.55rem 0.25rem',
                  marginRight: '1rem',
                  fontSize: '0.84rem',
                  fontWeight: active ? 600 : 500,
                  color: active ? '#0D7A5F' : '#64706D',
                  borderBottom: active ? '2px solid #0D7A5F' : '2px solid transparent',
                  cursor: 'pointer',
                }}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        <div style={{ padding: '1.35rem 1.5rem 1.5rem' }}>
          {tab === 'profile' ? (
            <form onSubmit={handleSaveProfile} style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem' }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.9rem',
                  padding: '0.85rem 1rem',
                  borderRadius: '14px',
                  backgroundColor: isDark ? 'rgba(255,255,255,0.04)' : '#F5F8F6',
                  border: `1px solid ${isDark ? 'rgba(255,255,255,0.08)' : '#E2E8E5'}`,
                }}
              >
                <div
                  style={{
                    width: '44px',
                    height: '44px',
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #0D7A5F 0%, #10B981 100%)',
                    color: '#FFFFFF',
                    fontWeight: 700,
                    fontSize: '0.95rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  {activeUser?.initials || 'CK'}
                </div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.94rem' }}>{activeUser?.name}</div>
                  <div style={{ fontSize: '0.78rem', color: '#64706D' }}>
                    {activeUser?.email} &middot; <span style={{ color: '#0D7A5F', fontWeight: 600 }}>{activeUser?.roleTitle || 'Member'}</span>
                  </div>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                  Full Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  style={{
                    width: '100%',
                    height: '40px',
                    padding: '0 0.85rem',
                    borderRadius: '10px',
                    border: `1px solid ${isDark ? 'rgba(255,255,255,0.14)' : '#DCE4E0'}`,
                    backgroundColor: isDark ? '#0D1311' : '#FFFFFF',
                    color: 'inherit',
                    fontSize: '0.88rem',
                  }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.85rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                    Department
                  </label>
                  <input
                    type="text"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    style={{
                      width: '100%',
                      height: '40px',
                      padding: '0 0.85rem',
                      borderRadius: '10px',
                      border: `1px solid ${isDark ? 'rgba(255,255,255,0.14)' : '#DCE4E0'}`,
                      backgroundColor: isDark ? '#0D1311' : '#FFFFFF',
                      color: 'inherit',
                      fontSize: '0.86rem',
                    }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                    Institution
                  </label>
                  <input
                    type="text"
                    value={college}
                    onChange={(e) => setCollege(e.target.value)}
                    style={{
                      width: '100%',
                      height: '40px',
                      padding: '0 0.85rem',
                      borderRadius: '10px',
                      border: `1px solid ${isDark ? 'rgba(255,255,255,0.14)' : '#DCE4E0'}`,
                      backgroundColor: isDark ? '#0D1311' : '#FFFFFF',
                      color: 'inherit',
                      fontSize: '0.86rem',
                    }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '0.35rem' }}>
                {savedNotice ? (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '0.8rem', fontWeight: 600, color: '#0D7A5F' }}>
                    <Check size={14} /> Profile saved
                  </span>
                ) : (
                  <span />
                )}
                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ borderRadius: '9999px', padding: '0.55rem 1.25rem', fontSize: '0.84rem' }}
                >
                  Save changes
                </button>
              </div>
            </form>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0.9rem 1rem',
                  borderRadius: '14px',
                  border: `1px solid ${isDark ? 'rgba(255,255,255,0.09)' : '#E2E8E5'}`,
                }}
              >
                <div>
                  <div style={{ fontSize: '0.88rem', fontWeight: 600 }}>Appearance Mode</div>
                  <div style={{ fontSize: '0.76rem', color: '#64706D' }}>Switch between calm light and obsidian dark themes</div>
                </div>
                <button
                  type="button"
                  onClick={onToggleTheme}
                  className="btn btn-secondary"
                  style={{ padding: '0.45rem 0.9rem', fontSize: '0.8rem', borderRadius: '9999px' }}
                >
                  {isDark ? 'Dark Active' : 'Light Active'}
                </button>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0.9rem 1rem',
                  borderRadius: '14px',
                  border: `1px solid ${isDark ? 'rgba(255,255,255,0.09)' : '#E2E8E5'}`,
                }}
              >
                <div>
                  <div style={{ fontSize: '0.88rem', fontWeight: 600 }}>Proctoring Audio Cues</div>
                  <div style={{ fontSize: '0.76rem', color: '#64706D' }}>Voice reminders if camera focus is lost during exams</div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={audioAlerts}
                  onClick={toggleAudioAlerts}
                  style={{
                    width: '44px',
                    height: '24px',
                    borderRadius: '9999px',
                    border: 'none',
                    backgroundColor: audioAlerts ? '#0D7A5F' : '#CBD5E1',
                    position: 'relative',
                    cursor: 'pointer',
                    transition: 'background-color 180ms ease',
                  }}
                >
                  <span
                    style={{
                      position: 'absolute',
                      top: '3px',
                      left: audioAlerts ? '23px' : '3px',
                      width: '18px',
                      height: '18px',
                      borderRadius: '50%',
                      backgroundColor: '#FFFFFF',
                      transition: 'left 180ms ease',
                    }}
                  />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
