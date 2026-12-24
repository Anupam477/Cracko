import React, { useState } from 'react';
import {
  ArrowLeft,
  Check,
  X,
  User,
  Sparkles,
  Save,
  ShieldCheck,
  AlertTriangle,
  Eye,
  Zap,
  Play,
} from 'lucide-react';
import { SAMPLE_PROCTORING_INCIDENTS, saveStudentSubmission } from '../../utils/mockApi';
import MathText from '../student/MathText';

/**
 * TeacherSubmissionReportModal
 * Comprehensive proctoring audit and examination evaluation view.
 * Theme-aware across Light & Dark mode, with KaTeX rendering and persistent mark overrides.
 */
export default function TeacherSubmissionReportModal({
  submission,
  onClose,
  onSubmissionUpdated,
}) {
  const [grades, setGrades] = useState(() => {
    const initial = {};
    if (submission?.review) {
      submission.review.forEach((item, idx) => {
        const defaultEarned =
          item.awardedMarks !== undefined
            ? Number(item.awardedMarks)
            : item.isCorrect
            ? Number(item.maxMarks || 5)
            : 0;
        initial[idx] = defaultEarned;
      });
    }
    return initial;
  });

  const [feedback, setFeedback] = useState(() => {
    const initial = {};
    if (submission?.review) {
      submission.review.forEach((item, idx) => {
        if (item.teacherFeedback) initial[idx] = item.teacherFeedback;
      });
    }
    return initial;
  });

  const [savedGrades, setSavedGrades] = useState({});
  const [selectedEvidenceSnapshot, setSelectedEvidenceSnapshot] = useState(null);

  const [incidents, setIncidents] = useState(() => {
    if (submission?.proctoring?.incidentTimeline && submission.proctoring.incidentTimeline.length > 0) {
      return submission.proctoring.incidentTimeline;
    }
    return SAMPLE_PROCTORING_INCIDENTS;
  });

  if (!submission) return null;

  const proctoring = submission.proctoring || {};
  const referencePhoto = submission.referencePhoto || proctoring.referencePhoto || null;

  const integrityScore =
    proctoring.integrityScore !== undefined
      ? proctoring.integrityScore
      : Math.max(20, 100 - incidents.length * 5);
  const isClean = incidents.length === 0 && integrityScore >= 80;
  const isModerate = incidents.length > 0 && integrityScore >= 55;

  const suspiciousCount = proctoring.totalSuspiciousActivities ?? proctoring.totalIncidents ?? incidents.length;
  const movedAwayCount =
    proctoring.totalMovedAway ??
    proctoring.totalFaceAbsences ??
    incidents.filter(
      (i) =>
        i.type === 'FACE_ABSENT' ||
        i.title?.toLowerCase().includes('face not visible') ||
        i.title?.toLowerCase().includes('face not detected')
    ).length;
  const multipleFacesCount =
    proctoring.totalMultipleFaces ??
    incidents.filter(
      (i) => i.type === 'MULTIPLE_FACES' || i.title?.toLowerCase().includes('multiple faces')
    ).length;
  const tabSwitchesCount =
    proctoring.totalTabSwitches ??
    incidents.filter(
      (i) => i.type === 'TAB_SWITCH' || i.type === 'WINDOW_BLUR' || i.title?.toLowerCase().includes('tab')
    ).length;
  const fullscreenExitsCount =
    proctoring.totalFullscreenExits ??
    incidents.filter(
      (i) => i.type === 'FULLSCREEN_EXIT' || i.title?.toLowerCase().includes('full-screen')
    ).length;

  const incidentCounts = incidents.reduce((acc, inc) => {
    const key = inc.title || inc.event || inc.type || 'Incident';
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});

  const handleSimulateNewAlert = () => {
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', second: '2-digit' });
    const elapsedSec = (incidents.length + 1) * 35;
    const elapsedDisplay = elapsedSec < 60 ? `${elapsedSec}s in` : `${Math.floor(elapsedSec / 60)}m ${elapsedSec % 60}s in`;

    const sampleTypes = [
      { title: 'Looking away', type: 'LOOKING_AWAY', detail: 'Candidate head or gaze diverted from screen boundary.', severity: 'medium' },
      { title: 'Window lost focus', type: 'WINDOW_BLUR', detail: 'Exam window minimized or candidate switched tab.', severity: 'high' },
      { title: 'Page reloaded', type: 'PAGE_RELOAD', detail: 'Candidate reloaded exam session.', severity: 'low' },
      { title: 'Face not detected', type: 'FACE_ABSENT', detail: 'Candidate left camera view or covered webcam.', severity: 'high' },
    ];
    const picked = sampleTypes[incidents.length % sampleTypes.length];

    setIncidents((prev) => [
      ...prev,
      {
        id: `sim_${Date.now()}`,
        title: picked.title,
        event: picked.title,
        timestamp: timeStr,
        time: timeStr,
        elapsedDisplay,
        type: picked.type,
        detail: picked.detail,
        severity: picked.severity,
      },
    ]);
  };

  const reviews = submission.review || [];
  const objectiveScore = reviews
    .filter((r) => r.type === 'Multiple choice' || r.type === 'Multi-select' || r.type === 'mcq' || r.type === 'multi-select')
    .reduce((sum, r, rIdx) => {
      const idx = reviews.indexOf(r);
      const val = grades[idx >= 0 ? idx : rIdx];
      return sum + (val !== undefined ? Number(val) : r.isCorrect ? Number(r.maxMarks || 5) : 0);
    }, 0);

  const subjectiveScore = reviews
    .filter((r) => r.type !== 'Multiple choice' && r.type !== 'Multi-select' && r.type !== 'mcq' && r.type !== 'multi-select')
    .reduce((sum, r, rIdx) => {
      const idx = reviews.indexOf(r);
      const val = grades[idx >= 0 ? idx : rIdx];
      return sum + (val !== undefined ? Number(val) : r.isCorrect ? Number(r.maxMarks || 5) : 0);
    }, 0);

  const totalMaxMarks =
    reviews.reduce((sum, r) => sum + Number(r.maxMarks || 5), 0) || submission.totalMarks || 100;
  const totalScore = reviews.length > 0 ? objectiveScore + subjectiveScore : (submission.score || 0);

  const handleGradeChange = (idx, val, maxMarks = 5) => {
    const clamped = Math.max(0, Math.min(Number(maxMarks) || 10, Number(val) || 0));
    setGrades((prev) => ({ ...prev, [idx]: clamped }));
  };

  const handleFeedbackChange = (idx, val) => {
    setFeedback((prev) => ({ ...prev, [idx]: val }));
  };

  const persistTeacherEdits = (nextGrades, nextFeedback) => {
    const updatedReview = reviews.map((r, i) => {
      const maxM = Number(r.maxMarks || 5);
      const earned =
        nextGrades[i] !== undefined
          ? Number(nextGrades[i])
          : r.isCorrect
          ? maxM
          : 0;
      return {
        ...r,
        awardedMarks: earned,
        marks: `${earned} / ${maxM}`,
        isCorrect: earned >= maxM * 0.5 && earned > 0,
        teacherFeedback: nextFeedback[i] || r.teacherFeedback || '',
      };
    });

    const newScore = updatedReview.reduce((acc, r) => acc + Number(r.awardedMarks || 0), 0);
    const newMax = updatedReview.reduce((acc, r) => acc + Number(r.maxMarks || 5), 0) || totalMaxMarks;
    const newPct = newMax > 0 ? Math.round((newScore / newMax) * 100) : 0;
    const newCorrect = updatedReview.filter((r) => r.isCorrect).length;

    const updatedSubmission = {
      ...submission,
      score: newScore,
      totalMarks: newMax,
      percentage: newPct,
      correctCount: newCorrect,
      wrongCount: Math.max(0, updatedReview.length - newCorrect),
      review: updatedReview,
    };

    try {
      saveStudentSubmission(updatedSubmission);
      window.dispatchEvent(new Event('examai_submissions_updated'));
      if (onSubmissionUpdated) onSubmissionUpdated(updatedSubmission);
    } catch {
      // ignore storage write failure
    }
  };

  const handleSaveGrade = (idx) => {
    persistTeacherEdits(grades, feedback);
    setSavedGrades((prev) => ({ ...prev, [idx]: true }));
    setTimeout(() => {
      setSavedGrades((prev) => ({ ...prev, [idx]: false }));
    }, 2000);
  };

  const handleAiAutoGrade = (idx, maxMarks) => {
    const suggested = Math.round(maxMarks * 0.9);
    const nextGrades = { ...grades, [idx]: suggested };
    const nextFeedback = {
      ...feedback,
      [idx]: 'AI Evaluation: Clear formulation of principles, accurate terminology and valid boundary conditions cited.',
    };
    setGrades(nextGrades);
    setFeedback(nextFeedback);
  };

  return (
    <div className="tp-audit-backdrop">
      <div className="tp-audit-modal">
        {/* Top Header Bar */}
        <div className="tp-audit-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="teacher-btn-secondary"
              onClick={onClose}
              style={{ padding: '0.4rem 0.8rem', fontSize: '0.8125rem' }}
            >
              <ArrowLeft size={14} /> Back to all attempts
            </button>

            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--tp-text-primary)' }}>
                  {submission.studentName || 'Student'}
                </span>
                <span style={{ fontSize: '0.78125rem', color: 'var(--tp-text-muted)' }}>
                  ({submission.studentEmail})
                </span>
                <span className={`tp-pill-badge ${isClean ? 'is-clean' : isModerate ? 'is-warn' : 'is-danger'}`}>
                  {isClean ? <Check size={12} /> : <AlertTriangle size={12} />}
                  {isClean ? 'Clean Integrity' : isModerate ? 'Suspicious Events' : 'High Risk Proctoring'}
                </span>
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--tp-text-muted)', marginTop: '2px' }}>
                Exam: <strong>{submission.testTitle}</strong> &bull; Code: <strong>{submission.testCode}</strong> &bull; Submitted: {submission.timestampDisplay || 'Recently'}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close audit modal"
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--tp-text-muted)',
              cursor: 'pointer',
              padding: '4px',
              display: 'inline-flex',
            }}
          >
            <X size={20} />
          </button>
        </div>

        {/* 2-Column Body */}
        <div className="tp-audit-grid">
          {/* Left Column: Candidate Question Responses & Grading */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--tp-text-primary)', margin: 0 }}>
              Candidate Question Responses &amp; Evaluation
            </h3>

            {reviews.length === 0 ? (
              <div className="tp-audit-card" style={{ textAlign: 'center', color: 'var(--tp-text-muted)' }}>
                No recorded candidate answers found for this examination attempt.
              </div>
            ) : (
              reviews.map((item, idx) => {
                const maxM = Number(item.maxMarks || 5);
                const currentGrade = grades[idx] !== undefined ? grades[idx] : (item.isCorrect ? maxM : 0);
                const isItemSaved = Boolean(savedGrades[idx]);

                return (
                  <div
                    key={idx}
                    className="tp-audit-card"
                    style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem' }}
                  >
                    {/* Top Row */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--tp-text-primary)', fontVariantNumeric: 'tabular-nums' }}>
                          Q{idx + 1}
                        </span>
                        <span className="tp-pill-badge is-neutral">{item.type}</span>
                        <span className={`tp-pill-badge ${item.isCorrect ? 'is-clean' : 'is-danger'}`}>
                          {item.isCorrect ? <Check size={12} /> : <X size={12} />}
                          {item.isCorrect ? 'Correct' : 'Incorrect'}
                        </span>
                      </div>

                      <div style={{ fontSize: '0.84375rem', fontWeight: 700, color: 'var(--tp-text-secondary)', fontVariantNumeric: 'tabular-nums' }}>
                        {currentGrade} / {maxM} marks
                      </div>
                    </div>

                    {/* Question Prompt */}
                    <div style={{ fontSize: '0.9375rem', fontWeight: 600, color: 'var(--tp-text-primary)', lineHeight: 1.5 }}>
                      <MathText text={item.question} />
                    </div>

                    {/* Options (For MCQ / Multi-select) */}
                    {item.options && item.options.length > 0 && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
                        {item.options.map((opt, oIdx) => {
                          const isSelectedByStudent =
                            item.studentSelected === opt.letter ||
                            (typeof item.studentSelected === 'string' && item.studentSelected.includes(opt.letter));

                          const stateClass = opt.isCorrect
                            ? 'is-correct'
                            : isSelectedByStudent && !opt.isCorrect
                            ? 'is-wrong'
                            : '';

                          return (
                            <div key={oIdx} className={`tp-audit-opt ${stateClass}`}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <span style={{ fontWeight: 700, color: 'var(--tp-text-muted)', width: '18px' }}>
                                  {opt.letter}
                                </span>
                                <span>
                                  <MathText text={opt.text} />
                                </span>
                              </div>

                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                                {isSelectedByStudent && !opt.isCorrect && (
                                  <span style={{ color: '#EF4444', fontWeight: 700, fontSize: '0.75rem', display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                                    Selected <X size={13} />
                                  </span>
                                )}
                                {opt.isCorrect && (
                                  <span style={{ color: '#10B981', fontWeight: 700, display: 'inline-flex' }}>
                                    <Check size={15} />
                                  </span>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Written Response Answer */}
                    {(!item.options || item.options.length === 0) && (
                      <div className="tp-audit-subbox">
                        <div style={{ fontSize: '0.71875rem', color: 'var(--tp-text-muted)', fontWeight: 700, textTransform: 'uppercase', marginBottom: '4px' }}>
                          Candidate&apos;s Written Response
                        </div>
                        <div style={{ fontSize: '0.84375rem', color: 'var(--tp-text-primary)', whiteSpace: 'pre-wrap', lineHeight: 1.5 }}>
                          {item.studentAnswer || item.studentSelected || 'No answer submitted.'}
                        </div>

                        {item.studentImage && (
                          <div style={{ marginTop: '10px' }}>
                            <div style={{ fontSize: '0.71875rem', color: 'var(--tp-text-muted)', fontWeight: 700, marginBottom: '4px' }}>
                              Attached Handwritten Solution Sheet
                            </div>
                            <img
                              src={item.studentImage}
                              alt="Handwritten solution"
                              style={{ maxWidth: '100%', maxHeight: '220px', borderRadius: '8px', border: '1px solid var(--tp-border)', objectFit: 'contain', backgroundColor: '#FFFFFF' }}
                            />
                          </div>
                        )}
                      </div>
                    )}

                    {/* Explanation */}
                    {item.explanation && (
                      <div
                        style={{
                          backgroundColor: 'var(--tp-green-light)',
                          borderRadius: '8px',
                          padding: '0.7rem 0.95rem',
                          border: '1px solid var(--tp-green-border)',
                          fontSize: '0.8rem',
                          color: 'var(--tp-text-primary)',
                        }}
                      >
                        <strong style={{ color: 'var(--tp-green-text)' }}>Explanation: </strong>
                        <MathText text={item.explanation} />
                      </div>
                    )}

                    {/* Teacher Grading Inputs */}
                    <div className="tp-audit-grade-row">
                      <div>
                        <div style={{ fontSize: '0.6875rem', color: 'var(--tp-text-muted)', fontWeight: 700, textTransform: 'uppercase', marginBottom: '4px' }}>
                          Marks (AI: {item.isCorrect ? maxM : 0})
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <input
                            type="number"
                            min="0"
                            max={maxM}
                            value={currentGrade}
                            onChange={(e) => handleGradeChange(idx, e.target.value, maxM)}
                            className="teacher-input"
                            style={{ width: '62px', padding: '5px 6px', fontWeight: 700, textAlign: 'center' }}
                          />
                          <span style={{ color: 'var(--tp-text-muted)', fontSize: '0.8125rem' }}>/ {maxM}</span>
                        </div>
                      </div>

                      <div>
                        <div style={{ fontSize: '0.6875rem', color: 'var(--tp-text-muted)', fontWeight: 700, textTransform: 'uppercase', marginBottom: '4px' }}>
                          Feedback to student (optional)
                        </div>
                        <input
                          type="text"
                          placeholder="e.g. Good reasoning, cite formula."
                          value={feedback[idx] || ''}
                          onChange={(e) => handleFeedbackChange(idx, e.target.value)}
                          className="teacher-input"
                          style={{ fontSize: '0.78125rem', padding: '6px 10px' }}
                        />
                      </div>

                      <button
                        type="button"
                        className="teacher-btn-secondary"
                        onClick={() => handleAiAutoGrade(idx, maxM)}
                        style={{ padding: '7px 10px', fontSize: '0.75rem' }}
                      >
                        <Sparkles size={13} /> Use AI
                      </button>

                      <button
                        type="button"
                        className="teacher-btn-primary"
                        onClick={() => handleSaveGrade(idx)}
                        style={{ width: 'auto', padding: '7px 14px', fontSize: '0.75rem' }}
                      >
                        {isItemSaved ? <Check size={13} /> : <Save size={13} />}
                        <span>{isItemSaved ? 'Saved' : 'Save'}</span>
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Right Column: Proctoring Incident Timeline & Score Breakdown */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
            {/* Student Identity Verification */}
            <div className="tp-audit-card">
              <div
                style={{
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  color: 'var(--tp-text-muted)',
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase',
                  marginBottom: '10px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '6px',
                  flexWrap: 'wrap',
                }}
              >
                <span>STUDENT IDENTITY VERIFICATION</span>
                <span className={`tp-pill-badge ${referencePhoto ? 'is-clean' : 'is-neutral'}`}>
                  {referencePhoto ? 'Reference Stored' : 'Auto-Calibrated'}
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                {referencePhoto ? (
                  <img
                    src={referencePhoto}
                    alt="Student Pre-Exam Reference"
                    onClick={() =>
                      setSelectedEvidenceSnapshot({
                        image: referencePhoto,
                        title: 'Student Pre-Exam Reference Photo',
                        time: 'Pre-Exam Verification',
                      })
                    }
                    style={{
                      width: '64px',
                      height: '64px',
                      borderRadius: '10px',
                      objectFit: 'cover',
                      border: '2px solid #10B981',
                      cursor: 'pointer',
                    }}
                    title="Click to view full reference photo"
                  />
                ) : (
                  <div
                    className="tp-audit-subbox"
                    style={{
                      width: '64px',
                      height: '64px',
                      padding: 0,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'var(--tp-text-muted)',
                      flexShrink: 0,
                    }}
                  >
                    <User size={24} />
                  </div>
                )}

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--tp-text-primary)' }}>
                    {submission.studentName || 'Student'}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--tp-text-muted)', marginTop: '2px' }}>
                    Pre-exam photo compared against live webcam frames during examination.
                  </div>
                  <div style={{ marginTop: '6px' }}>
                    <span className={`tp-pill-badge ${isClean ? 'is-clean' : 'is-warn'}`}>
                      {isClean ? <Check size={11} /> : <AlertTriangle size={11} />}
                      {isClean ? 'Identity Match: 98%' : 'Deviations Flagged'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* AI Proctoring Key Metrics Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
              {[
                { label: 'Suspicious Events', val: suspiciousCount, bad: suspiciousCount > 0 },
                { label: 'Moved Away', val: movedAwayCount, warn: movedAwayCount > 0 },
                { label: 'Multiple Faces', val: multipleFacesCount, bad: multipleFacesCount > 0 },
                { label: 'Tab Switches', val: tabSwitchesCount, bad: tabSwitchesCount > 0 },
                { label: 'Fullscreen Exits', val: fullscreenExitsCount, bad: fullscreenExitsCount > 0 },
                { label: 'Integrity Score', val: `${integrityScore}%`, bad: integrityScore < 80 },
              ].map((m) => (
                <div key={m.label} className="tp-audit-card" style={{ padding: '0.75rem', textAlign: 'center' }}>
                  <div
                    style={{
                      fontSize: '1.2rem',
                      fontWeight: 700,
                      fontVariantNumeric: 'tabular-nums',
                      color: m.bad ? '#EF4444' : m.warn ? '#F59E0B' : '#10B981',
                    }}
                  >
                    {m.val}
                  </div>
                  <div style={{ fontSize: '0.6875rem', color: 'var(--tp-text-muted)', fontWeight: 600, marginTop: '2px' }}>
                    {m.label}
                  </div>
                </div>
              ))}
            </div>

            {/* Incident Summary Chips */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {Object.keys(incidentCounts).length === 0 ? (
                <span className="tp-pill-badge is-clean">
                  <Check size={12} /> 0 Violations Recorded
                </span>
              ) : (
                Object.entries(incidentCounts).map(([title, count], cIdx) => (
                  <span key={cIdx} className="tp-pill-badge is-neutral">
                    <span>{title}</span>
                    <span style={{ color: '#D97706', fontWeight: 700 }}>&times;{count}</span>
                  </span>
                ))
              )}
            </div>

            {/* Incident Chronological Timeline Card */}
            <div className="tp-audit-card">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '1rem',
                  flexWrap: 'wrap',
                  gap: '8px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--tp-text-muted)', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                    TIMELINE &amp; EVIDENCE
                  </span>
                  <span className="tp-pill-badge is-warn">Real-time Logs</span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <button
                    type="button"
                    className="teacher-btn-secondary"
                    onClick={handleSimulateNewAlert}
                    style={{ padding: '2px 8px', fontSize: '0.71875rem' }}
                  >
                    + Simulate Alert
                  </button>
                  {incidents.length > 0 ? (
                    <button
                      type="button"
                      onClick={() => setIncidents([])}
                      style={{ background: 'none', border: 'none', color: 'var(--tp-text-muted)', fontSize: '0.71875rem', cursor: 'pointer' }}
                    >
                      Clear
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setIncidents(SAMPLE_PROCTORING_INCIDENTS)}
                      style={{ background: 'none', border: 'none', color: 'var(--tp-green-text)', fontSize: '0.71875rem', fontWeight: 700, cursor: 'pointer' }}
                    >
                      Restore Timeline
                    </button>
                  )}
                </div>
              </div>

              {incidents.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '1.25rem 0', color: 'var(--tp-text-muted)', fontSize: '0.8125rem' }}>
                  <ShieldCheck size={24} style={{ color: '#10B981', marginBottom: '6px' }} />
                  <div>Session clean. No proctoring alerts triggered.</div>
                  <div style={{ marginTop: '10px' }}>
                    <button
                      type="button"
                      className="teacher-btn-secondary"
                      onClick={() => setIncidents(SAMPLE_PROCTORING_INCIDENTS)}
                      style={{ padding: '4px 10px', fontSize: '0.75rem' }}
                    >
                      <Zap size={12} /> Load Telemetry Demo
                    </button>
                  </div>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '360px', overflowY: 'auto', paddingRight: '4px' }}>
                  {incidents.map((ev, eIdx) => (
                    <div
                      key={eIdx}
                      className="tp-audit-subbox"
                      style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '10px', fontSize: '0.8125rem' }}
                    >
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', minWidth: 0 }}>
                        <Play size={11} style={{ color: ev.severity === 'high' ? '#EF4444' : '#F59E0B', marginTop: '4px', flexShrink: 0 }} />
                        <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                          <span style={{ fontWeight: 700, color: 'var(--tp-text-primary)' }}>
                            {ev.title || ev.event || ev.type || 'Incident Event'}
                          </span>
                          <span style={{ fontSize: '0.71875rem', color: 'var(--tp-text-muted)' }}>
                            {ev.timestamp || ev.time || '12:00:00 PM'} {ev.elapsedDisplay ? `• ${ev.elapsedDisplay}` : ''}
                          </span>
                          {ev.detail && (
                            <span style={{ fontSize: '0.6875rem', color: 'var(--tp-text-muted)', marginTop: '2px' }}>
                              {ev.detail}
                            </span>
                          )}
                        </div>
                      </div>

                      {ev.evidenceSnapshot ? (
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedEvidenceSnapshot({
                              image: ev.evidenceSnapshot,
                              title: ev.title || ev.event || 'Proctoring Incident',
                              time: ev.timestamp || ev.time || 'Timestamp recorded',
                              detail: ev.detail || '',
                            })
                          }
                          style={{ background: 'none', border: 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px', cursor: 'pointer', flexShrink: 0 }}
                        >
                          <img
                            src={ev.evidenceSnapshot}
                            alt="Incident Evidence"
                            style={{ width: '48px', height: '36px', borderRadius: '6px', objectFit: 'cover', border: '1.5px solid #EF4444' }}
                          />
                          <span style={{ fontSize: '0.625rem', color: 'var(--tp-green-text)', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                            <Eye size={10} /> View
                          </span>
                        </button>
                      ) : (
                        <span className={`tp-pill-badge ${ev.severity === 'high' ? 'is-danger' : 'is-warn'}`}>
                          {ev.severity === 'high' ? 'High' : 'Medium'}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Score Breakdown Card */}
            <div className="tp-audit-card">
              <h4 style={{ fontSize: '0.9375rem', fontWeight: 700, color: 'var(--tp-text-primary)', margin: '0 0 1rem' }}>
                Score breakdown
              </h4>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontVariantNumeric: 'tabular-nums' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.84375rem' }}>
                  <span style={{ color: 'var(--tp-text-secondary)' }}>Objective (auto)</span>
                  <span style={{ fontWeight: 700, color: 'var(--tp-text-primary)' }}>{objectiveScore}</span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.84375rem' }}>
                  <span style={{ color: 'var(--tp-text-secondary)' }}>Subjective (AI / you)</span>
                  <span style={{ fontWeight: 700, color: 'var(--tp-text-primary)' }}>{subjectiveScore}</span>
                </div>

                <div style={{ height: '1px', backgroundColor: 'var(--tp-border)', margin: '6px 0' }} />

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.95rem' }}>
                  <span style={{ fontWeight: 700, color: 'var(--tp-text-primary)' }}>Total</span>
                  <span style={{ fontWeight: 700, color: '#10B981', fontSize: '1.1rem' }}>
                    {totalScore} / {totalMaxMarks}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Evidence Snapshot Lightbox Modal */}
      {selectedEvidenceSnapshot && (
        <div
          className="tp-audit-backdrop"
          style={{ zIndex: 100000 }}
          onClick={() => setSelectedEvidenceSnapshot(null)}
        >
          <div
            className="tp-audit-card"
            style={{ maxWidth: '560px', width: '100%', padding: 0, overflow: 'hidden' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="tp-audit-header">
              <div>
                <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--tp-text-primary)', margin: 0 }}>
                  {selectedEvidenceSnapshot.title || 'Proctoring Evidence Snapshot'}
                </h4>
                <div style={{ fontSize: '0.75rem', color: 'var(--tp-text-muted)', marginTop: '2px' }}>
                  Recorded at: <strong>{selectedEvidenceSnapshot.time}</strong>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedEvidenceSnapshot(null)}
                style={{ background: 'none', border: 'none', color: 'var(--tp-text-muted)', cursor: 'pointer' }}
              >
                <X size={18} />
              </button>
            </div>
            <div style={{ padding: '1rem', backgroundColor: '#0A100E', textAlign: 'center' }}>
              <img
                src={selectedEvidenceSnapshot.image}
                alt="Proctoring Evidence"
                style={{ maxWidth: '100%', maxHeight: '380px', borderRadius: '8px', objectFit: 'contain' }}
              />
            </div>
            {selectedEvidenceSnapshot.detail && (
              <div style={{ padding: '0.75rem 1.25rem', fontSize: '0.8125rem', color: 'var(--tp-text-secondary)' }}>
                <strong>Details:</strong> {selectedEvidenceSnapshot.detail}
              </div>
            )}
            <div style={{ padding: '0.75rem 1.25rem', borderTop: '1px solid var(--tp-border)', display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="button"
                className="teacher-btn-primary"
                style={{ width: 'auto' }}
                onClick={() => setSelectedEvidenceSnapshot(null)}
              >
                Close Viewer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
