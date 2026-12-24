import React, { useState, useMemo, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  FileText,
  Sparkles,
  BookOpen,
  ArrowRight,
  Check,
  X,
} from 'lucide-react';
import '../styles/admin.css';
import AdminSidebar from '../components/AdminSidebar';
import { PortalHeaderBar } from '../components/PortalAccountBar';
import {
  clearActiveSession,
  getStoredUsers,
  saveStoredUsers,
  resolveAdmissionRequest,
} from '../utils/mockApi';

/**
 * Executive Admin Platform Overview
 * Content aligned with institutional management specifications:
 * - 4 Stat Cards: Pending approvals, Students, Teachers, Tests created
 * - Approval queue with 1-click Approve / Reject & "Approve all" action
 * - System Activity metrics (Test attempts, AI practice sets, Published tests)
 * - Recent signups quick list
 */
export default function AdminOverview() {
  const navigate = useNavigate();
  const prefersReduced = useReducedMotion();

  // Executive Theme (Light / Dark)
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('examai_admin_theme') || 'light';
    } catch {
      return 'light';
    }
  });

  const toggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(nextTheme);
    try {
      localStorage.setItem('examai_admin_theme', nextTheme);
    } catch (e) {
      console.warn('Theme save failed', e);
    }
  };

  // Sync users state with localStorage & mockApi
  const [users, setUsers] = useState(() => {
    return getStoredUsers();
  });

  useEffect(() => {
    const syncUsers = () => {
      const latest = getStoredUsers();
      setUsers(latest);
    };

    window.addEventListener('storage', syncUsers);
    window.addEventListener('examai_users_updated', syncUsers);
    window.addEventListener('examai_decision_updated', syncUsers);
    const interval = setInterval(syncUsers, 1200);

    return () => {
      clearInterval(interval);
      window.removeEventListener('storage', syncUsers);
      window.removeEventListener('examai_users_updated', syncUsers);
      window.removeEventListener('examai_decision_updated', syncUsers);
    };
  }, []);

  // Toast feedback
  const [toastMessage, setToastMessage] = useState('');
  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? '' : prev));
    }, 3800);
  };

  // Calculated Metrics
  const pendingUsers = useMemo(() => {
    return users.filter((u) => u.status === 'pending');
  }, [users]);

  const studentStats = useMemo(() => {
    const all = users.filter((u) => u.role === 'student');
    const pending = all.filter((u) => u.status === 'pending').length;
    const rejected = all.filter((u) => u.status === 'rejected').length;
    return { total: all.length, pending, rejected };
  }, [users]);

  const teacherStats = useMemo(() => {
    const all = users.filter((u) => u.role === 'teacher');
    const pending = all.filter((u) => u.status === 'pending').length;
    const rejected = all.filter((u) => u.status === 'rejected').length;
    return { total: all.length, pending, rejected };
  }, [users]);

  const recentUsers = useMemo(() => {
    return [...users].slice(0, 5);
  }, [users]);

  // Actions
  const handleApproveUser = (user) => {
    const updated = users.map((u) =>
      u.id === user.id ? { ...u, status: 'approved', rejectionReason: null } : u
    );
    setUsers(updated);
    saveStoredUsers(updated);
    resolveAdmissionRequest(user.id, 'approved');
    showToast(`Approved ${user.name} for platform access.`);
  };

  const handleRejectUser = (user) => {
    const updated = users.map((u) =>
      u.id === user.id
        ? { ...u, status: 'rejected', rejectionReason: 'Registration credentials not verified by administrator.' }
        : u
    );
    setUsers(updated);
    saveStoredUsers(updated);
    resolveAdmissionRequest(user.id, 'rejected', 'Registration credentials not verified by administrator.');
    showToast(`Declined admission for ${user.name}.`);
  };

  const handleApproveAll = () => {
    if (pendingUsers.length === 0) return;
    const updated = users.map((u) =>
      u.status === 'pending' ? { ...u, status: 'approved', rejectionReason: null } : u
    );
    setUsers(updated);
    saveStoredUsers(updated);
    pendingUsers.forEach((u) => resolveAdmissionRequest(u.id, 'approved'));
    showToast(`Approved all ${pendingUsers.length} pending candidate(s).`);
  };

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const adminNotifications = useMemo(
    () =>
      pendingUsers.slice(0, 4).map((u) => ({
        id: `adm-${u.id}`,
        title: `Approval pending: ${u.name}`,
        detail: `${(u.role || 'student').toUpperCase()} • ${u.email}`,
        time: 'Pending',
      })),
    [pendingUsers]
  );

  const adminHeaderUser = {
    name: 'Platform Admin',
    email: 'admin@cracko.edu',
    department: 'Institutional Governance',
    college: 'Cracko Partner Institution',
    role: 'admin',
    roleTitle: 'Administrator',
    initials: 'PA',
  };

  const isDark = theme === 'dark';

  const fadeUp = (delay = 0) =>
    prefersReduced
      ? {}
      : {
          initial: { opacity: 0, y: 12 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.42, delay, ease: [0.22, 1, 0.36, 1] },
        };

  return (
    <div className="admin-layout" data-admin-theme={theme}>
      {/* Toast Notification */}
      {toastMessage && (
        <div
          style={{
            position: 'fixed',
            bottom: '24px',
            right: '24px',
            backgroundColor: '#0D1110',
            color: '#FFFFFF',
            padding: '0.8rem 1.4rem',
            borderRadius: '10px',
            boxShadow: '0 10px 28px rgba(13, 17, 16, 0.28)',
            fontSize: '0.875rem',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            border: '1px solid rgba(16, 185, 129, 0.38)',
          }}
        >
          <span style={{ color: '#10B981' }}>✓</span>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Sidebar Navigation */}
      <AdminSidebar
        activeRoute="overview"
        pendingCount={pendingUsers.length}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileDrawerOpen}
        onCloseMobile={() => setMobileDrawerOpen(false)}
      />

      {/* Main Overview Body */}
      <main className="admin-main">
        {/* Shared Cracko Top Header Bar */}
        <PortalHeaderBar
          portalName="Admin Console"
          sectionTitle="Overview"
          theme={theme}
          onToggleTheme={toggleTheme}
          onOpenMobileMenu={() => setMobileDrawerOpen(true)}
          activeUser={adminHeaderUser}
          notifications={adminNotifications}
          onSignOut={() => {
            clearActiveSession();
            navigate('/login/admin');
          }}
          extraLeft={
            <div className="live-sync-indicator" title="Automatic real-time sync with platform database">
              <span className="live-sync-dot" />
              <span>Live Sync</span>
            </div>
          }
        />

        {/* Content Body */}
        <div className="adm-dash-content">
          {/* Page Heading */}
          <motion.div style={{ marginBottom: '1.75rem' }} {...fadeUp(0)}>
            <span className="ck-app-eyebrow" style={{ display: 'inline-flex', marginBottom: '6px' }}>
              <span
                style={{
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  backgroundColor: '#0D7A5F',
                }}
              />
              01 &middot; ADMIN CONSOLE
            </span>
            <h1
              className="ck-app-title"
              style={{
                fontSize: '2.2rem',
                color: 'var(--adm-text)',
                margin: '0 0 0.35rem',
              }}
            >
              Platform overview
            </h1>
            <p style={{ fontSize: '0.9rem', color: 'var(--adm-text-muted)', margin: 0 }}>
              Review signups and keep track of activity across Cracko.
            </p>
          </motion.div>

          {/* 4 Overview Statistics Cards Grid */}
          <motion.div className="adm-dash-stats-grid" {...fadeUp(0.06)}>
            {/* Card 1: Pending Approvals */}
            <div className="adm-dash-card adm-dash-stat">
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '0.6rem' }}>
                <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--adm-text-muted)' }}>
                  Pending approvals
                </span>
                <div
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '9px',
                    backgroundColor: 'rgba(217, 119, 6, 0.12)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#D97706',
                  }}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                    <polygon points="5 3 19 3 12 12 19 21 5 21 12 12 5 3" />
                  </svg>
                </div>
              </div>
              <div className="adm-dash-stat-val">{pendingUsers.length}</div>
              <div style={{ fontSize: '0.78rem', color: isDark ? '#FBBF24' : '#D97706', fontWeight: 500 }}>
                Waiting for your review
              </div>
            </div>

            {/* Card 2: Students */}
            <div className="adm-dash-card adm-dash-stat">
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '0.6rem' }}>
                <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--adm-text-muted)' }}>
                  Students
                </span>
                <div
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '9px',
                    backgroundColor: 'rgba(13, 122, 95, 0.12)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: isDark ? '#34D399' : '#0D7A5F',
                  }}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                    <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                    <path d="M6 12v5c3 3 9 3 12 0v-5" />
                  </svg>
                </div>
              </div>
              <div className="adm-dash-stat-val">{studentStats.total}</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--adm-text-muted)' }}>
                {studentStats.pending} pending · {studentStats.rejected} rejected
              </div>
            </div>

            {/* Card 3: Teachers */}
            <div className="adm-dash-card adm-dash-stat">
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '0.6rem' }}>
                <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--adm-text-muted)' }}>
                  Teachers
                </span>
                <div
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '9px',
                    backgroundColor: 'rgba(13, 148, 136, 0.12)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: isDark ? '#2DD4BF' : '#0E6B58',
                  }}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                  </svg>
                </div>
              </div>
              <div className="adm-dash-stat-val">{teacherStats.total}</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--adm-text-muted)' }}>
                {teacherStats.pending} pending · {teacherStats.rejected} rejected
              </div>
            </div>

            {/* Card 4: Tests Created */}
            <div className="adm-dash-card adm-dash-stat">
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '0.6rem' }}>
                <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--adm-text-muted)' }}>
                  Tests created
                </span>
                <div
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '9px',
                    backgroundColor: 'rgba(16, 185, 129, 0.12)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#10B981',
                  }}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                  </svg>
                </div>
              </div>
              <div className="adm-dash-stat-val">3</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--adm-text-muted)' }}>
                3 published · 0 practice sets
              </div>
            </div>
          </motion.div>

          {/* Main 2-Column Section: Approval Queue (Left) & Activity + Recent Signups (Right) */}
          <motion.div className="adm-dash-two-col" {...fadeUp(0.12)}>
            {/* LEFT COLUMN: Approval Queue Card */}
            <div
              className="adm-dash-card"
              style={{
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              {/* Card Header with "Approve all" action */}
              <div
                style={{
                  padding: '1.25rem 1.5rem',
                  borderBottom: '1px solid var(--adm-border)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '0.75rem',
                }}
              >
                <div>
                  <h3
                    style={{
                      fontFamily: 'var(--font-heading)',
                      fontSize: '1.15rem',
                      color: 'var(--adm-text)',
                      margin: '0 0 2px',
                    }}
                  >
                    Approval queue
                  </h3>
                  <p style={{ fontSize: '0.8rem', color: 'var(--adm-text-muted)', margin: 0 }}>
                    New teachers and students can&apos;t sign in until approved.
                  </p>
                </div>

                {pendingUsers.length > 0 && (
                  <button
                    type="button"
                    className="adm-dash-approve-btn"
                    onClick={handleApproveAll}
                  >
                    <Check size={14} strokeWidth={2.5} />
                    <span>Approve all ({pendingUsers.length})</span>
                  </button>
                )}
              </div>

              {/* Pending Queue List */}
              <div style={{ padding: '1rem 1.5rem', flex: 1 }}>
                {pendingUsers.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '3.5rem 1rem' }}>
                    <div
                      style={{
                        width: '52px',
                        height: '52px',
                        borderRadius: '50%',
                        backgroundColor: isDark ? 'rgba(16, 185, 129, 0.14)' : '#E3F1EC',
                        color: isDark ? '#34D399' : '#0D7A5F',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        margin: '0 auto 1rem',
                      }}
                    >
                      <Check size={24} strokeWidth={2.5} />
                    </div>
                    <h4 style={{ fontSize: '1rem', color: 'var(--adm-text)', marginBottom: '0.25rem' }}>
                      All signups reviewed
                    </h4>
                    <p style={{ fontSize: '0.84375rem', color: 'var(--adm-text-muted)', margin: 0 }}>
                      No candidate accounts currently waiting in the approval queue.
                    </p>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                    {pendingUsers.map((user) => {
                      const initials = user.name
                        ? user.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
                        : 'ST';

                      return (
                        <div
                          key={user.id}
                          className="adm-dash-row"
                          style={{
                            padding: '1rem 1.2rem',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            flexWrap: 'wrap',
                            gap: '1rem',
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0, flex: '1 1 240px' }}>
                            {/* Candidate Avatar Initials */}
                            <div
                              style={{
                                width: '38px',
                                height: '38px',
                                borderRadius: '50%',
                                backgroundColor: isDark ? 'rgba(16, 185, 129, 0.16)' : '#E3F2EC',
                                color: isDark ? '#6EE7B7' : '#0D7A5F',
                                fontWeight: 700,
                                fontSize: '0.85rem',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0,
                              }}
                            >
                              {initials}
                            </div>

                            <div style={{ minWidth: 0 }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '3px', flexWrap: 'wrap' }}>
                                <strong style={{ fontSize: '0.9375rem', color: 'var(--adm-text)' }}>
                                  {user.name}
                                </strong>
                                <span
                                  style={{
                                    fontSize: '0.72rem',
                                    fontWeight: 600,
                                    borderRadius: '12px',
                                    padding: '1px 8px',
                                    backgroundColor:
                                      user.role === 'teacher'
                                        ? 'rgba(13, 122, 95, 0.12)'
                                        : 'rgba(13, 148, 136, 0.12)',
                                    color:
                                      user.role === 'teacher'
                                        ? (isDark ? '#34D399' : '#0D7A5F')
                                        : (isDark ? '#2DD4BF' : '#0D9488'),
                                    textTransform: 'capitalize',
                                  }}
                                >
                                  {user.role}
                                </span>
                              </div>

                              <div style={{ fontSize: '0.8rem', color: 'var(--adm-text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                {user.email} · {user.college || 'Institution'} · {user.identifier} · {user.joinedDisplay || 'Recently'}
                              </div>
                            </div>
                          </div>

                          {/* Quick Action Buttons */}
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <button
                              type="button"
                              className="adm-dash-approve-btn"
                              onClick={() => handleApproveUser(user)}
                            >
                              <Check size={14} strokeWidth={2.5} />
                              <span>Approve</span>
                            </button>

                            <button
                              type="button"
                              className="adm-dash-reject-btn"
                              onClick={() => handleRejectUser(user)}
                            >
                              <X size={14} strokeWidth={2.2} />
                              <span>Reject</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* RIGHT COLUMN: Activity Card & Recent Signups Card */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
              {/* Activity Card */}
              <div className="adm-dash-card" style={{ padding: '1.25rem 1.5rem' }}>
                <h3
                  style={{
                    fontFamily: 'var(--font-heading)',
                    fontSize: '1.15rem',
                    color: 'var(--adm-text)',
                    marginBottom: '1rem',
                  }}
                >
                  Activity
                </h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                  <div
                    className="adm-dash-row"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '0.75rem 0.9rem',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span className="adm-dash-activity-icon">
                        <FileText size={15} />
                      </span>
                      <span style={{ fontSize: '0.875rem', color: 'var(--adm-text)', fontWeight: 500 }}>
                        Test attempts
                      </span>
                    </div>
                    <strong style={{ fontSize: '1rem', color: 'var(--adm-text)', fontVariantNumeric: 'tabular-nums' }}>
                      2
                    </strong>
                  </div>

                  <div
                    className="adm-dash-row"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '0.75rem 0.9rem',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span className="adm-dash-activity-icon">
                        <Sparkles size={15} />
                      </span>
                      <span style={{ fontSize: '0.875rem', color: 'var(--adm-text)', fontWeight: 500 }}>
                        AI practice sets generated
                      </span>
                    </div>
                    <strong style={{ fontSize: '1rem', color: 'var(--adm-text)', fontVariantNumeric: 'tabular-nums' }}>
                      0
                    </strong>
                  </div>

                  <div
                    className="adm-dash-row"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '0.75rem 0.9rem',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span className="adm-dash-activity-icon">
                        <BookOpen size={15} />
                      </span>
                      <span style={{ fontSize: '0.875rem', color: 'var(--adm-text)', fontWeight: 500 }}>
                        Published tests
                      </span>
                    </div>
                    <strong style={{ fontSize: '1rem', color: 'var(--adm-text)', fontVariantNumeric: 'tabular-nums' }}>
                      3
                    </strong>
                  </div>
                </div>
              </div>

              {/* Recent Signups Card */}
              <div className="adm-dash-card" style={{ padding: '1.25rem 1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                  <h3
                    style={{
                      fontFamily: 'var(--font-heading)',
                      fontSize: '1.15rem',
                      color: 'var(--adm-text)',
                      margin: 0,
                    }}
                  >
                    Recent signups
                  </h3>
                  <Link
                    to="/admin/users"
                    style={{
                      fontSize: '0.8rem',
                      color: isDark ? '#34D399' : '#0D7A5F',
                      textDecoration: 'none',
                      fontWeight: 600,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                    }}
                  >
                    View all <ArrowRight size={13} />
                  </Link>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {recentUsers.map((user) => {
                    const initials = user.name
                      ? user.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
                      : 'US';

                    return (
                      <div
                        key={user.id}
                        className="adm-dash-row"
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '0.65rem 0.85rem',
                          gap: '0.75rem',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                          <div
                            style={{
                              width: '30px',
                              height: '30px',
                              borderRadius: '50%',
                              backgroundColor: isDark ? 'rgba(16, 185, 129, 0.14)' : '#E3F2EC',
                              color: isDark ? '#6EE7B7' : '#0D7A5F',
                              fontSize: '0.72rem',
                              fontWeight: 700,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexShrink: 0,
                            }}
                          >
                            {initials}
                          </div>
                          <div style={{ minWidth: 0 }}>
                            <div
                              style={{
                                fontSize: '0.84375rem',
                                fontWeight: 600,
                                color: 'var(--adm-text)',
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                              }}
                            >
                              {user.name}
                            </div>
                            <div style={{ fontSize: '0.72rem', color: 'var(--adm-text-muted)' }}>
                              {user.role} · {user.joinedDisplay || 'Recent'}
                            </div>
                          </div>
                        </div>

                        <span
                          style={{
                            fontSize: '0.68rem',
                            fontWeight: 600,
                            borderRadius: '10px',
                            padding: '2px 8px',
                            backgroundColor:
                              user.status === 'approved'
                                ? 'rgba(16, 185, 129, 0.12)'
                                : user.status === 'rejected'
                                ? 'rgba(239, 68, 68, 0.12)'
                                : 'rgba(217, 119, 6, 0.12)',
                            color:
                              user.status === 'approved'
                                ? (isDark ? '#34D399' : '#059669')
                                : user.status === 'rejected'
                                ? '#EF4444'
                                : (isDark ? '#FBBF24' : '#D97706'),
                            textTransform: 'capitalize',
                            flexShrink: 0,
                          }}
                        >
                          {user.status}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
