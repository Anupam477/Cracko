import React, { useState, useEffect } from 'react';
import {
  Users,
  Clock,
  Award,
  ShieldCheck,
  ShieldAlert,
  Download,
  RotateCcw,
  ArrowRight,
  ClipboardCheck,
  Check,
  X,
} from 'lucide-react';
import { getSubmissionsForTeacher, allowStudentRetake } from '../../utils/mockApi';
import TeacherSubmissionReportModal from './TeacherSubmissionReportModal';

/**
 * TeacherSubmissionsView
 * Educator console displaying assessment results, live integrity violations, and detailed audit timelines.
 * Strictly scoped to the assessments authored by the logged-in educator.
 */
export default function TeacherSubmissionsView({ currentTeacher }) {
  const [submissions, setSubmissions] = useState(() => getSubmissionsForTeacher(currentTeacher));
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [retakeGrantedMap, setRetakeGrantedMap] = useState({});
  const [retakeToast, setRetakeToast] = useState(null);

  const handleAllowRetake = (sub) => {
    allowStudentRetake(sub.testId, sub.studentEmail || sub.studentId);
    setRetakeGrantedMap((prev) => ({ ...prev, [sub.id]: true }));
    setRetakeToast(`Retake granted for ${sub.studentName || 'candidate'} on "${sub.testTitle}". Candidate can now retake this exam.`);
    setTimeout(() => setRetakeToast(null), 3500);
  };

  useEffect(() => {
    const handleUpdate = () => {
      setSubmissions(getSubmissionsForTeacher(currentTeacher));
    };
    handleUpdate();
    window.addEventListener('examai_submissions_updated', handleUpdate);
    window.addEventListener('examai_student_test_completed', handleUpdate);
    window.addEventListener('examai_submission_recorded', handleUpdate);
    window.addEventListener('storage', handleUpdate);
    return () => {
      window.removeEventListener('examai_submissions_updated', handleUpdate);
      window.removeEventListener('examai_student_test_completed', handleUpdate);
      window.removeEventListener('examai_submission_recorded', handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, [currentTeacher]);

  const handleExportCsv = () => {
    const escapeCell = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const rows = [
      ['Student', 'Email', 'Exam Title', 'Code', 'Score', 'Total Marks', 'Percentage', 'Integrity Score', 'Submitted At'],
      ...submissions.map((s) => [
        s.studentName || 'Student',
        s.studentEmail || '',
        s.testTitle || '',
        s.testCode || '',
        s.score ?? 0,
        s.totalMarks ?? 0,
        `${s.percentage ?? 0}%`,
        `${s.proctoring?.integrityScore ?? 100}%`,
        s.submittedAt || '',
      ]),
    ];
    const csvContent = rows.map((row) => row.map(escapeCell).join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `assessment_submissions_${Date.now()}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const filtered = submissions.filter((s) => {
    const term = searchTerm.toLowerCase();
    return (
      (s.studentName && s.studentName.toLowerCase().includes(term)) ||
      (s.studentEmail && s.studentEmail.toLowerCase().includes(term)) ||
      (s.testTitle && s.testTitle.toLowerCase().includes(term)) ||
      (s.testCode && s.testCode.toLowerCase().includes(term))
    );
  });

  // Calculate 4 Overview Metrics
  const totalSubmissions = submissions.length;
  const avgScore =
    totalSubmissions > 0
      ? Math.round(submissions.reduce((acc, s) => acc + (s.percentage || 0), 0) / totalSubmissions)
      : 0;
  const highestScore =
    totalSubmissions > 0 ? Math.max(...submissions.map((s) => s.percentage || 0)) : 0;
  const lowestScore =
    totalSubmissions > 0 ? Math.min(...submissions.map((s) => s.percentage || 0)) : 0;
  const flaggedCount = submissions.filter((s) => {
    const score = s.proctoring?.integrityScore;
    return score !== undefined ? score < 80 : false;
  }).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Retake Toast Banner */}
      {retakeToast && (
        <div className="tp-sub-toast">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
            <Check size={15} /> {retakeToast}
          </span>
          <button
            type="button"
            onClick={() => setRetakeToast(null)}
            style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', display: 'inline-flex' }}
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* Top Header & Action Buttons */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <span className="ck-app-eyebrow" style={{ marginBottom: '4px' }}>
            <span
              style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                backgroundColor: 'var(--tp-green-primary)',
              }}
            />
            LIVE AUDIT REGISTRY
          </span>

          <h1 style={{ margin: 0, fontSize: '1.75rem', color: 'var(--tp-text-primary)' }}>
            Assessment Submissions &amp; Proctoring Results
          </h1>
          <p style={{ margin: '4px 0 0', fontSize: '0.84375rem', color: 'var(--tp-text-muted)' }}>
            Status and scores update live. Suspicion scores are for educator review only and never affect marks.
          </p>
        </div>

        <button
          type="button"
          className="teacher-btn-secondary"
          onClick={handleExportCsv}
          disabled={submissions.length === 0}
          style={{ fontSize: '0.8125rem', padding: '0.52rem 1rem', opacity: submissions.length === 0 ? 0.55 : 1 }}
        >
          <Download size={14} />
          <span>Export CSV</span>
        </button>
      </div>

      {/* 4 Overview Metric Cards */}
      <div className="tp-dash-metrics-grid">
        <div className="teacher-card tp-dash-metric">
          <div className="tp-dash-metric-top">
            <span className="tp-dash-metric-label">Submitted</span>
            <span className="tp-dash-metric-icon is-emerald">
              <Users size={15} />
            </span>
          </div>
          <div className="tp-dash-metric-value" style={{ color: 'var(--tp-text-primary)' }}>
            {totalSubmissions}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--tp-text-muted)' }}>
            Verified assessments completed
          </div>
        </div>

        <div className="teacher-card tp-dash-metric">
          <div className="tp-dash-metric-top">
            <span className="tp-dash-metric-label">Average Score</span>
            <span className="tp-dash-metric-icon is-teal">
              <Clock size={15} />
            </span>
          </div>
          <div className="tp-dash-metric-value" style={{ color: 'var(--tp-text-primary)' }}>
            {totalSubmissions > 0 ? `${avgScore}%` : '—'}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--tp-text-muted)' }}>
            Mean cohort performance
          </div>
        </div>

        <div className="teacher-card tp-dash-metric">
          <div className="tp-dash-metric-top">
            <span className="tp-dash-metric-label">Highest Score</span>
            <span className="tp-dash-metric-icon is-trust">
              <Award size={15} />
            </span>
          </div>
          <div className="tp-dash-metric-value" style={{ color: '#10B981' }}>
            {totalSubmissions > 0 ? `${highestScore}%` : '—'}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--tp-text-muted)' }}>
            Lowest: {totalSubmissions > 0 ? `${lowestScore}%` : '—'}
          </div>
        </div>

        <div className="teacher-card tp-dash-metric">
          <div className="tp-dash-metric-top">
            <span className="tp-dash-metric-label">Flagged Sessions</span>
            <span className="tp-dash-metric-icon" style={{ backgroundColor: flaggedCount > 0 ? 'rgba(220, 38, 38, 0.14)' : 'rgba(16, 185, 129, 0.14)', color: flaggedCount > 0 ? '#EF4444' : '#10B981' }}>
              {flaggedCount > 0 ? <ShieldAlert size={15} /> : <ShieldCheck size={15} />}
            </span>
          </div>
          <div className="tp-dash-metric-value" style={{ color: flaggedCount > 0 ? '#EF4444' : '#10B981' }}>
            {flaggedCount}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--tp-text-muted)' }}>
            {flaggedCount > 0 ? `${flaggedCount} awaiting audit review` : 'All sessions verified clean'}
          </div>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 700, color: 'var(--tp-text-primary)' }}>
          Candidate Attempts
        </h3>

        <div style={{ width: '100%', maxWidth: '320px' }}>
          <input
            type="text"
            className="teacher-input"
            placeholder="Search student, test code, email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Submissions Table */}
      {filtered.length === 0 ? (
        <div className="teacher-card" style={{ textAlign: 'center', padding: '3.5rem 1.5rem' }}>
          <div
            className="tp-dash-metric-icon is-emerald"
            style={{ width: '48px', height: '48px', borderRadius: '12px', margin: '0 auto 12px' }}
          >
            <ClipboardCheck size={22} />
          </div>
          <h3 style={{ margin: '0 0 6px', fontSize: '1.1rem', color: 'var(--tp-text-primary)' }}>
            No Exam Submissions Found
          </h3>
          <p style={{ margin: 0, fontSize: '0.84375rem', color: 'var(--tp-text-muted)', maxWidth: '420px', marginInline: 'auto' }}>
            When students complete active examinations, their scorecards and AI proctoring reports appear here automatically.
          </p>
        </div>
      ) : (
        <div className="teacher-card" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.84375rem' }}>
              <thead>
                <tr style={{ backgroundColor: 'var(--tp-surface-hover)', borderBottom: '1px solid var(--tp-border)' }}>
                  <th style={{ padding: '0.85rem 1.25rem', color: 'var(--tp-text-muted)', fontSize: '0.72rem', letterSpacing: '0.06em' }}>STUDENT</th>
                  <th style={{ padding: '0.85rem 1.25rem', color: 'var(--tp-text-muted)', fontSize: '0.72rem', letterSpacing: '0.06em' }}>STATUS</th>
                  <th style={{ padding: '0.85rem 1.25rem', color: 'var(--tp-text-muted)', fontSize: '0.72rem', letterSpacing: '0.06em' }}>SCORE</th>
                  <th style={{ padding: '0.85rem 1.25rem', color: 'var(--tp-text-muted)', fontSize: '0.72rem', letterSpacing: '0.06em' }}>INTEGRITY</th>
                  <th style={{ padding: '0.85rem 1.25rem', color: 'var(--tp-text-muted)', fontSize: '0.72rem', letterSpacing: '0.06em' }}>SUBMITTED</th>
                  <th style={{ padding: '0.85rem 1.25rem', color: 'var(--tp-text-muted)', fontSize: '0.72rem', letterSpacing: '0.06em' }}>TIME</th>
                  <th style={{ padding: '0.85rem 1.25rem', color: 'var(--tp-text-muted)', fontSize: '0.72rem', letterSpacing: '0.06em', textAlign: 'right' }}>ACTION</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((sub) => {
                  const proctoring = sub.proctoring || {};
                  const integrityScore = proctoring.integrityScore !== undefined ? proctoring.integrityScore : 100;
                  const isClean = integrityScore >= 80;
                  const totalIncidents = proctoring.incidentTimeline?.length || 0;
                  const retakeGranted = Boolean(retakeGrantedMap[sub.id]);

                  return (
                    <tr key={sub.id} className="tp-dash-tr">
                      {/* Student info */}
                      <td style={{ padding: '0.9rem 1.25rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <div className="tp-avatar-emerald">
                            {(sub.studentName || 'ST').slice(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <div style={{ fontWeight: 600, color: 'var(--tp-text-primary)' }}>
                              {sub.studentName || 'Student'}
                            </div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--tp-text-muted)' }}>
                              {sub.studentEmail}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Status */}
                      <td style={{ padding: '0.9rem 1.25rem' }}>
                        <span className="tp-pill-badge is-clean">
                          <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: 'currentColor' }} />
                          Completed
                        </span>
                      </td>

                      {/* Score */}
                      <td style={{ padding: '0.9rem 1.25rem', fontVariantNumeric: 'tabular-nums' }}>
                        <div style={{ fontWeight: 700, fontSize: '0.92rem', color: sub.percentage >= 40 ? '#10B981' : '#EF4444' }}>
                          {sub.score} / {sub.totalMarks} ({sub.percentage}%)
                        </div>
                        <span style={{ fontSize: '0.72rem', color: 'var(--tp-text-muted)' }}>
                          {sub.testTitle} ({sub.testCode})
                        </span>
                      </td>

                      {/* Integrity Score */}
                      <td style={{ padding: '0.9rem 1.25rem' }}>
                        <span className={`tp-pill-badge ${isClean ? 'is-clean' : 'is-warn'}`}>
                          {isClean ? <Check size={12} /> : <ShieldAlert size={12} />}
                          {integrityScore}% {isClean ? 'Clean' : 'Suspicious'}
                        </span>
                        {totalIncidents > 0 && (
                          <div style={{ fontSize: '0.7rem', color: 'var(--tp-text-muted)', marginTop: '3px' }}>
                            {totalIncidents} proctoring event{totalIncidents > 1 ? 's' : ''}
                          </div>
                        )}
                      </td>

                      {/* Submitted */}
                      <td style={{ padding: '0.9rem 1.25rem', color: 'var(--tp-text-muted)', fontSize: '0.78rem' }}>
                        {sub.timestampDisplay || 'Just now'}
                      </td>

                      {/* Time taken */}
                      <td style={{ padding: '0.9rem 1.25rem', color: 'var(--tp-text-muted)', fontSize: '0.78rem', fontVariantNumeric: 'tabular-nums' }}>
                        {sub.timeTakenDisplay || '15 mins'}
                      </td>

                      {/* Action */}
                      <td style={{ padding: '0.9rem 1.25rem', textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '6px', alignItems: 'center' }}>
                          <button
                            type="button"
                            className="teacher-btn-secondary"
                            style={{
                              padding: '0.4rem 0.75rem',
                              fontSize: '0.75rem',
                              color: retakeGranted ? 'var(--tp-green-text)' : undefined,
                              borderColor: retakeGranted ? 'var(--tp-green-border)' : undefined,
                              backgroundColor: retakeGranted ? 'var(--tp-green-light)' : undefined,
                            }}
                            onClick={() => handleAllowRetake(sub)}
                            title="Permit this candidate to take this exam again"
                          >
                            {retakeGranted ? <Check size={12} /> : <RotateCcw size={12} />}
                            <span>{retakeGranted ? 'Retake Granted' : 'Allow Retake'}</span>
                          </button>
                          <button
                            type="button"
                            className="teacher-btn-primary"
                            style={{
                              width: 'auto',
                              padding: '0.42rem 0.85rem',
                              fontSize: '0.76rem',
                            }}
                            onClick={() => setSelectedSubmission(sub)}
                          >
                            <span>Review Attempt</span>
                            <ArrowRight size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Proctoring Audit Detail Modal */}
      {selectedSubmission && (
        <TeacherSubmissionReportModal
          submission={selectedSubmission}
          onClose={() => setSelectedSubmission(null)}
          onSubmissionUpdated={(updatedSub) => {
            setSelectedSubmission(updatedSub);
            setSubmissions(getSubmissionsForTeacher(currentTeacher));
          }}
        />
      )}
    </div>
  );
}
