import React, { useMemo, useState, useEffect } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  FileText,
  Sparkles,
  Trophy,
  ShieldCheck,
  ArrowRight,
  Zap,
  Clock,
  CheckCircle2,
  RotateCcw,
} from 'lucide-react';
import {
  getStoredTeacherTests,
  isStudentAssignedToTest,
  getStudentSubmissions,
  isTestReassignedForStudent,
  getStudentPracticeHistory,
} from '../../utils/mockApi';

/**
 * Student Dashboard Overview View
 * Provides candidate credentials summary, proctoring health status,
 * enrolled upcoming tests, and quick AI practice shortcuts.
 */
export default function StudentDashboardView({ candidateUser, onNavigateTab }) {
  const allTests = getStoredTeacherTests();
  const assignedTests = useMemo(() => {
    return allTests.filter((t) => t.status === 'published' && isStudentAssignedToTest(t, candidateUser));
  }, [allTests, candidateUser]);

  const [submissions, setSubmissions] = useState(() => getStudentSubmissions(candidateUser));
  const [practiceCount, setPracticeCount] = useState(() => getStudentPracticeHistory(candidateUser).length);
  const prefersReduced = useReducedMotion();

  // Keep dashboard metrics strictly user-scoped and live
  useEffect(() => {
    const refreshData = () => {
      setSubmissions(getStudentSubmissions(candidateUser));
      setPracticeCount(getStudentPracticeHistory(candidateUser).length);
    };

    refreshData();
    window.addEventListener('examai_student_test_completed', refreshData);
    window.addEventListener('examai_submissions_updated', refreshData);
    window.addEventListener('examai_practice_history_updated', refreshData);

    return () => {
      window.removeEventListener('examai_student_test_completed', refreshData);
      window.removeEventListener('examai_submissions_updated', refreshData);
      window.removeEventListener('examai_practice_history_updated', refreshData);
    };
  }, [candidateUser]);

  const fadeUp = (delay = 0) =>
    prefersReduced
      ? {}
      : {
          initial: { opacity: 0, y: 12 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.42, delay, ease: [0.22, 1, 0.36, 1] },
        };

  return (
    <div>
      {/* Welcome & Identity Hero */}
      <motion.div className="sp-card sp-dash-hero" {...fadeUp(0)}>
        <div className="sp-dash-hero-row">
          <div>
            <span className="ck-app-eyebrow" style={{ marginBottom: '0.2rem' }}>
              <span
                style={{
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--sp-brand)',
                }}
              />
              Institutional Candidate Portal
            </span>
            <h1 className="sp-dash-hero-title">
              Welcome back, {candidateUser?.fullName || candidateUser?.name || 'Candidate'}!
            </h1>
            <p className="sp-dash-hero-meta">
              <span>
                {candidateUser?.college || 'Apex Institute of Technology'} &bull;{' '}
                {candidateUser?.department || 'Computer Science'}
              </span>
              <span className="sp-dash-id-pill">
                {candidateUser?.identifier || 'CS-2026-092'}
              </span>
            </p>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              type="button"
              className="sp-generate-btn"
              onClick={() => onNavigateTab('practice')}
              style={{ width: 'auto', padding: '0.68rem 1.25rem', fontSize: '0.85rem' }}
            >
              <Sparkles size={15} />
              Start AI Practice
            </button>
          </div>
        </div>
      </motion.div>

      {/* Metrics Row */}
      <motion.div className="sp-dash-metrics-grid" {...fadeUp(0.06)}>
        <div className="sp-card sp-dash-metric">
          <div className="sp-dash-metric-top">
            <div className="sp-dash-metric-label">ENROLLED TESTS</div>
            <span className="sp-dash-metric-icon is-emerald">
              <FileText size={15} />
            </span>
          </div>
          <div className="sp-dash-metric-value" style={{ color: 'var(--sp-brand-primary)' }}>
            {assignedTests.length}
          </div>
          <div className="sp-dash-metric-sub">Scheduled institutional exams</div>
        </div>

        <div className="sp-card sp-dash-metric">
          <div className="sp-dash-metric-top">
            <div className="sp-dash-metric-label">PRACTICE SESSIONS</div>
            <span className="sp-dash-metric-icon is-teal">
              <Sparkles size={15} />
            </span>
          </div>
          <div className="sp-dash-metric-value" style={{ color: 'var(--sp-accent-teal)' }}>
            {practiceCount}
          </div>
          <div className="sp-dash-metric-sub">Self-paced AI quizzes taken</div>
        </div>

        <div
          className="sp-card sp-dash-metric"
          style={{ cursor: 'pointer' }}
          onClick={() => onNavigateTab('results')}
          title="Click to view full results archive"
        >
          <div className="sp-dash-metric-top">
            <div className="sp-dash-metric-label">COMPLETED EXAMS</div>
            <span
              style={{
                fontSize: '0.73rem',
                color: 'var(--sp-brand-primary)',
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '3px',
              }}
            >
              View Results <ArrowRight size={12} />
            </span>
          </div>
          <div className="sp-dash-metric-value" style={{ color: 'var(--sp-accent-amber)' }}>
            {submissions.length + practiceCount}
          </div>
          <div className="sp-dash-metric-sub" style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
            <Trophy size={12} style={{ color: 'var(--sp-accent-amber)', flexShrink: 0 }} />
            <span>Graded exams &amp; practice records</span>
          </div>
        </div>

        <div className="sp-card sp-dash-metric">
          <div className="sp-dash-metric-top">
            <div className="sp-dash-metric-label">PROCTOR STATUS</div>
            <span className="sp-dash-metric-icon is-live">
              <ShieldCheck size={15} />
            </span>
          </div>
          <div
            style={{
              fontSize: '1.25rem',
              fontWeight: 800,
              color: 'var(--sp-accent-emerald)',
              margin: '0.6rem 0 0.25rem',
              display: 'flex',
              alignItems: 'center',
              gap: '9px',
            }}
          >
            <span className="sp-dash-live-dot" />
            Ready &amp; Verified
          </div>
          <div className="sp-dash-metric-sub">Webcam &amp; audio telemetry pass</div>
        </div>
      </motion.div>

      {/* Two Column Section: Upcoming Tests & Daily AI Practice */}
      <motion.div className="sp-dash-two-col" {...fadeUp(0.12)}>
        {/* Left: Assigned Tests */}
        <div className="sp-card">
          <div className="sp-card-header">
            <div className="sp-card-title-wrap">
              <span className="sp-sparkle-icon">
                <FileText size={16} />
              </span>
              <h3 className="sp-card-title">Enrolled Institutional Assessments</h3>
            </div>
            <button
              type="button"
              className="sp-btn-subtle"
              onClick={() => onNavigateTab('tests')}
            >
              View all <ArrowRight size={13} />
            </button>
          </div>

          {assignedTests.length === 0 ? (
            <div
              style={{
                textAlign: 'center',
                padding: '2.25rem 1.25rem',
                color: 'var(--sp-text-muted)',
                borderRadius: '12px',
                border: '1px dashed var(--sp-border)',
                backgroundColor: 'var(--sp-surface-hover)',
                fontSize: '0.86rem',
              }}
            >
              No institutional assessments currently assigned to your cohort.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {assignedTests.slice(0, 3).map((test) => {
                const sub = submissions.find(
                  (s) => s.testId === test.id || (s.testCode && s.testCode.toUpperCase() === (test.code || '').toUpperCase())
                );
                const isReassigned = isTestReassignedForStudent(test, sub, candidateUser);
                const diffClass =
                  (test.difficulty || 'Medium').toLowerCase() === 'hard'
                    ? 'sp-badge-hard'
                    : (test.difficulty || 'Medium').toLowerCase() === 'easy'
                      ? 'sp-badge-easy'
                      : 'sp-badge-medium';

                return (
                  <div key={test.id} className="sp-dash-test-row">
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                        <span className={`sp-badge ${diffClass}`}>{test.difficulty || 'Medium'}</span>
                        <span className="sp-dash-code-pill">{test.code}</span>
                        {isReassigned && (
                          <span
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                              fontSize: '0.6875rem',
                              fontWeight: 700,
                              padding: '2px 7px',
                              borderRadius: '6px',
                              backgroundColor: 'var(--sp-amber-bg)',
                              color: 'var(--sp-amber-text)',
                            }}
                          >
                            <RotateCcw size={11} /> Re-assigned
                          </span>
                        )}
                      </div>
                      <div
                        style={{
                          fontSize: '0.96rem',
                          fontWeight: 700,
                          color: 'var(--sp-text-primary)',
                          marginTop: '6px',
                          letterSpacing: '-0.01em',
                        }}
                      >
                        {test.title}
                      </div>
                      <div
                        style={{
                          fontSize: '0.76rem',
                          color: 'var(--sp-text-muted)',
                          marginTop: '4px',
                          display: 'flex',
                          alignItems: 'center',
                          flexWrap: 'wrap',
                          gap: '8px',
                        }}
                      >
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                          <Clock size={12} /> {test.duration} mins
                        </span>
                        <span>&bull;</span>
                        <span>{test.questions?.length || 0} questions</span>
                        {sub && !isReassigned && (
                          <span
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                              color: 'var(--sp-emerald-text)',
                              fontWeight: 600,
                            }}
                          >
                            &bull; <CheckCircle2 size={12} /> Recorded Score: {sub.score}/{sub.totalMarks}
                          </span>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      className="sp-btn-subtle"
                      style={{
                        backgroundColor: isReassigned ? '#D97706' : '#0D7A5F',
                        color: '#FFFFFF',
                        borderColor: isReassigned ? '#D97706' : '#0D7A5F',
                        fontWeight: 600,
                        padding: '0.5rem 0.95rem',
                      }}
                      onClick={() => onNavigateTab('tests')}
                    >
                      {isReassigned ? 'Re-test Ready' : sub ? 'View Test' : 'Enter Exam'}
                      <ArrowRight size={13} />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: AI Practice Callout Card */}
        <div className="sp-card sp-dash-practice-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '0.75rem' }}>
            <span className="sp-sparkle-icon">
              <Zap size={16} />
            </span>
            <h3 className="sp-card-title" style={{ fontSize: '1.08rem' }}>
              Daily AI Practice
            </h3>
          </div>
          <p
            style={{
              fontSize: '0.82rem',
              color: 'var(--sp-text-secondary)',
              lineHeight: 1.55,
              marginBottom: '1.25rem',
            }}
          >
            Sharpen your knowledge with instantaneous practice tests powered by ChatGPT and Gemini. Zero records sent to instructors.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <button
              type="button"
              className="sp-btn-subtle sp-dash-shortcut-btn"
              onClick={() => onNavigateTab('practice')}
            >
              <span>Practice Laws of Thermodynamics</span>
              <ArrowRight size={13} style={{ color: 'var(--sp-text-subtle)', flexShrink: 0 }} />
            </button>
            <button
              type="button"
              className="sp-btn-subtle sp-dash-shortcut-btn"
              onClick={() => onNavigateTab('practice')}
            >
              <span>Practice OOPS &amp; Data Structures</span>
              <ArrowRight size={13} style={{ color: 'var(--sp-text-subtle)', flexShrink: 0 }} />
            </button>
            <button
              type="button"
              className="sp-generate-btn"
              style={{ marginTop: '0.55rem', padding: '0.68rem 1rem', fontSize: '0.86rem' }}
              onClick={() => onNavigateTab('practice')}
            >
              <span>Create Custom AI Test</span>
              <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
