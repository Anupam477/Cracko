import React, { useState, useMemo, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  FileText,
  Sparkles,
  BookOpen,
  ArrowRight,
  Check,
  X,
  Download,
  ShieldCheck,
  ShieldAlert,
  Settings,
  LayoutGrid,
  Users,
  Eye,
  Lock,
  Camera,
} from 'lucide-react';
import '../styles/admin.css';
import AdminSidebar from '../components/AdminSidebar';
import { PortalHeaderBar } from '../components/PortalAccountBar';
import TeacherSubmissionReportModal from '../components/teacher/TeacherSubmissionReportModal';
import {
  clearActiveSession,
  getStoredUsers,
  saveStoredUsers,
  resolveAdmissionRequest,
  getStoredTeacherTests,
  getAllSubmissions,
} from '../utils/mockApi';

const DEFAULT_POLICIES = {
  requireSignupApproval: true,
  enforceWebcamProctoring: true,
  strictFullscreenLock: true,
  blockCopyPaste: true,
  flagThreshold: 80,
};

function countPracticeSetsAcrossStorage() {
  let count = 0;
  try {
    for (let i = 0; i < localStorage.length; i += 1) {
      const k = localStorage.key(i);
      if (k && k.startsWith('examai_practice_history')) {
        const parsed = JSON.parse(localStorage.getItem(k) || '[]');
        if (Array.isArray(parsed)) count += parsed.length;
      }
    }
  } catch {
    // ignore storage parse failure
  }
  return count;
}

function downloadBlobFile(content, mimeType, fileName) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function getExportStamp() {
  return Math.floor(performance.timeOrigin + performance.now());
}

/**
 * Executive Admin Platform Console
 * - Overview: Live KPIs, Searchable Approval Queue, Activity & Department Breakdown, Recent Signups
 * - Proctoring Audit: Platform-wide exam submission integrity table + full evidence modal
 * - Platform Security: Persisted governance policies + JSON/CSV audit export
 */
export default function AdminOverview() {
  const navigate = useNavigate();
  const location = useLocation();
  const prefersReduced = useReducedMotion();

  const activeTab = useMemo(() => {
    const params = new URLSearchParams(location.search);
    const t = params.get('tab');
    return t === 'proctoring' || t === 'security' ? t : 'overview';
  }, [location.search]);

  const switchAdminTab = (nextTab) => {
    navigate(nextTab === 'overview' ? '/admin/overview' : `/admin/overview?tab=${nextTab}`);
  };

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

  // Live synced state across Users, Tests, Submissions, and Practice Sets
  const [users, setUsers] = useState(() => getStoredUsers());
  const [allTests, setAllTests] = useState(() => getStoredTeacherTests());
  const [allSubmissions, setAllSubmissions] = useState(() => getAllSubmissions());
  const [practiceSetsCount, setPracticeSetsCount] = useState(() => countPracticeSetsAcrossStorage());

  useEffect(() => {
    const syncPlatform = () => {
      setUsers(getStoredUsers());
      setAllTests(getStoredTeacherTests());
      setAllSubmissions(getAllSubmissions());
      setPracticeSetsCount(countPracticeSetsAcrossStorage());
    };

    window.addEventListener('storage', syncPlatform);
    window.addEventListener('examai_users_updated', syncPlatform);
    window.addEventListener('examai_decision_updated', syncPlatform);
    window.addEventListener('examai_tests_updated', syncPlatform);
    window.addEventListener('examai_submissions_updated', syncPlatform);
    window.addEventListener('examai_student_test_completed', syncPlatform);
    const interval = setInterval(syncPlatform, 2000);

    return () => {
      clearInterval(interval);
      window.removeEventListener('storage', syncPlatform);
      window.removeEventListener('examai_users_updated', syncPlatform);
      window.removeEventListener('examai_decision_updated', syncPlatform);
      window.removeEventListener('examai_tests_updated', syncPlatform);
      window.removeEventListener('examai_submissions_updated', syncPlatform);
      window.removeEventListener('examai_student_test_completed', syncPlatform);
    };
  }, []);

  // Platform Security Policies
  const [policies, setPolicies] = useState(() => {
    try {
      const saved = localStorage.getItem('cracko_platform_policies');
      return saved ? { ...DEFAULT_POLICIES, ...JSON.parse(saved) } : DEFAULT_POLICIES;
    } catch {
      return DEFAULT_POLICIES;
    }
  });

  const updatePolicy = (key, value) => {
    setPolicies((prev) => {
      const next = { ...prev, [key]: value };
      try {
        localStorage.setItem('cracko_platform_policies', JSON.stringify(next));
      } catch {
        // ignore storage failure
      }
      return next;
    });
    showToast('Platform governance policy updated.');
  };

  // Approval Queue Filters
  const [queueSearch, setQueueSearch] = useState('');
  const [queueRole, setQueueRole] = useState('all');

  // Proctoring Audit Filters & Inspector Modal
  const [auditFilter, setAuditFilter] = useState('all'); // 'all' | 'flagged' | 'clean'
  const [inspectingSubmission, setInspectingSubmission] = useState(null);

  // Toast feedback
  const [toastMessage, setToastMessage] = useState('');
  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? '' : prev));
    }, 3800);
  };

  // Calculated Metrics
  const pendingUsers = useMemo(() => users.filter((u) => u.status === 'pending'), [users]);

  const filteredQueue = useMemo(() => {
    const q = queueSearch.trim().toLowerCase();
    return pendingUsers.filter((u) => {
      if (queueRole !== 'all' && u.role !== queueRole) return false;
      if (!q) return true;
      return (
        u.name?.toLowerCase().includes(q) ||
        u.email?.toLowerCase().includes(q) ||
        u.identifier?.toLowerCase().includes(q) ||
        u.college?.toLowerCase().includes(q)
      );
    });
  }, [pendingUsers, queueSearch, queueRole]);

  const studentStats = useMemo(() => {
    const all = users.filter((u) => u.role === 'student');
    return {
      total: all.length,
      pending: all.filter((u) => u.status === 'pending').length,
      rejected: all.filter((u) => u.status === 'rejected').length,
    };
  }, [users]);

  const teacherStats = useMemo(() => {
    const all = users.filter((u) => u.role === 'teacher');
    return {
      total: all.length,
      pending: all.filter((u) => u.status === 'pending').length,
      rejected: all.filter((u) => u.status === 'rejected').length,
    };
  }, [users]);

  const publishedTestsCount = useMemo(
    () => allTests.filter((t) => t.status === 'published').length,
    [allTests]
  );

  const flaggedSubmissions = useMemo(
    () =>
      allSubmissions.filter((s) => {
        const integrity = s.proctoring?.integrityScore ?? 100;
        return integrity < policies.flagThreshold;
      }),
    [allSubmissions, policies.flagThreshold]
  );

  const filteredAuditRows = useMemo(() => {
    return allSubmissions.filter((s) => {
      const integrity = s.proctoring?.integrityScore ?? 100;
      if (auditFilter === 'flagged') return integrity < policies.flagThreshold;
      if (auditFilter === 'clean') return integrity >= policies.flagThreshold;
      return true;
    });
  }, [allSubmissions, auditFilter, policies.flagThreshold]);

  const departmentBreakdown = useMemo(() => {
    const counts = {};
    users.forEach((u) => {
      const dept = u.department || 'General';
      counts[dept] = (counts[dept] || 0) + 1;
    });
    const max = Math.max(1, ...Object.values(counts));
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([name, count]) => ({ name, count, pct: Math.round((count / max) * 100) }));
  }, [users]);

  const recentUsers = useMemo(() => [...users].slice(0, 5), [users]);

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

  const handleExportRosterCsv = () => {
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = [
      ['Name', 'Email', 'Role', 'Status', 'Department', 'College', 'Identifier', 'Joined'],
      ...users.map((u) => [
        u.name,
        u.email,
        u.role,
        u.status,
        u.department,
        u.college,
        u.identifier,
        u.joinedDisplay || u.joined || '',
      ]),
    ];
    const csv = rows.map((r) => r.map(esc).join(',')).join('\n');
    const stamp = getExportStamp();
    downloadBlobFile(csv, 'text/csv;charset=utf-8;', `cracko_roster_${stamp}.csv`);
    showToast(`Exported ${users.length} institutional accounts to CSV.`);
  };

  const handleExportGovernanceJson = () => {
    const stamp = getExportStamp();
    const payload = {
      exportedAtEpochMs: stamp,
      policies,
      summary: {
        usersTotal: users.length,
        pendingApprovals: pendingUsers.length,
        testsTotal: allTests.length,
        publishedTests: publishedTestsCount,
        submissionsTotal: allSubmissions.length,
        flaggedProctoringSessions: flaggedSubmissions.length,
        practiceSessions: practiceSetsCount,
      },
    };
    downloadBlobFile(
      JSON.stringify(payload, null, 2),
      'application/json',
      `cracko_governance_snapshot_${stamp}.json`
    );
    showToast('Platform governance snapshot exported.');
  };

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const adminNotifications = useMemo(
    () => [
      ...pendingUsers.slice(0, 3).map((u) => ({
        id: `adm-${u.id}`,
        title: `Approval pending: ${u.name}`,
        detail: `${(u.role || 'student').toUpperCase()} • ${u.email}`,
        time: 'Pending',
      })),
      ...(flaggedSubmissions.length > 0
        ? [
            {
              id: 'adm-flag',
              title: `${flaggedSubmissions.length} flagged exam session${flaggedSubmissions.length > 1 ? 's' : ''}`,
              detail: `Integrity score below ${policies.flagThreshold}%`,
              time: 'Audit',
            },
          ]
        : []),
    ],
    [pendingUsers, flaggedSubmissions.length, policies.flagThreshold]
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
        activeRoute={activeTab}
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
          sectionTitle={
            activeTab === 'proctoring'
              ? 'Proctoring Audit'
              : activeTab === 'security'
              ? 'Platform Security'
              : 'Overview'
          }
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
          {/* Page Heading + Quick Executive Actions */}
          <motion.div className="adm-adv-topbar" {...fadeUp(0)}>
            <div>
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
                {activeTab === 'proctoring'
                  ? 'Proctoring Audit & Integrity'
                  : activeTab === 'security'
                  ? 'Platform Security & Policies'
                  : 'Platform overview'}
              </h1>
              <p style={{ fontSize: '0.9rem', color: 'var(--adm-text-muted)', margin: 0 }}>
                {activeTab === 'proctoring'
                  ? 'Inspect exam integrity scores, live alerts, and evidence snapshots across cohorts.'
                  : activeTab === 'security'
                  ? 'Configure approval gates, proctoring defaults, and institutional governance policies.'
                  : 'Review signups, live test activity, and proctoring telemetry across Cracko.'}
              </p>
            </div>

            <div className="adm-adv-actions">
              <button
                type="button"
                className="adm-adv-btn-outline"
                onClick={handleExportRosterCsv}
              >
                <Download size={14} />
                <span>Export Roster CSV</span>
              </button>
              <Link to="/admin/users" className="adm-dash-approve-btn" style={{ textDecoration: 'none' }}>
                <Users size={14} />
                <span>Manage Users</span>
                <ArrowRight size={13} />
              </Link>
            </div>
          </motion.div>

          {/* Interactive Workspace Switcher Tabs */}
          <div className="adm-adv-tabbar" role="tablist" aria-label="Admin Console Views">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'overview'}
              className={`adm-adv-tab ${activeTab === 'overview' ? 'is-active' : ''}`}
              onClick={() => switchAdminTab('overview')}
            >
              <LayoutGrid size={14} />
              <span>Overview</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'proctoring'}
              className={`adm-adv-tab ${activeTab === 'proctoring' ? 'is-active' : ''}`}
              onClick={() => switchAdminTab('proctoring')}
            >
              <ShieldCheck size={14} />
              <span>Proctoring Audit ({allSubmissions.length})</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'security'}
              className={`adm-adv-tab ${activeTab === 'security' ? 'is-active' : ''}`}
              onClick={() => switchAdminTab('security')}
            >
              <Settings size={14} />
              <span>Platform Security</span>
            </button>
          </div>

          {/* ============================================================== */}
          {/* TAB 1: EXECUTIVE OVERVIEW                                      */}
          {/* ============================================================== */}
          {activeTab === 'overview' && (
            <>
              {/* 4 Overview Statistics Cards Grid */}
              <motion.div className="adm-dash-stats-grid" {...fadeUp(0.05)}>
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
                    {pendingUsers.length > 0 ? 'Waiting for your review' : 'Queue clear'}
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

                {/* Card 4: Live Tests Created */}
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
                  <div className="adm-dash-stat-val">{allTests.length}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--adm-text-muted)' }}>
                    {publishedTestsCount} published · {practiceSetsCount} practice sets
                  </div>
                </div>
              </motion.div>

              {/* Main 2-Column Section: Approval Queue (Left) & Activity + Recent Signups (Right) */}
              <motion.div className="adm-dash-two-col" {...fadeUp(0.1)}>
                {/* LEFT COLUMN: Searchable Approval Queue Card */}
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
                        Approval queue ({filteredQueue.length})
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

                  {/* Quick Queue Search & Role Filter */}
                  {pendingUsers.length > 0 && (
                    <div className="adm-adv-search-bar">
                      <input
                        type="text"
                        className="adm-adv-input"
                        placeholder="Filter queue by name, email, or roll ID..."
                        value={queueSearch}
                        onChange={(e) => setQueueSearch(e.target.value)}
                      />
                      {['all', 'student', 'teacher'].map((r) => (
                        <button
                          key={r}
                          type="button"
                          className={`adm-adv-chip ${queueRole === r ? 'is-active' : ''}`}
                          onClick={() => setQueueRole(r)}
                        >
                          {r === 'all' ? 'All roles' : r === 'student' ? 'Students' : 'Teachers'}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Pending Queue List */}
                  <div style={{ padding: '1rem 1.5rem', flex: 1 }}>
                    {filteredQueue.length === 0 ? (
                      <div style={{ textAlign: 'center', padding: '3.25rem 1rem' }}>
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
                          {pendingUsers.length === 0 ? 'All signups reviewed' : 'No matching pending accounts'}
                        </h4>
                        <p style={{ fontSize: '0.84375rem', color: 'var(--adm-text-muted)', margin: 0 }}>
                          {pendingUsers.length === 0
                            ? 'No candidate accounts currently waiting in the approval queue.'
                            : 'Try clearing the queue search or role filter.'}
                        </p>
                      </div>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                        {filteredQueue.map((user) => {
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

                {/* RIGHT COLUMN: Live Activity, Department Distribution & Recent Signups */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                  {/* Live Activity Card */}
                  <div className="adm-dash-card" style={{ padding: '1.25rem 1.5rem' }}>
                    <h3
                      style={{
                        fontFamily: 'var(--font-heading)',
                        fontSize: '1.15rem',
                        color: 'var(--adm-text)',
                        marginBottom: '1rem',
                      }}
                    >
                      Live activity
                    </h3>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                      <div
                        className="adm-dash-row"
                        style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.7rem 0.9rem' }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <span className="adm-dash-activity-icon">
                            <FileText size={15} />
                          </span>
                          <span style={{ fontSize: '0.875rem', color: 'var(--adm-text)', fontWeight: 500 }}>
                            Exam submissions
                          </span>
                        </div>
                        <strong style={{ fontSize: '1rem', color: 'var(--adm-text)', fontVariantNumeric: 'tabular-nums' }}>
                          {allSubmissions.length}
                        </strong>
                      </div>

                      <div
                        className="adm-dash-row"
                        style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.7rem 0.9rem' }}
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
                          {practiceSetsCount}
                        </strong>
                      </div>

                      <div
                        className="adm-dash-row"
                        style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.7rem 0.9rem' }}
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
                          {publishedTestsCount}
                        </strong>
                      </div>

                      <div
                        className="adm-dash-row"
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '0.7rem 0.9rem',
                          cursor: 'pointer',
                        }}
                        onClick={() => switchAdminTab('proctoring')}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <span
                            className="adm-dash-activity-icon"
                            style={{
                              backgroundColor: flaggedSubmissions.length > 0 ? 'rgba(217, 119, 6, 0.14)' : undefined,
                              color: flaggedSubmissions.length > 0 ? '#D97706' : undefined,
                            }}
                          >
                            <ShieldAlert size={15} />
                          </span>
                          <span style={{ fontSize: '0.875rem', color: 'var(--adm-text)', fontWeight: 500 }}>
                            Flagged proctor sessions
                          </span>
                        </div>
                        <strong
                          style={{
                            fontSize: '1rem',
                            color: flaggedSubmissions.length > 0 ? '#D97706' : '#10B981',
                            fontVariantNumeric: 'tabular-nums',
                          }}
                        >
                          {flaggedSubmissions.length}
                        </strong>
                      </div>
                    </div>
                  </div>

                  {/* Department Distribution Card */}
                  <div className="adm-dash-card" style={{ padding: '1.25rem 1.5rem' }}>
                    <h3
                      style={{
                        fontFamily: 'var(--font-heading)',
                        fontSize: '1.08rem',
                        color: 'var(--adm-text)',
                        marginBottom: '0.9rem',
                      }}
                    >
                      Department cohorts
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                      {departmentBreakdown.map((d) => (
                        <div key={d.name}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 600 }}>
                            <span style={{ color: 'var(--adm-text)' }}>{d.name}</span>
                            <span style={{ color: 'var(--adm-text-muted)', fontVariantNumeric: 'tabular-nums' }}>{d.count}</span>
                          </div>
                          <div className="adm-adv-dept-track">
                            <div className="adm-adv-dept-fill" style={{ width: `${d.pct}%` }} />
                          </div>
                        </div>
                      ))}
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
            </>
          )}

          {/* ============================================================== */}
          {/* TAB 2: PLATFORM PROCTORING AUDIT                               */}
          {/* ============================================================== */}
          {activeTab === 'proctoring' && (
            <div className="adm-dash-card" style={{ overflow: 'hidden' }}>
              <div
                style={{
                  padding: '1.25rem 1.5rem',
                  borderBottom: '1px solid var(--adm-border)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '1rem',
                }}
              >
                <div>
                  <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.15rem', color: 'var(--adm-text)', margin: '0 0 2px' }}>
                    Examination Integrity Ledger ({filteredAuditRows.length})
                  </h3>
                  <p style={{ fontSize: '0.8rem', color: 'var(--adm-text-muted)', margin: 0 }}>
                    Flagged threshold currently set to integrity scores below {policies.flagThreshold}%.
                  </p>
                </div>

                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {[
                    { id: 'all', label: `All (${allSubmissions.length})` },
                    { id: 'flagged', label: `Flagged (${flaggedSubmissions.length})` },
                    { id: 'clean', label: `Clean (${allSubmissions.length - flaggedSubmissions.length})` },
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      className={`adm-adv-chip ${auditFilter === f.id ? 'is-active' : ''}`}
                      onClick={() => setAuditFilter(f.id)}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              {filteredAuditRows.length === 0 ? (
                <div style={{ padding: '3.5rem 1.5rem', textAlign: 'center', color: 'var(--adm-text-muted)' }}>
                  <ShieldCheck size={32} style={{ color: '#10B981', marginBottom: '8px' }} />
                  <div style={{ fontWeight: 600, color: 'var(--adm-text)', marginBottom: '4px' }}>
                    No submissions match this audit filter
                  </div>
                  <div style={{ fontSize: '0.84rem' }}>
                    Completed student examinations and their AI proctoring telemetry will appear here.
                  </div>
                </div>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.84375rem' }}>
                    <thead>
                      <tr style={{ backgroundColor: 'var(--adm-surface-alt)', borderBottom: '1px solid var(--adm-border)' }}>
                        <th style={{ padding: '0.85rem 1.25rem', color: 'var(--adm-text-muted)', fontSize: '0.72rem', letterSpacing: '0.06em' }}>CANDIDATE</th>
                        <th style={{ padding: '0.85rem 1.25rem', color: 'var(--adm-text-muted)', fontSize: '0.72rem', letterSpacing: '0.06em' }}>EXAMINATION</th>
                        <th style={{ padding: '0.85rem 1.25rem', color: 'var(--adm-text-muted)', fontSize: '0.72rem', letterSpacing: '0.06em' }}>SCORE</th>
                        <th style={{ padding: '0.85rem 1.25rem', color: 'var(--adm-text-muted)', fontSize: '0.72rem', letterSpacing: '0.06em' }}>INTEGRITY</th>
                        <th style={{ padding: '0.85rem 1.25rem', color: 'var(--adm-text-muted)', fontSize: '0.72rem', letterSpacing: '0.06em', textAlign: 'right' }}>INSPECT</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredAuditRows.map((sub) => {
                        const integrity = sub.proctoring?.integrityScore ?? 100;
                        const isFlagged = integrity < policies.flagThreshold;
                        return (
                          <tr key={sub.id} style={{ borderBottom: '1px solid var(--adm-border-light)' }}>
                            <td style={{ padding: '0.85rem 1.25rem' }}>
                              <div style={{ fontWeight: 600, color: 'var(--adm-text)' }}>{sub.studentName || 'Student'}</div>
                              <div style={{ fontSize: '0.74rem', color: 'var(--adm-text-muted)' }}>{sub.studentEmail}</div>
                            </td>
                            <td style={{ padding: '0.85rem 1.25rem', color: 'var(--adm-text)' }}>
                              <div style={{ fontWeight: 600 }}>{sub.testTitle || 'Assessment'}</div>
                              <div style={{ fontSize: '0.74rem', color: 'var(--adm-text-muted)' }}>{sub.testCode || sub.type}</div>
                            </td>
                            <td style={{ padding: '0.85rem 1.25rem', fontWeight: 700, fontVariantNumeric: 'tabular-nums', color: 'var(--adm-text)' }}>
                              {sub.score} / {sub.totalMarks} ({sub.percentage}%)
                            </td>
                            <td style={{ padding: '0.85rem 1.25rem' }}>
                              <span
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '5px',
                                  padding: '2px 9px',
                                  borderRadius: '9999px',
                                  fontSize: '0.74rem',
                                  fontWeight: 700,
                                  backgroundColor: isFlagged ? 'rgba(217, 119, 6, 0.14)' : 'rgba(16, 185, 129, 0.14)',
                                  color: isFlagged ? '#D97706' : '#10B981',
                                }}
                              >
                                {isFlagged ? <ShieldAlert size={12} /> : <Check size={12} />}
                                {integrity}% {isFlagged ? 'Flagged' : 'Clean'}
                              </span>
                            </td>
                            <td style={{ padding: '0.85rem 1.25rem', textAlign: 'right' }}>
                              <button
                                type="button"
                                className="adm-adv-btn-outline"
                                onClick={() => setInspectingSubmission(sub)}
                              >
                                <Eye size={13} />
                                <span>Inspect Report</span>
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* ============================================================== */}
          {/* TAB 3: PLATFORM SECURITY & GOVERNANCE POLICIES                 */}
          {/* ============================================================== */}
          {activeTab === 'security' && (
            <div className="adm-dash-two-col">
              <div className="adm-dash-card" style={{ padding: '1.5rem' }}>
                <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.15rem', color: 'var(--adm-text)', margin: '0 0 0.3rem' }}>
                  Institutional Governance Policies
                </h3>
                <p style={{ fontSize: '0.82rem', color: 'var(--adm-text-muted)', margin: '0 0 1.25rem' }}>
                  Changes take effect immediately and persist across administrative sessions.
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                  {[
                    {
                      key: 'requireSignupApproval',
                      icon: Lock,
                      title: 'Require Admin Approval for New Signups',
                      desc: 'Hold newly registered student and educator accounts in pending state until verified.',
                    },
                    {
                      key: 'enforceWebcamProctoring',
                      icon: Camera,
                      title: 'Enforce MediaPipe Webcam Verification by Default',
                      desc: 'Pre-enable local face-detection and gaze integrity monitoring on newly created tests.',
                    },
                    {
                      key: 'strictFullscreenLock',
                      icon: ShieldCheck,
                      title: 'Strict Full-Screen Lock & Tab-Switch Telemetry',
                      desc: 'Automatically log full-screen exits and window focus losses during live exams.',
                    },
                    {
                      key: 'blockCopyPaste',
                      icon: FileText,
                      title: 'Disable Clipboard Copy / Paste During Assessments',
                      desc: 'Prevent external text pasting inside objective and written response editors.',
                    },
                  ].map((item) => {
                    const IconComp = item.icon;
                    return (
                      <div
                        key={item.key}
                        className="adm-dash-row"
                        style={{
                          padding: '1rem 1.15rem',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '1rem',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                          <span className="adm-dash-activity-icon">
                            <IconComp size={15} />
                          </span>
                          <div>
                            <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--adm-text)' }}>
                              {item.title}
                            </div>
                            <div style={{ fontSize: '0.78rem', color: 'var(--adm-text-muted)', marginTop: '2px' }}>
                              {item.desc}
                            </div>
                          </div>
                        </div>

                        <label className="adm-adv-switch" aria-label={item.title}>
                          <input
                            type="checkbox"
                            checked={Boolean(policies[item.key])}
                            onChange={(e) => updatePolicy(item.key, e.target.checked)}
                          />
                          <span className="adm-adv-slider" />
                        </label>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <div className="adm-dash-card" style={{ padding: '1.5rem' }}>
                  <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.1rem', color: 'var(--adm-text)', margin: '0 0 0.5rem' }}>
                    Integrity Flag Threshold
                  </h3>
                  <p style={{ fontSize: '0.82rem', color: 'var(--adm-text-muted)', margin: '0 0 1rem' }}>
                    Sessions scoring below this percentage appear as Flagged in Proctoring Audit.
                  </p>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    {[70, 80, 90].map((val) => (
                      <button
                        key={val}
                        type="button"
                        className={`adm-adv-chip ${policies.flagThreshold === val ? 'is-active' : ''}`}
                        onClick={() => updatePolicy('flagThreshold', val)}
                      >
                        Below {val}%
                      </button>
                    ))}
                  </div>
                </div>

                <div className="adm-dash-card" style={{ padding: '1.5rem' }}>
                  <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.1rem', color: 'var(--adm-text)', margin: '0 0 0.5rem' }}>
                    Compliance Export
                  </h3>
                  <p style={{ fontSize: '0.82rem', color: 'var(--adm-text-muted)', margin: '0 0 1.15rem' }}>
                    Download an institutional snapshot of governance settings, roster counts, tests, and audit totals.
                  </p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <button
                      type="button"
                      className="adm-dash-approve-btn"
                      style={{ justifyContent: 'center' }}
                      onClick={handleExportGovernanceJson}
                    >
                      <Download size={14} />
                      <span>Download Governance Snapshot (.json)</span>
                    </button>
                    <button
                      type="button"
                      className="adm-adv-btn-outline"
                      style={{ justifyContent: 'center' }}
                      onClick={handleExportRosterCsv}
                    >
                      <Download size={14} />
                      <span>Download Complete Roster (.csv)</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {inspectingSubmission && (
        <div data-teacher-theme={theme}>
          <TeacherSubmissionReportModal
            submission={inspectingSubmission}
            onClose={() => setInspectingSubmission(null)}
            onSubmissionUpdated={(updatedSub) => {
              setInspectingSubmission(updatedSub);
              setAllSubmissions(getAllSubmissions());
            }}
          />
        </div>
      )}
    </div>
  );
}
