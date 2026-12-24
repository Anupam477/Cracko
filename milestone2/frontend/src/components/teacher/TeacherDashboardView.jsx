import React, { useState, useEffect } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  FileText,
  Users,
  ShieldCheck,
  Sparkles,
  Plus,
  ArrowRight,
  Clock,
} from 'lucide-react';
import { getTestsForTeacher, getStoredUsers } from '../../utils/mockApi';

/**
 * Teacher Dashboard View
 * High-level telemetry, active exam monitoring, and quick action cards
 * Strictly scoped to the currently logged-in educator
 */
export default function TeacherDashboardView({ currentTeacher, onNavigateToCreate, onNavigateToTests }) {
  const [, setRefreshTrigger] = useState(0);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    const handleSync = () => setRefreshTrigger((prev) => prev + 1);
    window.addEventListener('examai_tests_updated', handleSync);
    window.addEventListener('examai_submissions_updated', handleSync);
    window.addEventListener('examai_student_test_completed', handleSync);
    window.addEventListener('storage', handleSync);
    return () => {
      window.removeEventListener('examai_tests_updated', handleSync);
      window.removeEventListener('examai_submissions_updated', handleSync);
      window.removeEventListener('examai_student_test_completed', handleSync);
      window.removeEventListener('storage', handleSync);
    };
  }, []);

  const tests = getTestsForTeacher(currentTeacher);
  const users = getStoredUsers().filter(
    (u) =>
      u.role === 'student' &&
      u.active &&
      u.id !== 'usr_001' &&
      u.id !== 'usr_002' &&
      u.email !== 'dummystudent@gmail.com' &&
      u.email !== 'teststudent@gmail.com' &&
      u.name !== 'Dummy Student' &&
      u.name !== 'Test Student'
  );

  const teacherDisplayName = currentTeacher?.fullName || currentTeacher?.name || 'Faculty Member';
  const publishedCount = tests.filter((t) => t.status === 'published').length;
  const draftCount = tests.filter((t) => t.status === 'draft').length;

  const fadeUp = (delay = 0) =>
    prefersReduced
      ? {}
      : {
          initial: { opacity: 0, y: 12 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.42, delay, ease: [0.22, 1, 0.36, 1] },
        };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
      {/* Welcome Banner */}
      <motion.div className="teacher-card tp-dash-hero" {...fadeUp(0)}>
        <div className="tp-dash-hero-content">
          <span className="ck-app-eyebrow" style={{ marginBottom: '0.2rem' }}>
            <span
              style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                backgroundColor: 'var(--tp-green-primary)',
              }}
            />
            Educator Studio Active
          </span>
          <h1 className="tp-dash-hero-title">
            Welcome back, {teacherDisplayName}
          </h1>
          <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--tp-text-muted)' }}>
            Author new proctored exam blueprints, review AI-graded submissions, and track student proctoring integrity.
          </p>
        </div>

        <button
          type="button"
          className="teacher-btn-primary"
          style={{ width: 'auto', padding: '0.75rem 1.4rem', position: 'relative', zIndex: 1 }}
          onClick={onNavigateToCreate}
        >
          <Plus size={16} />
          Launch Test Creator
        </button>
      </motion.div>

      {/* Metric Cards Grid */}
      <motion.div className="tp-dash-metrics-grid" {...fadeUp(0.06)}>
        <div className="teacher-card tp-dash-metric">
          <div className="tp-dash-metric-top">
            <span className="tp-dash-metric-label">Total Tests Created</span>
            <span className="tp-dash-metric-icon is-emerald">
              <FileText size={15} />
            </span>
          </div>
          <div className="tp-dash-metric-value" style={{ color: 'var(--tp-text-primary)' }}>
            {tests.length}
          </div>
          <span style={{ fontSize: '0.75rem', color: 'var(--tp-green-primary)', fontWeight: 600 }}>
            {publishedCount} Published &bull; {draftCount} Drafts
          </span>
        </div>

        <div className="teacher-card tp-dash-metric">
          <div className="tp-dash-metric-top">
            <span className="tp-dash-metric-label">Enrolled Candidates</span>
            <span className="tp-dash-metric-icon is-teal">
              <Users size={15} />
            </span>
          </div>
          <div className="tp-dash-metric-value" style={{ color: 'var(--tp-text-primary)' }}>
            {users.length}
          </div>
          <span style={{ fontSize: '0.75rem', color: 'var(--tp-text-muted)' }}>
            Across 3 Academic Departments
          </span>
        </div>

        <div className="teacher-card tp-dash-metric">
          <div className="tp-dash-metric-top">
            <span className="tp-dash-metric-label">Avg Proctoring Trust</span>
            <span className="tp-dash-metric-icon is-trust">
              <ShieldCheck size={15} />
            </span>
          </div>
          <div className="tp-dash-metric-value" style={{ color: '#10B981' }}>
            98.4%
          </div>
          <span style={{ fontSize: '0.75rem', color: 'var(--tp-text-muted)' }}>
            Gaze &amp; multi-face verification clean
          </span>
        </div>

        <div className="teacher-card tp-dash-metric">
          <div className="tp-dash-metric-top">
            <span className="tp-dash-metric-label">Automated AI Gradings</span>
            <span className="tp-dash-metric-icon is-blue">
              <Sparkles size={15} />
            </span>
          </div>
          <div className="tp-dash-metric-value" style={{ color: '#2563EB' }}>
            14
          </div>
          <span style={{ fontSize: '0.75rem', color: 'var(--tp-text-muted)' }}>
            Evaluated via Gemini OCR
          </span>
        </div>
      </motion.div>

      {/* Recent Tests Table Card */}
      <motion.div className="teacher-card" style={{ padding: 0, overflow: 'hidden' }} {...fadeUp(0.12)}>
        <div
          style={{
            padding: '1.2rem 1.5rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '1rem',
            flexWrap: 'wrap',
            borderBottom: '1px solid var(--tp-border)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span className="tp-dash-metric-icon is-emerald">
              <FileText size={15} />
            </span>
            <h3 style={{ margin: 0, fontSize: '1.05rem', color: 'var(--tp-text-primary)' }}>
              Recent Examination Blueprints
            </h3>
          </div>
          <button
            type="button"
            className="teacher-btn-secondary"
            style={{ padding: '0.4rem 0.85rem', fontSize: '0.78rem', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
            onClick={onNavigateToTests}
          >
            View All Tests <ArrowRight size={13} />
          </button>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.84375rem' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--tp-surface-hover)', borderBottom: '1px solid var(--tp-border)' }}>
                <th style={{ padding: '0.8rem 1.5rem', color: 'var(--tp-text-muted)', fontSize: '0.72rem', letterSpacing: '0.06em' }}>TEST TITLE</th>
                <th style={{ padding: '0.8rem 1.5rem', color: 'var(--tp-text-muted)', fontSize: '0.72rem', letterSpacing: '0.06em' }}>SUBJECT / TOPIC</th>
                <th style={{ padding: '0.8rem 1.5rem', color: 'var(--tp-text-muted)', fontSize: '0.72rem', letterSpacing: '0.06em' }}>DURATION</th>
                <th style={{ padding: '0.8rem 1.5rem', color: 'var(--tp-text-muted)', fontSize: '0.72rem', letterSpacing: '0.06em' }}>STATUS</th>
              </tr>
            </thead>
            <tbody>
              {tests.length === 0 ? (
                <tr>
                  <td colSpan={4} style={{ padding: '2.75rem 1.5rem', textAlign: 'center', color: 'var(--tp-text-muted)' }}>
                    No assessments authored yet. Click &quot;Launch Test Creator&quot; above to create your first examination.
                  </td>
                </tr>
              ) : (
                tests.slice(0, 3).map((t) => {
                  const isPub = t.status === 'published';
                  return (
                    <tr key={t.id} className="tp-dash-tr">
                      <td style={{ padding: '0.95rem 1.5rem', fontWeight: 600, color: 'var(--tp-text-primary)' }}>
                        {t.title}
                      </td>
                      <td style={{ padding: '0.95rem 1.5rem', color: 'var(--tp-text-secondary)' }}>
                        {t.subject} &bull; {t.topic}
                      </td>
                      <td style={{ padding: '0.95rem 1.5rem', color: 'var(--tp-text-muted)' }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                          <Clock size={13} /> {t.duration} mins
                        </span>
                      </td>
                      <td style={{ padding: '0.95rem 1.5rem' }}>
                        <span className={`tp-dash-status-pill ${isPub ? 'is-published' : 'is-draft'}`}>
                          <span
                            style={{
                              width: '6px',
                              height: '6px',
                              borderRadius: '50%',
                              backgroundColor: 'currentColor',
                            }}
                          />
                          {t.status?.toUpperCase()}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}
