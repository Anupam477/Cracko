/**
 * Shared Cracko Results Normalization & Scoring Helper
 * Ensures marks earned, total marks, percentage, and correct/wrong/skipped counts
 * are always computed consistently from the same per-question dataset.
 */

export function formatResultTitle(rawTitle = '', fallbackTopic = '') {
  const base = (rawTitle || fallbackTopic || 'Practice test').trim();
  const stripped = base.replace(/\s+practice$/i, '').trim() || fallbackTopic || 'Practice test';
  return stripped.charAt(0).toUpperCase() + stripped.slice(1);
}

function parseMarksPair(marksField) {
  if (typeof marksField === 'number' && Number.isFinite(marksField)) {
    return { earned: null, max: marksField };
  }
  if (typeof marksField === 'string') {
    const match = marksField.match(/([\d.]+)\s*\/\s*([\d.]+)/);
    if (match) {
      return {
        earned: Number(match[1]),
        max: Number(match[2]) || 5,
      };
    }
  }
  return { earned: null, max: null };
}

function normalizeQuestionTypeLabel(rawType) {
  const t = (rawType || 'mcq').toLowerCase();
  if (t === 'multi-select' || t === 'multi') return 'Multi-select';
  if (t === 'short-answer' || t === 'long-answer' || t === 'descriptive' || t === 'written response') {
    return 'Written response';
  }
  return 'Multiple choice';
}

function detectSkipped(r) {
  if (r.status === 'skipped') return true;
  if (r.isCorrect) return false;
  if (r.studentImage) return false;
  const ans = r.studentAnswer !== undefined ? r.studentAnswer : r.studentSelected;
  if (ans === undefined || ans === null) return true;
  if (typeof ans === 'string' && ans.trim() === '') return true;
  if (Array.isArray(ans) && ans.length === 0) return true;
  return false;
}

function resolveOptionText(options, idxOrLetters) {
  if (!Array.isArray(options) || options.length === 0) return '';
  if (typeof idxOrLetters === 'number') {
    const opt = options[idxOrLetters];
    if (!opt) return '';
    return typeof opt === 'object' ? opt.text || '' : String(opt);
  }
  if (Array.isArray(idxOrLetters)) {
    return idxOrLetters
      .map((i) => {
        const opt = options[i];
        return opt ? (typeof opt === 'object' ? opt.text || '' : String(opt)) : '';
      })
      .filter(Boolean)
      .join(', ');
  }
  return '';
}

export function normalizeReviewItem(r, rIdx, fallbackMarksPerQ = 5) {
  const isCorrect = Boolean(r.isCorrect || r.status === 'correct');
  const isSkipped = !isCorrect && detectSkipped(r);
  const status = isCorrect ? 'correct' : isSkipped ? 'skipped' : 'wrong';

  const parsed = parseMarksPair(r.marks);
  const maxMarks = Number(r.maxMarks) || parsed.max || fallbackMarksPerQ;
  let earnedMarks =
    r.awardedMarks !== undefined && r.awardedMarks !== null
      ? Number(r.awardedMarks)
      : parsed.earned !== null
      ? parsed.earned
      : isCorrect
      ? maxMarks
      : 0;

  // Guard consistency: if question is marked correct but earnedMarks was 0 due to stale serializer
  if (isCorrect && earnedMarks === 0 && maxMarks > 0) {
    earnedMarks = maxMarks;
  }
  if (earnedMarks > maxMarks) {
    earnedMarks = maxMarks;
  }

  let optionsList = undefined;
  let correctAnswerText = '';
  let studentAnswerDisplay = '';

  if (Array.isArray(r.options) && r.options.length > 0) {
    optionsList = r.options.map((opt, oIdx) => {
      const text = typeof opt === 'object' && opt ? opt.text || String(opt) : String(opt);
      const isOptionCorrect =
        typeof opt === 'object' && opt && opt.isCorrect !== undefined
          ? Boolean(opt.isCorrect)
          : Array.isArray(r.correctAnswer)
          ? r.correctAnswer.includes(oIdx)
          : Array.isArray(r.correctOptions)
          ? r.correctOptions.includes(oIdx)
          : (r.correctOption ?? r.correctAnswer) === oIdx;
      return {
        letter: String.fromCharCode(65 + oIdx),
        text,
        isCorrect: isOptionCorrect,
      };
    });

    const correctOpts = optionsList.filter((o) => o.isCorrect);
    correctAnswerText = correctOpts.map((o) => `${o.letter}. ${o.text}`).join(' | ');

    if (typeof r.studentAnswer === 'number') {
      const chosen = optionsList[r.studentAnswer];
      studentAnswerDisplay = chosen ? `${chosen.letter}. ${chosen.text}` : String.fromCharCode(65 + r.studentAnswer);
    } else if (Array.isArray(r.studentAnswer) && r.studentAnswer.length > 0) {
      studentAnswerDisplay = r.studentAnswer
        .map((i) => (optionsList[i] ? `${optionsList[i].letter}. ${optionsList[i].text}` : String.fromCharCode(65 + i)))
        .join(' | ');
    } else if (r.studentSelected && typeof r.studentSelected === 'string' && r.studentSelected.trim()) {
      const letters = r.studentSelected.split(',').map((s) => s.trim());
      studentAnswerDisplay = letters
        .map((l) => {
          const found = optionsList.find((o) => o.letter === l);
          return found ? `${found.letter}. ${found.text}` : l;
        })
        .join(' | ');
    }
  } else {
    if (typeof r.studentAnswer === 'string') {
      studentAnswerDisplay = r.studentAnswer;
    } else if (r.studentSelected) {
      studentAnswerDisplay = String(r.studentSelected);
    }
    if (r.modelAnswer) {
      correctAnswerText = String(r.modelAnswer);
    } else if (typeof r.correctAnswer === 'string') {
      correctAnswerText = r.correctAnswer;
    }
  }

  return {
    id: r.id || `q_${rIdx + 1}`,
    num: r.num || rIdx + 1,
    rawType: r.type || 'mcq',
    type: normalizeQuestionTypeLabel(r.type),
    status,
    earnedMarks,
    maxMarks,
    marks: `${earnedMarks} / ${maxMarks}`,
    question: r.question || r.title || `Question ${rIdx + 1}`,
    options: optionsList,
    rawOptions: r.options,
    correctAnswer: r.correctAnswer !== undefined ? r.correctAnswer : r.correctOption,
    correctOptions: r.correctOptions,
    studentAnswer: typeof r.studentAnswer === 'string' ? r.studentAnswer : undefined,
    studentAnswerDisplay: isSkipped ? 'Not answered' : studentAnswerDisplay || resolveOptionText(r.options, r.studentAnswer) || 'Submitted',
    correctAnswerText: correctAnswerText || 'See explanation below.',
    modelAnswer: r.modelAnswer || (typeof r.correctAnswer === 'string' ? r.correctAnswer : undefined),
    studentImage: r.studentImage || null,
    fileName: r.fileName || null,
    explanation: r.explanation || 'Review the highlighted concept and verify the correct option above.',
  };
}

export function computeTestSummary(rawTest, idx = 0, typeHint = 'practice') {
  const defaultPerQuestion = 5;
  const rawReview = Array.isArray(rawTest.review) ? rawTest.review : [];
  const normalizedReview = rawReview.map((r, rIdx) => normalizeReviewItem(r, rIdx, defaultPerQuestion));

  let correctCount = 0;
  let wrongCount = 0;
  let skippedCount = 0;
  let score = 0;
  let totalMarks = 0;

  if (normalizedReview.length > 0) {
    normalizedReview.forEach((item) => {
      if (item.status === 'correct') correctCount += 1;
      else if (item.status === 'skipped') skippedCount += 1;
      else wrongCount += 1;

      score += item.earnedMarks;
      totalMarks += item.maxMarks;
    });
  } else {
    const qTotal = Number(rawTest.totalQuestions || rawTest.questionsCount || 0);
    correctCount = Number(rawTest.correctCount || 0);
    skippedCount = Number(rawTest.skippedCount || 0);
    wrongCount =
      rawTest.wrongCount !== undefined
        ? Number(rawTest.wrongCount)
        : Math.max(0, qTotal - correctCount - skippedCount);

    totalMarks = Number(rawTest.totalMarks) || qTotal * defaultPerQuestion || 25;
    if (rawTest.score !== undefined && rawTest.totalMarks) {
      // Detect old bug where score === correctCount while totalMarks === qTotal * 5
      if (rawTest.score === correctCount && qTotal > 0 && totalMarks === qTotal * defaultPerQuestion && correctCount * defaultPerQuestion <= totalMarks) {
        score = correctCount * defaultPerQuestion;
      } else {
        score = Number(rawTest.score);
      }
    } else {
      score = correctCount * defaultPerQuestion;
    }
  }

  const totalQuestions = normalizedReview.length || Number(rawTest.totalQuestions || rawTest.questionsCount || 0);
  const percentage = totalMarks > 0 ? Math.round((score / totalMarks) * 100) : 0;

  return {
    id: rawTest.id || `${typeHint}_${idx}`,
    title: formatResultTitle(rawTest.testTitle || rawTest.title, rawTest.topic),
    subject: rawTest.subject || 'General',
    topic: formatResultTitle(rawTest.topic || rawTest.title),
    type: rawTest.type || typeHint,
    testCode: rawTest.testCode || '',
    difficulty: rawTest.difficulty || 'Medium',
    score,
    totalMarks,
    percentage,
    correctCount,
    wrongCount,
    skippedCount,
    totalQuestions,
    timeTakenDisplay: rawTest.timeTakenDisplay || (rawTest.submittedAt ? '12 mins' : 'Self-paced'),
    timestampDisplay:
      rawTest.timestampDisplay ||
      (rawTest.submittedAt
        ? new Date(rawTest.submittedAt).toLocaleDateString([], {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          })
        : 'Recently'),
    questions: Array.isArray(rawTest.questions) ? rawTest.questions : [],
    review: normalizedReview,
    proctoring: rawTest.proctoring || {},
    submittedAt: rawTest.submittedAt || new Date().toISOString(),
  };
}
