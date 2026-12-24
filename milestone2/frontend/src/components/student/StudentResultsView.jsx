import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Check,
  X,
  Minus,
  RotateCcw,
  ChevronDown,
  ChevronRight,
  Clock,
  AlertCircle,
} from 'lucide-react';
import {
  getStudentSubmissions,
  getStudentPracticeHistory,
  saveStudentPracticeHistory,
  saveStudentSubmission,
} from '../../utils/mockApi';
import { computeTestSummary, formatResultTitle } from '../../utils/resultsMetrics';
import MathText from './MathText';
import PracticeTestRunnerModal from './PracticeTestRunnerModal';

function buildStatusMeta(status) {
  if (status === 'correct') {
    return { label: 'Correct', Icon: Check, className: 'is-correct' };
  }
  if (status === 'skipped') {
    return { label: 'Skipped', Icon: Minus, className: 'is-skipped' };
  }
  return { label: 'Wrong', Icon: X, className: 'is-wrong' };
}

function reconstructQuestionsForRetry(test, onlyMissed = false) {
  const sourceQuestions = Array.isArray(test.questions) && test.questions.length > 0 ? test.questions : [];
  const reviewList = Array.isArray(test.review) ? test.review : [];

  const assembled = reviewList.map((r, idx) => {
    const matchedOrig = sourceQuestions[idx] || {};
    const options =
      Array.isArray(r.rawOptions) && r.rawOptions.length > 0
        ? r.rawOptions
        : Array.isArray(r.options) && r.options.length > 0
        ? r.options.map((o) => o.text)
        : matchedOrig.options;

    let correctOption = typeof r.correctAnswer === 'number' ? r.correctAnswer : matchedOrig.correctOption;
    if (correctOption === undefined && Array.isArray(r.options)) {
      const idxFound = r.options.findIndex((o) => o.isCorrect);
      if (idxFound >= 0) correctOption = idxFound;
    }

    let correctOptions = Array.isArray(r.correctOptions)
      ? r.correctOptions
      : Array.isArray(r.correctAnswer)
      ? r.correctAnswer
      : matchedOrig.correctOptions;
    if (!correctOptions && Array.isArray(r.options)) {
      correctOptions = r.options
        .map((o, i) => (o.isCorrect ? i : -1))
        .filter((i) => i >= 0);
    }

    return {
      status: r.status,
      qObj: {
        id: matchedOrig.id || r.id || `retry_${test.id}_${idx + 1}`,
        num: idx + 1,
        type: matchedOrig.type || r.rawType || 'mcq',
        marks: r.maxMarks || matchedOrig.marks || 5,
        question: matchedOrig.question || r.question,
        options,
        correctOption: correctOption ?? 0,
        correctOptions: correctOptions && correctOptions.length > 0 ? correctOptions : [0],
        modelAnswer: r.modelAnswer || matchedOrig.modelAnswer || '',
        explanation: r.explanation || matchedOrig.explanation || '',
      },
    };
  });

  if (onlyMissed) {
    return assembled
      .filter((item) => item.status === 'wrong' || item.status === 'skipped')
      .map((item, i) => ({ ...item.qObj, num: i + 1 }));
  }

  return assembled.length > 0
    ? assembled.map((item) => item.qObj)
    : sourceQuestions;
}

export default function StudentResultsView({ candidateUser, onNavigateTab, onShowToast }) {
  const [filter, setFilter] = useState('all'); // 'all' | 'wrong' | 'correct'
  const [openExplanations, setOpenExplanations] = useState({});
  const [focusedQuestionId, setFocusedQuestionId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [manualError, setManualError] = useState('');
  const [, setRefreshTrigger] = useState(0);
  const [activeRetryConfig, setActiveRetryConfig] = useState(null);

  const questionRefs = useRef({});

  // Sync when tests or submissions update anywhere
  useEffect(() => {
    const handleSync = () => setRefreshTrigger((prev) => prev + 1);
    window.addEventListener('examai_student_test_completed', handleSync);
    window.addEventListener('examai_submissions_updated', handleSync);
    window.addEventListener('examai_submission_recorded', handleSync);
    window.addEventListener('examai_practice_history_updated', handleSync);
    window.addEventListener('storage', handleSync);
    return () => {
      window.removeEventListener('examai_student_test_completed', handleSync);
      window.removeEventListener('examai_submissions_updated', handleSync);
      window.removeEventListener('examai_submission_recorded', handleSync);
      window.removeEventListener('examai_practice_history_updated', handleSync);
      window.removeEventListener('storage', handleSync);
    };
  }, []);

  // Load and normalize all completed tests with graceful error handling
  const { allTests, errorMsg } = (() => {
    const combined = [];
    const seenIds = new Set();

    try {
      let academicSubs = candidateUser ? getStudentSubmissions(candidateUser) : [];
      if (!academicSubs || academicSubs.length === 0) {
        const rawSession =
          sessionStorage.getItem('examai_auth_student') ||
          sessionStorage.getItem('examai_auth_user') ||
          localStorage.getItem('examai_auth_student') ||
          localStorage.getItem('examai_auth_user');
        if (rawSession) {
          const activeSess = JSON.parse(rawSession);
          academicSubs = getStudentSubmissions(activeSess);
        }
      }

      if (Array.isArray(academicSubs)) {
        academicSubs.forEach((sub, idx) => {
          const normalized = computeTestSummary(sub, idx, sub.type || 'academic');
          if (!seenIds.has(normalized.id)) {
            seenIds.add(normalized.id);
            combined.push(normalized);
          }
        });
      }

      const practiceItems = getStudentPracticeHistory(candidateUser);
      if (Array.isArray(practiceItems)) {
        practiceItems.forEach((p, idx) => {
          const normalized = computeTestSummary(p, idx, 'practice');
          if (!seenIds.has(normalized.id)) {
            seenIds.add(normalized.id);
            combined.push(normalized);
          }
        });
      }

      combined.sort((a, b) => new Date(b.submittedAt || 0) - new Date(a.submittedAt || 0));
      return { allTests: combined, errorMsg: '' };
    } catch (err) {
      return {
        allTests: [],
        errorMsg: err?.message || 'Unable to load your saved test results. Please retry.',
      };
    }
  })();

  useEffect(() => {
    const t = setTimeout(() => setIsLoading(false), 120);
    return () => clearTimeout(t);
  }, []);

  const [selectedTestId, setSelectedTestId] = useState(null);

  const activeTest = useMemo(() => {
    return allTests.find((t) => t.id === selectedTestId) || allTests[0] || null;
  }, [allTests, selectedTestId]);

  const loadError = manualError || errorMsg;

  // Counts for the selected test
  const counts = useMemo(() => {
    if (!activeTest) return { all: 0, wrong: 0, correct: 0, skipped: 0, retryable: 0 };
    const list = activeTest.review || [];
    const correct = list.filter((q) => q.status === 'correct').length;
    const wrong = list.filter((q) => q.status === 'wrong').length;
    const skipped = list.filter((q) => q.status === 'skipped').length;
    return {
      all: list.length,
      wrong: wrong + skipped,
      correct,
      skipped,
      retryable: wrong + skipped,
    };
  }, [activeTest]);

  const effectiveFilter =
    (filter === 'wrong' && counts.wrong === 0) || (filter === 'correct' && counts.correct === 0)
      ? 'all'
      : filter;

  const filteredQuestions = useMemo(() => {
    if (!activeTest) return [];
    const list = activeTest.review || [];
    if (effectiveFilter === 'correct') return list.filter((q) => q.status === 'correct');
    if (effectiveFilter === 'wrong') return list.filter((q) => q.status === 'wrong' || q.status === 'skipped');
    return list;
  }, [activeTest, effectiveFilter]);

  const isExplanationOpen = (q, qKey) => {
    const scopedKey = `${activeTest?.id || 't'}::${qKey}`;
    if (openExplanations[scopedKey] !== undefined) {
      return Boolean(openExplanations[scopedKey]);
    }
    return q.status === 'wrong' || q.status === 'skipped';
  };

  const toggleExplanation = (q, qKey) => {
    const scopedKey = `${activeTest?.id || 't'}::${qKey}`;
    const current = isExplanationOpen(q, qKey);
    setOpenExplanations((prev) => ({ ...prev, [scopedKey]: !current }));
  };

  const handleJumpToQuestion = (qKey) => {
    if (effectiveFilter !== 'all') {
      setFilter('all');
    }
    setFocusedQuestionId(qKey);
    const scopedKey = `${activeTest?.id || 't'}::${qKey}`;
    setOpenExplanations((prev) => ({ ...prev, [scopedKey]: true }));

    setTimeout(() => {
      const el = questionRefs.current[qKey];
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        el.focus({ preventScroll: true });
      }
    }, 30);
  };

  const launchRetry = (onlyMissed) => {
    if (!activeTest) return;
    if (onlyMissed && counts.retryable === 0) return;

    const retryQuestions = reconstructQuestionsForRetry(activeTest, onlyMissed);
    if (!retryQuestions || retryQuestions.length === 0) {
      if (onNavigateTab) onNavigateTab(activeTest.type === 'academic' ? 'tests' : 'practice');
      return;
    }

    const baseTitle = formatResultTitle(activeTest.title, activeTest.topic);
    setActiveRetryConfig({
      subject: activeTest.subject || 'General',
      topic: activeTest.topic || baseTitle,
      customTitle: onlyMissed ? `${baseTitle} — retry missed` : baseTitle,
      difficulty: activeTest.difficulty || 'Medium',
      questionCounts: {
        mcq: retryQuestions.length,
        multiSelect: 0,
        shortAnswer: 0,
        longAnswer: 0,
      },
      isTimed: true,
      durationMinutes: Math.max(5, Math.ceil(retryQuestions.length * 1.5)),
      questions: retryQuestions,
    });
  };

  const handleRetrySubmitted = (resultPayload) => {
    try {
      const existingHistory = getStudentPracticeHistory(candidateUser);
      const entry = {
        ...resultPayload,
        type: 'practice',
        studentId: candidateUser?.id || candidateUser?.email || '',
        studentEmail: candidateUser?.email || '',
        studentName: candidateUser?.fullName || candidateUser?.name || '',
      };
      saveStudentPracticeHistory(candidateUser, [entry, ...existingHistory]);
      saveStudentSubmission({
        ...entry,
        testId: entry.id,
        testTitle: entry.title,
      });
      window.dispatchEvent(new Event('examai_student_test_completed'));
      window.dispatchEvent(new Event('examai_practice_history_updated'));
      window.dispatchEvent(new Event('examai_submissions_updated'));
      setSelectedTestId(entry.id);
      if (onShowToast) onShowToast('Attempt saved to your results.');
    } catch {
      setManualError('Completed retry, but could not persist to local storage.');
    } finally {
      setActiveRetryConfig(null);
      setRefreshTrigger((v) => v + 1);
    }
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="res-page" aria-busy="true">
        <h1 className="res-page-title">Your results</h1>
        <div className="res-grid">
          <div className="res-list-panel" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div className="res-skeleton-line" style={{ width: '55%' }} />
            <div className="res-skeleton-line" style={{ width: '90%' }} />
            <div className="res-skeleton-line" style={{ width: '75%' }} />
          </div>
          <div className="res-detail-surface" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div className="res-skeleton-line" style={{ width: '40%', height: '24px' }} />
            <div className="res-skeleton-line" style={{ width: '30%', height: '32px' }} />
            <div className="res-skeleton-line" style={{ width: '100%', height: '56px' }} />
          </div>
        </div>
      </div>
    );
  }

  // Empty state
  if (!allTests.length) {
    return (
      <div className="res-page">
        <h1 className="res-page-title">Your results</h1>

        {loadError && (
          <div className="res-error-banner" role="alert">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
              <AlertCircle size={16} /> {loadError}
            </span>
            <button
              type="button"
              className="res-btn-secondary"
              onClick={() => setRefreshTrigger((v) => v + 1)}
            >
              Retry
            </button>
          </div>
        )}

        <div className="res-state-box">
          <p style={{ fontSize: '16px', color: 'var(--res-text)', margin: '0 0 18px' }}>
            No tests yet. Take a practice test and your results will appear here.
          </p>
          <button
            type="button"
            className="res-btn-primary"
            onClick={() => onNavigateTab && onNavigateTab('practice')}
          >
            Start practising
          </button>
        </div>
      </div>
    );
  }

  const wrongBtnCount = counts.retryable;
  const activeIsHighScore = (activeTest?.percentage || 0) >= 60;

  return (
    <div className="res-page">
      <h1 className="res-page-title">Your results</h1>

      {loadError && (
        <div className="res-error-banner" role="alert">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
            <AlertCircle size={16} /> {loadError}
          </span>
            <button
              type="button"
              className="res-btn-secondary"
              onClick={() => {
                setManualError('');
                setRefreshTrigger((v) => v + 1);
              }}
            >
              Retry
            </button>
          </div>
        )}

      <div className="res-grid">
        {/* LEFT: Compact list of past tests */}
        <aside className="res-list-panel" aria-label="Past tests">
          <div className="res-list-header">
            <span>Past tests</span>
            <span className="res-list-count res-tabular">{allTests.length}</span>
          </div>
          <div className="res-list-scroll" role="listbox" aria-label="Select a test">
            {allTests.map((test) => {
              const isSelected = test.id === activeTest?.id;
              const isPass = test.percentage >= 60;

              return (
                <button
                  key={test.id}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  className={`res-list-item ${isSelected ? 'is-selected' : ''}`}
                  onClick={() => {
                    setSelectedTestId(test.id);
                    setFilter('all');
                    setFocusedQuestionId(null);
                  }}
                >
                  <span className="res-list-subject">{test.subject}</span>
                  <span className="res-list-title">{test.title}</span>
                  <div className="res-list-meta">
                    <span className={`res-list-score res-tabular ${isPass ? 'is-pass' : 'is-low'}`}>
                      {isPass ? <Check size={14} /> : <X size={14} />}
                      {test.score}/{test.totalMarks} &middot; {test.percentage}%
                    </span>
                    <span className="res-tabular">{test.timeTakenDisplay}</span>
                  </div>
                  <div className="res-list-bar-track" aria-hidden="true">
                    <div
                      className={`res-list-bar-fill ${isPass ? 'is-pass' : 'is-low'}`}
                      style={{ width: `${Math.min(100, Math.max(4, test.percentage))}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* RIGHT: Selected Test Details */}
        {activeTest && (
          <section className="res-detail-surface" aria-label="Selected test details">
            {/* Top summary header */}
            <div className="res-detail-top">
              <div style={{ minWidth: 0, flex: '1 1 280px' }}>
                <h2 className="res-detail-title">{activeTest.title}</h2>
                <div className="res-detail-meta">
                  <span className="res-subject-tag">{activeTest.subject}</span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                    <Clock size={14} />
                    {activeTest.timeTakenDisplay}
                  </span>
                  <span>Submitted {activeTest.timestampDisplay}</span>
                </div>

                <div className="res-score-block">
                  <div className="res-score-readout">
                    <span className="res-score-big res-tabular">
                      {activeTest.score} of {activeTest.totalMarks} marks
                    </span>
                    <span className={`res-score-pct-pill res-tabular ${activeIsHighScore ? 'is-pass' : 'is-low'}`}>
                      {activeIsHighScore ? <Check size={14} strokeWidth={2.5} /> : <X size={14} strokeWidth={2.5} />}
                      {activeTest.percentage}%
                    </span>
                  </div>

                  {counts.all > 0 && (
                    <div className="res-stacked-meter" aria-hidden="true">
                      {counts.correct > 0 && (
                        <div
                          className="res-meter-seg is-correct"
                          style={{ width: `${(counts.correct / counts.all) * 100}%` }}
                        />
                      )}
                      {activeTest.wrongCount > 0 && (
                        <div
                          className="res-meter-seg is-wrong"
                          style={{ width: `${(activeTest.wrongCount / counts.all) * 100}%` }}
                        />
                      )}
                      {counts.skipped > 0 && (
                        <div
                          className="res-meter-seg is-skipped"
                          style={{ width: `${(counts.skipped / counts.all) * 100}%` }}
                        />
                      )}
                    </div>
                  )}
                </div>
              </div>

              <div className="res-detail-actions">
                {wrongBtnCount > 0 ? (
                  <>
                    <button
                      type="button"
                      className="res-btn-primary"
                      onClick={() => launchRetry(true)}
                    >
                      <RotateCcw size={16} />
                      <span>
                        Retry {wrongBtnCount} wrong {wrongBtnCount === 1 ? 'question' : 'questions'}
                      </span>
                    </button>
                    <button
                      type="button"
                      className="res-btn-secondary"
                      onClick={() => launchRetry(false)}
                    >
                      Retake full test
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    className="res-btn-primary"
                    onClick={() => launchRetry(false)}
                  >
                    <RotateCcw size={16} />
                    <span>Retake full test</span>
                  </button>
                )}
              </div>
            </div>

            {/* Signature Element: Interactive Answer-Sheet Strip */}
            {activeTest.review && activeTest.review.length > 0 && (
              <div className="res-sheet-strip">
                <div className="res-sheet-header">
                  <h3 className="res-sheet-title">Answer sheet</h3>
                  <div className="res-sheet-legend">
                    {counts.correct > 0 && (
                      <span className="res-legend-item is-correct res-tabular">
                        <Check size={14} /> {counts.correct} Correct
                      </span>
                    )}
                    {activeTest.wrongCount > 0 && (
                      <span className="res-legend-item is-wrong res-tabular">
                        <X size={14} /> {activeTest.wrongCount} Wrong
                      </span>
                    )}
                    {counts.skipped > 0 && (
                      <span className="res-legend-item is-skipped res-tabular">
                        <Minus size={14} /> {counts.skipped} Skipped
                      </span>
                    )}
                  </div>
                </div>

                <div className="res-bubbles-row" role="navigation" aria-label="Jump to question">
                  {activeTest.review.map((q, idx) => {
                    const qKey = q.id || `q_${q.num || idx}`;
                    const meta = buildStatusMeta(q.status);
                    const StatusIcon = meta.Icon;
                    const isSelectedJump = focusedQuestionId === qKey;
                    return (
                      <button
                        key={qKey}
                        type="button"
                        className={`res-bubble res-tabular ${meta.className} ${isSelectedJump ? 'is-active-jump' : ''}`}
                        onClick={() => handleJumpToQuestion(qKey)}
                        aria-label={`Question ${q.num || idx + 1}: ${meta.label}`}
                        title={`Jump to Question ${q.num || idx + 1} (${meta.label})`}
                      >
                        <span>{q.num || idx + 1}</span>
                        <StatusIcon size={13} strokeWidth={2.5} aria-hidden="true" />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Question Breakdown Filters & List */}
            <div className="res-breakdown-bar">
              <h3 className="res-breakdown-heading">
                Questions ({filteredQuestions.length})
              </h3>

              <div className="res-filters" role="group" aria-label="Filter questions">
                <button
                  type="button"
                  className={`res-filter-tab ${effectiveFilter === 'all' ? 'is-active' : ''}`}
                  onClick={() => setFilter('all')}
                >
                  All ({counts.all})
                </button>
                {counts.wrong > 0 && (
                  <button
                    type="button"
                    className={`res-filter-tab ${effectiveFilter === 'wrong' ? 'is-active' : ''}`}
                    onClick={() => setFilter('wrong')}
                  >
                    Wrong ({counts.wrong})
                  </button>
                )}
                {counts.correct > 0 && (
                  <button
                    type="button"
                    className={`res-filter-tab ${effectiveFilter === 'correct' ? 'is-active' : ''}`}
                    onClick={() => setFilter('correct')}
                  >
                    Correct ({counts.correct})
                  </button>
                )}
              </div>
            </div>

            <div className="res-q-list">
              {filteredQuestions.length === 0 ? (
                <div style={{ padding: '32px 24px', textAlign: 'center', color: 'var(--res-muted)' }}>
                  No questions recorded for this test yet.
                </div>
              ) : (
                filteredQuestions.map((q, idx) => {
                  const qKey = q.id || `q_${q.num || idx}`;
                  const meta = buildStatusMeta(q.status);
                  const StatusIcon = meta.Icon;
                  const isOpen = isExplanationOpen(q, qKey);

                  return (
                    <article
                      key={qKey}
                      ref={(el) => {
                        questionRefs.current[qKey] = el;
                      }}
                      tabIndex={-1}
                      className={`res-q-row ${focusedQuestionId === qKey ? 'is-focused' : ''}`}
                    >
                      <div className="res-q-top">
                        <div className="res-q-meta-left">
                          <span className="res-q-index res-tabular">
                            Question {q.num || idx + 1}
                          </span>
                          <span className={`res-status-badge ${meta.className}`}>
                            <StatusIcon size={14} strokeWidth={2.5} aria-hidden="true" />
                            <span>{meta.label}</span>
                          </span>
                          <span style={{ fontSize: '14px', color: 'var(--res-muted)' }}>
                            {q.type}
                          </span>
                        </div>
                        <span className="res-q-marks res-tabular">
                          {q.marks} marks
                        </span>
                      </div>

                      <div className="res-q-stem">
                        <MathText text={q.question} />
                      </div>

                      {q.studentImage && (
                        <div style={{ marginBottom: '12px' }}>
                          <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--res-muted)', marginBottom: '6px' }}>
                            Attached answer sheet{q.fileName ? ` (${q.fileName})` : ''}
                          </div>
                          <img
                            src={q.studentImage}
                            alt={`Submitted sheet for question ${q.num || idx + 1}`}
                            style={{
                              maxHeight: '180px',
                              maxWidth: '100%',
                              borderRadius: '6px',
                              border: '1px solid var(--res-border)',
                              backgroundColor: '#FFFFFF',
                              objectFit: 'contain',
                            }}
                          />
                        </div>
                      )}

                      {q.status === 'correct' ? (
                        <div className="res-answers-single">
                          <div className="res-answer-box is-correct">
                            <div className="res-answer-label">
                              <Check size={14} strokeWidth={2.5} aria-hidden="true" />
                              <span>Your answer &middot; Correct</span>
                            </div>
                            <div className="res-answer-value">
                              <MathText text={q.studentAnswerDisplay || q.correctAnswerText} />
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="res-answers-grid">
                          <div className={`res-answer-box ${meta.className}`}>
                            <div className="res-answer-label">
                              <StatusIcon size={14} strokeWidth={2.5} aria-hidden="true" />
                              <span>Your answer &middot; {meta.label}</span>
                            </div>
                            <div className="res-answer-value">
                              <MathText text={q.studentAnswerDisplay || 'Not answered'} />
                            </div>
                          </div>

                          <div className="res-answer-box is-correct">
                            <div className="res-answer-label">
                              <Check size={14} strokeWidth={2.5} aria-hidden="true" />
                              <span>Correct answer</span>
                            </div>
                            <div className="res-answer-value">
                              <MathText text={q.correctAnswerText} />
                            </div>
                          </div>
                        </div>
                      )}

                      <div>
                        <button
                          type="button"
                          className="res-explain-toggle"
                          aria-expanded={isOpen}
                          onClick={() => toggleExplanation(q, qKey)}
                        >
                          {isOpen ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
                          <span>Explanation</span>
                        </button>

                        {isOpen && (
                          <div className="res-explain-body">
                            <MathText text={q.explanation} />
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })
              )}
            </div>
          </section>
        )}
      </div>

      {activeRetryConfig && (
        <PracticeTestRunnerModal
          practiceConfig={activeRetryConfig}
          candidateUser={candidateUser}
          onClose={() => setActiveRetryConfig(null)}
          onSubmitResult={handleRetrySubmitted}
        />
      )}
    </div>
  );
}
