import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { runWaterThemeTransition } from '../utils/waterTransition';
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useReducedMotion,
  useInView,
  useMotionValueEvent,
} from 'framer-motion';
import {
  ArrowRight,
  Check,
  Lock,
  ScanFace,
  ShieldCheck,
  Sparkles,
  Plus,
  Minus,
  Eye,
  ClipboardX,
  LogOut,
  UserX,
  Clock,
  ScanLine,
  TrendingUp,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const SCRIPTS = [
  {
    name: 'Aarav Mehta',
    roll: 'CS-2041',
    course: 'Data Structures · Midterm',
    score: '8.5',
    outOf: '10',
    question: 'Explain why lookup stays O(log n) in a balanced binary search tree.',
    answer:
      'A balanced BST (such as an AVL tree) keeps left and right subtree heights within 1 using rotations after insert or delete. Because height remains bounded by O(log n), each comparison discards half the remaining nodes.',
    feedback: 'Strong reasoning on height balance and rotations. Adding one brief LL/LR rotation sketch earns full credit.',
  },
  {
    name: 'Ananya Verma',
    roll: 'CS-2088',
    course: 'Operating Systems · Quiz 2',
    score: '9.0',
    outOf: '10',
    question: 'What distinguishes a deadlock from starvation in process scheduling?',
    answer:
      'Deadlock occurs when processes wait cyclically for resources held by each other so none can proceed. Starvation happens when a low-priority process is repeatedly bypassed while other processes still execute.',
    feedback: 'Clear contrast with accurate scheduling terminology. Concise and well-structured response.',
  },
];

const OCR_SAMPLES = [
  {
    id: 'lined',
    img: '/cracko-paper-lined.jpg',
    tornClass: 'ck-paper-torn-0',
    tilt: '-1.8deg',
    alt: 'Handwritten quadratic equation on ruled notebook paper',
    decoded: 'x² − 5x + 6 = 0  →  (x − 2)(x − 3) = 0  →  x = 2, x = 3',
  },
  {
    id: 'blue',
    img: '/cracko-paper-blue.jpg',
    tornClass: 'ck-paper-torn-1',
    tilt: '1.4deg',
    alt: 'Handwritten Newton second law equation on blue ruled notepad paper',
    decoded: 'F = m × a  →  a = F / m  ∴  F ∝ a',
  },
  {
    id: 'grid',
    img: '/cracko-paper-grid.jpg',
    tornClass: 'ck-paper-torn-2',
    tilt: '-1.2deg',
    alt: 'Handwritten math derivation with crossed out mistake on graph paper',
    decoded: 'x² − 5x + 6 = 0  →  (x − 2)(x − 3) = 0  →  x = 2, 3',
  },
];

const EXAM_TRANSLATIONS = {
  EN: {
    question: 'What is federalism in India?',
    options: [
      'Power shared between the Union and states',
      'All power held by the central government',
      'Separation of the courts from the legislature',
      'Citizens voting directly on every law',
    ],
  },
  ES: {
    question: '¿Qué es el federalismo en la India?',
    options: [
      'Poder compartido entre la Unión y los estados',
      'Todo el poder en el gobierno central',
      'Separación de los tribunales del legislativo',
      'Ciudadanos votando directamente cada ley',
    ],
  },
  FR: {
    question: 'Qu’est-ce que le fédéralisme en Inde ?',
    options: [
      'Pouvoir partagé entre l’Union et les États',
      'Tout pouvoir détenu par le gouvernement',
      'Séparation des tribunaux et du pouvoir',
      'Vote direct de chaque loi par les citoyens',
    ],
  },
  PT: {
    question: 'O que é o federalismo na Índia?',
    options: [
      'Poder dividido entre a União e os estados',
      'Todo poder concentrado no governo central',
      'Separação dos tribunais do legislativo',
      'Cidadãos votando diretamente em cada lei',
    ],
  },
  DE: {
    question: 'Was ist Föderalismus in Indien?',
    options: [
      'Machtteilung zwischen Union und Staaten',
      'Alle Macht bei der Zentralregierung',
      'Trennung von Gerichten und Legislative',
      'Direkte Bürgerabstimmung über jedes Gesetz',
    ],
  },
  IT: {
    question: 'Cos’è il federalismo in India?',
    options: [
      'Potere condiviso tra Unione e stati',
      'Tutto il potere al governo centrale',
      'Separazione dei tribunali dal legislativo',
      'Voto diretto dei cittadini su ogni legge',
    ],
  },
  ZH: {
    question: '什么是印度的联邦制？',
    options: [
      '联邦中央与各邦共享权力',
      '所有权力集中于中央政府',
      '司法机关与立法机关分离',
      '公民对每项法律直接投票',
    ],
  },
  AR: {
    rtl: true,
    question: 'ما هي الفيدرالية في الهند؟',
    options: [
      'تقاسم السلطة بين الاتحاد والولايات',
      'تركّز كل السلطة في يد الحكومة المركزية',
      'فصل المحاكم عن السلطة التشريعية',
      'تصويت المواطنين مباشرة على كل قانون',
    ],
  },
  HI: {
    question: 'भारत में संघवाद (Federalism) क्या है?',
    options: [
      'केंद्र और राज्यों के बीच सत्ता का विभाजन',
      'सारी शक्ति केवल केंद्र सरकार के पास',
      'न्यायपालिका का विधायिका से पृथक्करण',
      'हर कानून पर नागरिकों का सीधा मतदान',
    ],
  },
  TR: {
    question: 'Hindistan’da federalizm nedir?',
    options: [
      'Birlik ile eyaletler arasında paylaşılan yetki',
      'Tüm yetkinin merkezi hükümette olması',
      'Mahkemelerin yasamadan ayrılması',
      'Vatandaşların her yasayı doğrudan oylaması',
    ],
  },
};

const LANG_CODES = Object.keys(EXAM_TRANSLATIONS);

const SCORE_BUCKETS = [
  { range: '0–10%', count: 2 },
  { range: '10–20%', count: 4 },
  { range: '20–30%', count: 8 },
  { range: '30–40%', count: 14 },
  { range: '40–50%', count: 24 },
  { range: '50–60%', count: 46 },
  { range: '60–70%', count: 124 },
  { range: '70–80%', count: 112 },
  { range: '80–90%', count: 98 },
  { range: '90–100%', count: 64 },
];

const FAQS = [
  {
    q: 'Do students need to install any browser extension?',
    a: 'No. Cracko runs completely in modern web browsers—camera verification, fullscreen focus checks, and handwriting OCR work with zero downloads.',
  },
  {
    q: 'Is raw webcam video streamed continuously to a server?',
    a: 'No. MediaPipe face detection executes locally inside the student browser. Only lightweight timestamped event logs and optional snapshots are stored on submission.',
  },
  {
    q: 'What happens if a student uploads a handwritten photo?',
    a: 'Cracko includes direct camera snap, file upload with a built-in grace period, and Ctrl+V paste so attaching handwritten answer sheets does not trigger false penalties.',
  },
  {
    q: 'Can students practice privately without a teacher?',
    a: 'Yes. The Practice Studio generates timed AI tests by subject, topic, and difficulty. Practice history stays strictly private to the student account.',
  },
  {
    q: 'Are student, teacher, and admin accounts kept separate?',
    a: 'Yes. Each role uses dedicated login routing and isolated session storage, keeping data cleanly separated across portals.',
  },
];

function StandUpText({
  lines,
  as = 'h2',
  className = 'ck-h2',
  style,
  inView = true,
  prefersReduced = false,
  letterStagger = 0.022,
  lineDelay = 0.16,
}) {
  const Tag = as;
  const containerRef = useRef(null);
  const isObservedInView = useInView(containerRef, { once: true, amount: 0.12 });
  const isVisible = !inView || prefersReduced || isObservedInView;

  return (
    <Tag ref={containerRef} className={`${className} ck-standup-text`.trim()} style={{ perspective: '700px', ...style }}>
      {lines.map((line, lineIdx) => {
        let charCursor = 0;
        const words = line.split(' ');
        return (
          <span key={line} style={{ display: 'block', padding: '0.06em 0' }}>
            {words.map((word, wordIdx) => {
              const letters = word.split('');
              const startIdx = charCursor;
              charCursor += letters.length + 1;
              return (
                <span
                  key={`${lineIdx}-${wordIdx}`}
                  style={{
                    display: 'inline-block',
                    whiteSpace: 'nowrap',
                    marginRight: wordIdx < words.length - 1 ? '0.26em' : 0,
                  }}
                >
                  {letters.map((ch, i) => (
                    <motion.span
                      key={`${lineIdx}-${wordIdx}-${i}`}
                      style={{
                        display: 'inline-block',
                        transformOrigin: 'bottom center',
                        willChange: 'transform, opacity',
                      }}
                      initial={prefersReduced ? false : { opacity: 0, y: 26, rotateX: 68 }}
                      animate={
                        isVisible
                          ? { opacity: 1, y: 0, rotateX: 0 }
                          : { opacity: 0, y: 26, rotateX: 68 }
                      }
                      transition={{
                        duration: 0.52,
                        delay: lineIdx * lineDelay + (startIdx + i) * letterStagger,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                    >
                      {ch}
                    </motion.span>
                  ))}
                </span>
              );
            })}
          </span>
        );
      })}
    </Tag>
  );
}

function SplitExamPane({ view, clipPath }) {
  return (
    <div
      className="ck-split-pane"
      dir={view.rtl ? 'rtl' : 'ltr'}
      style={{ clipPath }}
    >
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.52rem' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
            <span style={{ width: '18px', height: '18px', borderRadius: '5px', backgroundColor: 'var(--ck-accent-soft)', color: 'var(--ck-accent)', fontSize: '0.64rem', fontWeight: 700, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
              1
            </span>
            <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.58rem', fontWeight: 600, color: 'var(--ck-subtle)', letterSpacing: '0.06em' }}>
              MULTIPLE CHOICE
            </span>
          </div>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', fontFamily: "'JetBrains Mono', monospace", fontSize: '0.64rem', color: 'var(--ck-body)', backgroundColor: 'var(--ck-surface-soft)', padding: '0.14rem 0.42rem', borderRadius: '9999px' }}>
            <Clock size={9} /> 37:12
          </span>
        </div>

        <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--ck-ink)', marginBottom: '0.48rem', lineHeight: 1.32 }}>
          {view.question}
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
        {view.options.map((opt, idx) => {
          const picked = idx === 0;
          return (
            <div
              key={opt}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.44rem',
                padding: '0.36rem 0.52rem',
                borderRadius: '8px',
                border: picked ? '1.5px solid var(--ck-accent)' : '1px solid var(--ck-border-soft)',
                backgroundColor: picked ? 'var(--ck-accent-soft)' : 'var(--ck-surface-solid)',
                fontSize: '0.7rem',
                color: 'var(--ck-ink)',
                fontWeight: picked ? 500 : 400,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
              }}
            >
              <span
                style={{
                  width: '11px',
                  height: '11px',
                  borderRadius: '50%',
                  border: picked ? '3.5px solid var(--ck-accent)' : '1.5px solid var(--ck-subtle)',
                  flexShrink: 0,
                  backgroundColor: 'var(--ck-surface-solid)',
                }}
              />
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{opt}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const MELT_GLYPHS = ['∑', 'π', '√', 'Δ', 'λ', '∞', 'A+', '98', '÷', '0', '1', '='];

function getMeltPhase(v) {
  const smoothstep = (t) => t * t * (3 - 2 * t);
  if (v < 0.36) {
    const raw = Math.max(0, Math.min(1, (0.36 - v) / 0.34));
    return { mode: 'bottom', amount: smoothstep(raw) };
  }
  if (v > 0.64) {
    const raw = Math.max(0, Math.min(1, (v - 0.64) / 0.34));
    return { mode: 'top', amount: smoothstep(raw) };
  }
  return { mode: 'solid', amount: 0 };
}

function PortalMeltCard({ card, idx, scrollProgress, prefersReduced, isDark = false }) {
  const canvasRef = useRef(null);

  const softMask = useTransform(scrollProgress, (v) => {
    if (prefersReduced) return 'none';
    const { mode, amount } = getMeltPhase(v);
    if (mode === 'solid' || amount <= 0.005) return 'none';
    const feather = 9;
    if (mode === 'bottom') {
      const solidEnd = Math.max(0, (1 - amount) * 100);
      const fadeEnd = Math.min(100, solidEnd + feather);
      return `linear-gradient(to bottom, #000 0%, #000 ${solidEnd.toFixed(1)}%, transparent ${fadeEnd.toFixed(1)}%, transparent 100%)`;
    }
    const startSolid = Math.min(100, amount * 100);
    const fadeStart = Math.max(0, startSolid - feather);
    return `linear-gradient(to bottom, transparent 0%, transparent ${fadeStart.toFixed(1)}%, #000 ${startSolid.toFixed(1)}%, #000 100%)`;
  });

  const cardOpacity = useTransform(scrollProgress, (v) => {
    if (prefersReduced) return 1;
    const { mode, amount } = getMeltPhase(v);
    if (mode === 'solid') return 1;
    return Math.max(0, 1 - Math.pow(amount, 2.4));
  });

  const beamTop = useTransform(scrollProgress, (v) => {
    const { mode, amount } = getMeltPhase(v);
    if (mode === 'bottom') return `${((1 - amount) * 100).toFixed(2)}%`;
    return `${(amount * 100).toFixed(2)}%`;
  });

  const beamOpacity = useTransform(scrollProgress, (v) => {
    if (prefersReduced) return 0;
    const { mode, amount } = getMeltPhase(v);
    if (mode === 'solid' || amount <= 0.01 || amount >= 0.99) return 0;
    return Number((Math.sin(Math.PI * amount) * 0.88).toFixed(3));
  });

  const drawFrame = React.useCallback(
    (v) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const targetW = Math.round(rect.width * dpr);
      const targetH = Math.round(rect.height * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, rect.width, rect.height);
      if (prefersReduced) return;

      const { mode, amount } = getMeltPhase(v);
      if (mode === 'solid' || amount <= 0.01 || amount >= 0.99) return;

      const isTopPhase = mode === 'top';
      const pad = 40;
      const cardH = rect.height - pad * 2;
      const frontierY = isTopPhase ? pad + amount * cardH : pad + (1 - amount) * cardH;
      const bandHeight = 148;
      const cellW = 16;
      const cellH = 15;
      const cols = Math.floor((rect.width - 16) / cellW);
      const rows = Math.floor(rect.height / cellH);
      const envelope = Math.sin(Math.PI * amount);

      ctx.font = '600 9.5px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      for (let r = 0; r < rows; r += 1) {
        const baseY = r * cellH + 8;
        const dist = isTopPhase ? frontierY - baseY : baseY - frontierY;
        if (dist < -6 || dist > bandHeight) continue;

        const norm = Math.max(0, dist / bandHeight);
        for (let c = 0; c < cols; c += 1) {
          const seed = Math.sin((r + 1) * 78.233 + (c + 1) * 45.164 + idx * 19.7) * 43758.5453;
          const rand = seed - Math.floor(seed);
          const density = 1 - norm * 0.88;
          if (rand > density * 0.72) continue;

          const driftMag = norm * (16 + rand * 26);
          const driftY = isTopPhase ? -driftMag : driftMag;
          const driftX = (rand - 0.5) * norm * 14;
          const alpha = envelope * (1 - norm) * (0.4 + rand * 0.52);
          const glyph = MELT_GLYPHS[(r * 7 + c * 3 + idx) % MELT_GLYPHS.length];

          ctx.fillStyle = isDark
            ? rand > 0.55
              ? `rgba(52, 211, 153, ${alpha.toFixed(2)})`
              : `rgba(241, 246, 243, ${(alpha * 0.72).toFixed(2)})`
            : rand > 0.6
              ? `rgba(13, 122, 95, ${alpha.toFixed(2)})`
              : `rgba(13, 17, 16, ${(alpha * 0.78).toFixed(2)})`;
          ctx.fillText(glyph, 12 + c * cellW + driftX, baseY + driftY);
        }
      }
    },
    [idx, prefersReduced, isDark]
  );

  useMotionValueEvent(scrollProgress, 'change', drawFrame);

  useEffect(() => {
    drawFrame(scrollProgress.get());
  }, [drawFrame, scrollProgress]);

  return (
    <div className="ck-portal-slot">
      <motion.div
        className="ck-portal-card"
        style={
          prefersReduced
            ? undefined
            : {
                maskImage: softMask,
                WebkitMaskImage: softMask,
                opacity: cardOpacity,
              }
        }
      >
        <div>
          <StandUpText
            as="h3"
            className="ck-serif"
            lines={[card.title]}
            style={{ fontSize: '1.85rem', fontWeight: 400, color: 'var(--ck-ink)', marginBottom: '0.45rem' }}
            prefersReduced={prefersReduced}
            letterStagger={0.025}
          />
          <p style={{ fontSize: '0.89rem', color: 'var(--ck-muted)', lineHeight: 1.55, margin: 0 }}>
            {card.desc}
          </p>
        </div>

        <Link
          to={card.to}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '0.87rem',
            fontWeight: 600,
            color: 'var(--ck-accent)',
            textDecoration: 'none',
          }}
        >
          {card.cta} <ArrowRight size={14} />
        </Link>
      </motion.div>

      {!prefersReduced && (
        <>
          <canvas ref={canvasRef} className="ck-melt-canvas" aria-hidden="true" />
          <motion.div
            className="ck-melt-beam"
            aria-hidden="true"
            style={{ top: beamTop, opacity: beamOpacity }}
          />
        </>
      )}
    </div>
  );
}

export default function Landing() {
  const [scriptIdx, setScriptIdx] = useState(0);
  const [accepted, setAccepted] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);
  const [fullscreenLock, setFullscreenLock] = useState(true);
  const [ocrIdx, setOcrIdx] = useState(0);
  const [examLang, setExamLang] = useState('FR');
  const [splitPct, setSplitPct] = useState(44);
  const [hoveredBucket, setHoveredBucket] = useState(6);
  const [deckStep, setDeckStep] = useState(0);
  const [deckDir, setDeckDir] = useState(1);
  const [deckPaused, setDeckPaused] = useState(false);
  const [deckTilt, setDeckTilt] = useState({ x: 0, y: 0 });
  const [touchStartX, setTouchStartX] = useState(null);
  const [viewportWidth, setViewportWidth] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1280
  );
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('cracko_landing_theme') === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });
  const [waterWave, setWaterWave] = useState(null);

  const stageRef = useRef(null);
  const integrityRef = useRef(null);
  const splitBoxRef = useRef(null);
  const portalGridRef = useRef(null);
  const waveTimerRef = useRef(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    try {
      localStorage.setItem('cracko_landing_theme', theme);
    } catch {
      // ignore storage unavailability
    }
  }, [theme]);

  useEffect(() => {
    return () => {
      if (waveTimerRef.current) clearTimeout(waveTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const onResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Infinite smooth 3D card deck auto-loop (pauses cleanly on hover/focus/interaction)
  useEffect(() => {
    if (prefersReduced || deckPaused) return undefined;
    const timer = setInterval(() => {
      setDeckDir(1);
      setDeckStep((prev) => (prev + 1) % 3);
    }, 5000);
    return () => clearInterval(timer);
  }, [prefersReduced, deckPaused]);

  const stepDeck = (delta) => {
    setDeckDir(delta >= 0 ? 1 : -1);
    setDeckStep((prev) => ((prev + delta) % 3 + 3) % 3);
  };

  const jumpDeckTo = (targetIdx) => {
    const cur = deckStep % 3;
    if (cur === targetIdx) return;
    const forward = (targetIdx - cur + 3) % 3;
    setDeckDir(forward === 1 ? 1 : -1);
    setDeckStep(targetIdx);
  };

  const handleDeckPointerMove = (e) => {
    if (prefersReduced || viewportWidth <= 760) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setDeckTilt({
      x: Math.max(-1, Math.min(1, nx)),
      y: Math.max(-1, Math.min(1, ny)),
    });
  };

  const handleDeckKeyDown = (e) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      stepDeck(-1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      stepDeck(1);
    }
  };

  const handleToggleTheme = (e) => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    const rect = e?.currentTarget?.getBoundingClientRect?.();
    const x = e?.clientX || (rect ? rect.left + rect.width / 2 : window.innerWidth - 48);
    const y = e?.clientY || (rect ? rect.top + rect.height / 2 : 36);
    const radius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    if (!prefersReduced) {
      if (waveTimerRef.current) clearTimeout(waveTimerRef.current);
      setWaterWave({ id: Date.now(), x, y, radius, toDark: nextTheme === 'dark' });
      waveTimerRef.current = setTimeout(() => setWaterWave(null), 2900);
    }

    runWaterThemeTransition(e, () => setTheme(nextTheme), { delayMs: 260 });
  };

  const updateSplitFromClientX = (clientX) => {
    const el = splitBoxRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSplitPct(Math.max(14, Math.min(86, pct)));
  };

  const handleSplitPointerDown = (e) => {
    e.preventDefault();
    updateSplitFromClientX(e.clientX);
    const onMove = (ev) => updateSplitFromClientX(ev.clientX);
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  // Smooth scroll-linked 3D parallax for the hero grading window
  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ['start end', 'end start'],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 24,
    mass: 0.35,
  });

  const windowY = useTransform(smoothProgress, [0, 0.5, 1], [38, 0, -28]);
  const windowScale = useTransform(smoothProgress, [0, 0.45, 1], [0.955, 1, 0.985]);
  const windowRotateX = useTransform(smoothProgress, [0, 0.45, 1], [8, 0, -2]);
  const scriptY = useTransform(smoothProgress, [0, 1], [18, -14]);
  const darkCardY = useTransform(smoothProgress, [0, 1], [46, -26]);

  // Subtle scroll-linked parallax for the Exam Integrity showcase
  const { scrollYProgress: integrityProgress } = useScroll({
    target: integrityRef,
    offset: ['start end', 'end start'],
  });
  const smoothIntegrity = useSpring(integrityProgress, {
    stiffness: 130,
    damping: 26,
    mass: 0.35,
  });
  const camY = useTransform(smoothIntegrity, [0, 1], [22, -16]);
  const logY = useTransform(smoothIntegrity, [0, 1], [36, -24]);

  // Global page scroll progress for seamless multi-landscape background cross-fade
  const { scrollYProgress: pageProgress } = useScroll();
  const smoothPage = useSpring(pageProgress, {
    stiffness: 90,
    damping: 26,
    mass: 0.4,
  });

  const morningOpacity = useTransform(smoothPage, [0.12, 0.28, 0.46, 0.58], [0, 1, 1, 0]);
  const goldenOpacity = useTransform(smoothPage, [0.42, 0.58, 0.76, 0.88], [0, 1, 1, 0]);
  const duskOpacity = useTransform(smoothPage, [0.74, 0.9, 1], [0, 1, 1]);

  // Bidirectional scroll-driven symbol melt across the 3 Portal cards (both top & bottom viewport edges)
  const { scrollYProgress: portalScroll } = useScroll({
    target: portalGridRef,
    offset: ['start end', 'end start'],
  });
  const smoothPortal = useSpring(portalScroll, {
    stiffness: 55,
    damping: 22,
    mass: 0.65,
  });

  const script = SCRIPTS[scriptIdx];

  const nextScript = () => {
    setAccepted(false);
    setScriptIdx((i) => (i + 1) % SCRIPTS.length);
  };

  return (
    <div className={`ck-root ${theme === 'dark' ? 'is-dark' : ''}`}>
      {/* Liquid SVG Displacement Filter for Water-Wave Dark Mode Transition */}
      <svg
        width="0"
        height="0"
        style={{ position: 'absolute', pointerEvents: 'none' }}
        aria-hidden="true"
      >
        <defs>
          <filter id="ck-liquid-ripple">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.015 0.022"
              numOctaves="2"
              result="noise"
            />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="28" />
          </filter>
        </defs>
      </svg>

      {/* Water-Drop Fall + Concentric Liquid Ripples when switching Light <-> Dark */}
      {waterWave && (
        <div key={waterWave.id} className="ck-water-overlay" aria-hidden="true">
          {/* Falling glossy water droplet plunging into toggle coordinates */}
          <div
            className={`ck-water-drop ${waterWave.toDark ? 'is-dark' : 'is-light'}`}
            style={{ left: waterWave.x, top: waterWave.y }}
          >
            <svg width="26" height="34" viewBox="0 0 26 34" fill="none">
              <defs>
                <radialGradient id="ck-drop-grad" cx="38%" cy="34%" r="65%">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
                  <stop
                    offset="42%"
                    stopColor={waterWave.toDark ? '#34D399' : '#6EE7B7'}
                    stopOpacity="0.88"
                  />
                  <stop
                    offset="100%"
                    stopColor={waterWave.toDark ? '#065F46' : '#0D7A5F'}
                    stopOpacity="0.95"
                  />
                </radialGradient>
              </defs>
              <path
                d="M13 2C13 2 24 14.5 24 22.2C24 28.2 19.1 32.5 13 32.5C6.9 32.5 2 28.2 2 22.2C2 14.5 13 2 13 2Z"
                fill="url(#ck-drop-grad)"
                stroke="rgba(255,255,255,0.65)"
                strokeWidth="1.2"
              />
              <ellipse cx="9.2" cy="19.5" rx="2.1" ry="4.2" fill="rgba(255,255,255,0.72)" transform="rotate(-14 9.2 19.5)" />
            </svg>
          </div>

          {/* Tight center splash ring + crown droplets at moment of drop impact */}
          <div
            className={`ck-water-splash-ring ${waterWave.toDark ? 'is-dark' : 'is-light'}`}
            style={{ left: waterWave.x, top: waterWave.y }}
          />
          <div
            className={`ck-water-beads ${waterWave.toDark ? 'is-dark' : 'is-light'}`}
            style={{ left: waterWave.x, top: waterWave.y }}
          >
            <span className="ck-water-bead b1" />
            <span className="ck-water-bead b2" />
            <span className="ck-water-bead b3" />
            <span className="ck-water-bead b4" />
            <span className="ck-water-bead b5" />
            <span className="ck-water-bead b6" />
          </div>

          {/* Concentric SVG-displaced water waves spreading across the whole page */}
          <div className="ck-water-ripples-layer">
            <div
              className={`ck-water-crest ${waterWave.toDark ? 'is-dark' : 'is-light'}`}
              style={{
                left: waterWave.x,
                top: waterWave.y,
                width: waterWave.radius * 1.96,
                height: waterWave.radius * 1.96,
              }}
            />
            <div
              className={`ck-water-wake is-w1 ${waterWave.toDark ? 'is-dark' : 'is-light'}`}
              style={{
                left: waterWave.x,
                top: waterWave.y,
                width: waterWave.radius * 1.66,
                height: waterWave.radius * 1.66,
              }}
            />
            <div
              className={`ck-water-wake is-w2 ${waterWave.toDark ? 'is-dark' : 'is-light'}`}
              style={{
                left: waterWave.x,
                top: waterWave.y,
                width: waterWave.radius * 1.34,
                height: waterWave.radius * 1.34,
              }}
            />
            <div
              className={`ck-water-wake is-w3 ${waterWave.toDark ? 'is-dark' : 'is-light'}`}
              style={{
                left: waterWave.x,
                top: waterWave.y,
                width: waterWave.radius * 1.02,
                height: waterWave.radius * 1.02,
              }}
            />
          </div>
        </div>
      )}

      {/* Scroll-Driven Multi-Landscape Atmospheric Backdrops */}
      <div className="ck-backdrop-stack" aria-hidden="true">
        {/* Layer 1: Dawn Mint-Blue & Apricot Painted Alpine Mountains (Hero) */}
        <div className="ck-bg-layer ck-bg-dawn" />

        {/* Layer 2: Morning Periwinkle Sky & Layered Mountains (Integrity) */}
        <motion.div
          className="ck-bg-layer ck-bg-morning"
          style={prefersReduced ? { opacity: 0 } : { opacity: morningOpacity }}
        />

        {/* Layer 3: Golden-Hour Honey-Amber & Sage Valleys (Grading & Portals) */}
        <motion.div
          className="ck-bg-layer ck-bg-golden"
          style={prefersReduced ? { opacity: 0 } : { opacity: goldenOpacity }}
        />

        {/* Layer 4: Seafoam-Teal & Dusty-Rose Dusk Horizon (FAQ & CTA) */}
        <motion.div
          className="ck-bg-layer ck-bg-dusk"
          style={prefersReduced ? { opacity: 0 } : { opacity: duskOpacity }}
        />

        {/* Soft Moonlight Twilight Veil active in Dark Mode */}
        <div className="ck-bg-night-veil" />
      </div>

      <div className="ck-content-layer">
      <Navbar theme={theme} onToggleTheme={handleToggleTheme} />

      {/* ================================================================
          HERO — Calm pastel sage-to-apricot atmospheric sky + split mockup
          ================================================================ */}
      <section className="ck-hero">
        <div className="ck-wrap ck-hero-inner">
          <a href="#features" className="ck-capsule">
            <span>AI Exam Preparation &amp; Assessment</span>
            <span style={{ width: '1px', height: '14px', backgroundColor: 'rgba(13,17,16,0.14)' }} />
            <span className="ck-capsule-accent">
              Explore Cracko <ArrowRight size={13} />
            </span>
          </a>

          <StandUpText
            as="h1"
            className="ck-hero-h1"
            lines={['Every exam,', 'fairly marked.']}
            inView={false}
            prefersReduced={prefersReduced}
            letterStagger={0.026}
            lineDelay={0.22}
          />

          <p className="ck-hero-sub">
            AI-assisted question generation, handwritten OCR evaluation, and local browser proctoring—designed calmly for students and educators.
          </p>

          <div
            style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', gap: '0.75rem' }}
          >
            <Link to="/login/student" className="ck-btn ck-btn-emerald ck-btn-lg">
              Start as student
            </Link>
            <Link to="/login/teacher" className="ck-btn ck-btn-text ck-btn-lg">
              Educator console <ArrowRight size={15} />
            </Link>
          </div>

          {/* Hero Split Product Preview with Scroll-Driven 3D Parallax */}
          <div className="ck-hero-stage" ref={stageRef}>
            <motion.div
              className="ck-window"
              style={
                prefersReduced
                  ? undefined
                  : {
                      y: windowY,
                      scale: windowScale,
                      rotateX: windowRotateX,
                      transformOrigin: 'center top',
                    }
              }
            >
              <div className="ck-window-bar">
                <span style={{ fontWeight: 500, color: 'var(--ck-ink)' }}>{script.course}</span>
                <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.7rem', color: 'var(--ck-accent)' }}>
                  Script {scriptIdx + 1} of {SCRIPTS.length}
                </span>
              </div>

              <div className="ck-window-grid">
                {/* Curved, spiral-bound notebook script sheet stack */}
                <motion.div
                  className="ck-script-stack"
                  style={prefersReduced ? undefined : { y: scriptY, willChange: 'transform' }}
                >
                  <div className="ck-script-under-sheet" aria-hidden="true" />
                  <div className="ck-script-paper">
                    {/* Curved horizontal notebook ruling */}
                    <svg className="ck-paper-lines-svg" aria-hidden="true">
                      <defs>
                        <pattern id="ck-curved-rules" width="440" height="32" patternUnits="userSpaceOnUse" y="18">
                          <path
                            d="M 0 30 Q 110 27.6 220 30 T 440 30"
                            fill="none"
                            className="ck-paper-rule-stroke"
                            strokeWidth="1.05"
                          />
                        </pattern>
                      </defs>
                      <rect width="100%" height="100%" fill="url(#ck-curved-rules)" />
                    </svg>

                    {/* Curved double vertical margin */}
                    <svg
                      className="ck-paper-margin-svg"
                      viewBox="0 0 24 400"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M 13 0 C 18 95, 8 210, 15 315 C 17 355, 13 385, 14 400"
                        fill="none"
                        className="ck-paper-margin-primary"
                        strokeWidth="1.4"
                      />
                      <path
                        d="M 17 0 C 22 95, 12 210, 19 315 C 21 355, 17 385, 18 400"
                        fill="none"
                        className="ck-paper-margin-secondary"
                        strokeWidth="0.9"
                      />
                    </svg>

                    {/* Left spiral wire coils */}
                    <div className="ck-paper-spiral" aria-hidden="true">
                      {Array.from({ length: 8 }).map((_, idx) => (
                        <svg key={idx} viewBox="0 0 34 30" className="ck-paper-coil-item">
                          <circle cx="25" cy="15" r="4.5" className="ck-paper-hole" />
                          <path
                            d="M 4 8 C 11 3, 26 7, 25 14 C 24 20, 12 21, 5 17"
                            fill="none"
                            className="ck-paper-coil-wire"
                            strokeWidth="2.1"
                            strokeLinecap="round"
                          />
                        </svg>
                      ))}
                    </div>

                    <div className="ck-paper-content">
                      <div className="ck-paper-meta-row">
                        <span>NAME: {script.name.toUpperCase()}</span>
                        <span>ID: {script.roll}</span>
                      </div>

                      {/* Curved double header divider */}
                      <svg
                        className="ck-paper-header-rule"
                        viewBox="0 0 420 14"
                        preserveAspectRatio="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M 2 7 Q 105 2 210 7 T 418 6"
                          fill="none"
                          className="ck-paper-header-stroke"
                          strokeWidth="1.25"
                        />
                        <path
                          d="M 10 10 Q 115 13.5 210 9.5 T 410 10.5"
                          fill="none"
                          className="ck-paper-header-stroke-soft"
                          strokeWidth="0.85"
                        />
                      </svg>

                      <div className="ck-paper-question">
                        Q1. {script.question}
                      </div>
                      <p className="ck-script-handwriting">
                        {script.answer}
                      </p>
                    </div>
                  </div>
                </motion.div>

                {/* Floating Dark AI Rubric Card */}
                <motion.div
                  className="ck-ai-dark-card"
                  style={prefersReduced ? undefined : { y: darkCardY, willChange: 'transform' }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                    <div>
                      <div style={{ fontSize: '0.94rem', fontWeight: 600, color: '#FFFFFF' }}>{script.name}</div>
                      <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.7rem', color: 'rgba(255,255,255,0.52)', marginTop: '2px' }}>
                        {script.roll}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.62rem', color: 'rgba(255,255,255,0.48)', letterSpacing: '0.08em' }}>
                        AI SCORE
                      </div>
                      <div className="ck-serif" style={{ fontSize: '2.1rem', lineHeight: 1, color: '#FFFFFF' }}>
                        {script.score}
                        <span style={{ fontSize: '1.1rem', color: 'rgba(255,255,255,0.45)' }}> / {script.outOf}</span>
                      </div>
                    </div>
                  </div>

                  <div
                    style={{
                      backgroundColor: 'rgba(255,255,255,0.06)',
                      border: '1px solid rgba(255,255,255,0.08)',
                      borderRadius: '11px',
                      padding: '0.8rem 0.9rem',
                      fontSize: '0.8rem',
                      lineHeight: 1.5,
                      color: 'rgba(255,255,255,0.82)',
                      marginBottom: '1rem',
                    }}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', color: '#6EE7B7', fontWeight: 600, fontSize: '0.72rem', marginBottom: '0.3rem' }}>
                      <Sparkles size={12} /> Rubric feedback
                    </span>
                    <div>{script.feedback}</div>
                  </div>

                  <div style={{ display: 'flex', gap: '0.55rem' }}>
                    <button
                      type="button"
                      onClick={() => setAccepted(true)}
                      style={{
                        flex: 1,
                        padding: '0.56rem 0.85rem',
                        borderRadius: '9px',
                        border: 'none',
                        backgroundColor: accepted ? '#10B981' : '#FFFFFF',
                        color: accepted ? '#FFFFFF' : '#0D1110',
                        fontWeight: 600,
                        fontSize: '0.82rem',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '5px',
                      }}
                    >
                      <Check size={14} /> {accepted ? 'Accepted' : 'Accept'}
                    </button>
                    <button
                      type="button"
                      onClick={nextScript}
                      style={{
                        flex: 1,
                        padding: '0.56rem 0.85rem',
                        borderRadius: '9px',
                        border: '1px solid rgba(255,255,255,0.16)',
                        backgroundColor: 'rgba(255,255,255,0.06)',
                        color: '#FFFFFF',
                        fontWeight: 500,
                        fontSize: '0.82rem',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '5px',
                      }}
                    >
                      Next script <ArrowRight size={13} />
                    </button>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ================================================================
          01 ─── EXAM INTEGRITY
          ================================================================ */}
      <section id="integrity" className="ck-section">
        <div className="ck-wrap">
          <div className="ck-eyebrow">
            <span className="ck-eyebrow-num">01</span>
            <span className="ck-eyebrow-line" />
            <span>EXAM INTEGRITY</span>
          </div>

          <div className="ck-split-header">
            <StandUpText
              lines={['No copy-paste.', 'No wandering eyes.']}
              prefersReduced={prefersReduced}
            />
            <motion.p
              initial={prefersReduced ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.08 }}
              transition={{ duration: 0.55, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
              style={{ fontSize: '0.96rem', color: 'var(--ck-muted)', lineHeight: 1.65, maxWidth: '46ch', margin: 0 }}
            >
              Local MediaPipe verification runs in the candidate’s browser with full-screen focus checks and a clear integrity log for educators to review.
            </motion.p>
          </div>

          <div className="ck-atmo-frame" ref={integrityRef} style={{ marginBottom: '2.5rem' }}>
            {/* Uploaded Face Scan Illustration Stage */}
            <motion.div
              className="ck-cam-stage"
              style={
                prefersReduced
                  ? { background: '#F59E0B' }
                  : { y: camY, willChange: 'transform', background: '#F59E0B' }
              }
            >
              <img
                src="/cracko-scan-illustration.jpg"
                alt="Face verification scan illustration"
                className="ck-cam-img"
                style={{ objectPosition: 'center 26%' }}
              />
              <div className="ck-verify-scan-line" aria-hidden="true" style={{ zIndex: 2 }} />
              <div className="ck-cam-scrim" aria-hidden="true" />

              {/* Top Overlay Pills */}
              <div
                style={{
                  position: 'absolute',
                  top: '14px',
                  left: '14px',
                  right: '14px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '0.5rem',
                  flexWrap: 'wrap',
                  zIndex: 2,
                }}
              >
                <span className="ck-cam-pill">
                  <span style={{ width: '7px', height: '7px', borderRadius: '50%', backgroundColor: '#F87171' }} />
                  <span style={{ fontWeight: 600 }}>Live</span>
                  <span style={{ opacity: 0.6 }}>&middot;</span>
                  <span>Rohan Sharma</span>
                  <span style={{ opacity: 0.6 }}>&middot;</span>
                  <span style={{ opacity: 0.85 }}>CS-201</span>
                </span>
                <span className="ck-cam-pill">
                  <ShieldCheck size={13} color="#6EE7B7" />
                  <span>AI protection on</span>
                </span>
              </div>

              {/* Bottom Overlay Controls */}
              <div
                style={{
                  position: 'absolute',
                  bottom: '14px',
                  left: '14px',
                  right: '14px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '0.5rem',
                  flexWrap: 'wrap',
                  zIndex: 2,
                }}
              >
                <span
                  style={{
                    fontFamily: "'JetBrains Mono', monospace",
                    fontSize: '0.68rem',
                    fontWeight: 500,
                    letterSpacing: '0.07em',
                    color: '#E6FFF5',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  <ScanFace size={14} color="#6EE7B7" />
                  FACE MESH &middot; 478 POINTS
                </span>

                <div className="ck-cam-pill" style={{ padding: '0.3rem 0.42rem 0.3rem 0.72rem' }}>
                  <Lock size={12} color="#E2E8F0" />
                  <span style={{ fontSize: '0.73rem' }}>Full-screen lock</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={fullscreenLock}
                    aria-label="Toggle full-screen lock"
                    className="ck-cam-toggle"
                    onClick={() => setFullscreenLock((v) => !v)}
                    style={{ backgroundColor: fullscreenLock ? '#10B981' : 'rgba(255,255,255,0.28)' }}
                  >
                    <span
                      className="ck-cam-toggle-knob"
                      style={{ left: fullscreenLock ? '17px' : '2px' }}
                    />
                  </button>
                </div>
              </div>
            </motion.div>

            {/* Right Frosted Integrity Log Panel */}
            <motion.div
              className="ck-log-panel"
              style={prefersReduced ? undefined : { y: logY, willChange: 'transform' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem', padding: '0 0.2rem' }}>
                <span style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--ck-ink)' }}>Integrity log</span>
                <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.7rem', color: 'var(--ck-subtle)' }}>
                  CS-201 &middot; Test 2
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                {[
                  { initials: 'RS', name: 'Rohan Sharma', pill: 'Looked away', detail: '3 s', bg: '#FEF3C7', fg: '#92400E', time: 'Now', icon: Eye, live: true },
                  { initials: 'SP', name: 'Sneha Patil', pill: 'Paste blocked', detail: 'Question 2', bg: '#E3F2EC', fg: '#0A7157', time: '10:14', icon: ClipboardX },
                  { initials: 'NV', name: 'Nikhil Verma', pill: 'Left full screen', detail: 'Logged', bg: '#FEE2E2', fg: '#991B1B', time: '10:09', icon: LogOut },
                  { initials: 'PN', name: 'Priya Nair', pill: 'Face not visible', detail: '2 s', bg: '#F1F5F4', fg: '#3E4B47', time: '10:02', icon: UserX },
                  { initials: 'AM', name: 'Arjun Mehta', pill: 'Paste blocked', detail: 'Question 4', bg: '#E3F2EC', fg: '#0A7157', time: '9:58', icon: ClipboardX },
                  { initials: 'KR', name: 'Kavya Reddy', pill: 'Looked away', detail: '4 s', bg: '#FEF3C7', fg: '#92400E', time: '9:51', icon: Eye },
                ].map((ev) => {
                  const EvIcon = ev.icon;
                  return (
                    <div key={`${ev.initials}-${ev.time}`} className={`ck-log-row ${ev.live ? 'is-live' : ''}`}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', minWidth: 0 }}>
                        <span
                          className="ck-log-avatar"
                          style={ev.live ? { backgroundColor: '#0D7A5F', color: '#FFFFFF' } : undefined}
                        >
                          {ev.initials}
                        </span>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--ck-ink)', lineHeight: 1.25 }}>
                            {ev.name}
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '3px', flexWrap: 'wrap' }}>
                            <span
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '4px',
                                fontSize: '0.69rem',
                                fontWeight: 600,
                                backgroundColor: ev.bg,
                                color: ev.fg,
                                padding: '0.14rem 0.5rem',
                                borderRadius: '9999px',
                              }}
                            >
                              <EvIcon size={10} />
                              {ev.pill}
                            </span>
                            <span style={{ fontSize: '0.7rem', color: 'var(--ck-subtle)' }}>{ev.detail}</span>
                          </div>
                        </div>
                      </div>
                      <span
                        style={{
                          fontFamily: "'JetBrains Mono', monospace",
                          fontSize: '0.7rem',
                          fontWeight: ev.live ? 600 : 400,
                          color: ev.live ? '#92400E' : '#7C8784',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {ev.time}
                      </span>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </div>

          <div className="ck-bento-3">
            {[
              { icon: Lock, title: 'Full-screen enforcement', desc: 'Monitors window focus and tab switches automatically with configurable strike limits.' },
              { icon: ScanFace, title: 'Browser-native vision', desc: 'MediaPipe runs locally so raw candidate webcam video never streams across the network.' },
              { icon: ShieldCheck, title: 'Human-first review', desc: 'Integrity logs highlight events for educator judgment rather than silently deducting marks.' },
            ].map((f, idx) => {
              const Icon = f.icon;
              return (
                <motion.div
                  key={f.title}
                  initial={prefersReduced ? false : { opacity: 0, y: 22 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.08 }}
                  transition={{ duration: 0.5, delay: idx * 0.09, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="ck-icon-tile">
                    <Icon size={19} />
                  </div>
                  <h3 style={{ fontSize: '1.05rem', fontWeight: 600, color: 'var(--ck-ink)', marginBottom: '0.4rem' }}>{f.title}</h3>
                  <p style={{ fontSize: '0.9rem', color: 'var(--ck-muted)', lineHeight: 1.6, margin: 0 }}>{f.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================================================================
          02 ─── GRADING, OCR & PRACTICE
          ================================================================ */}
      <section id="features" className="ck-section" style={{ paddingTop: '2.25rem', paddingBottom: '4rem' }}>
        <div className="ck-wrap">
          <div className="ck-eyebrow" style={{ marginBottom: '0.85rem' }}>
            <span className="ck-eyebrow-num">02</span>
            <span className="ck-eyebrow-line" />
            <span>GRADING &amp; PRACTICE</span>
          </div>

          <div className="ck-split-header" style={{ marginBottom: '1.85rem' }}>
            <StandUpText
              lines={['Built for the', 'whole classroom.']}
              style={{ fontSize: 'clamp(2.2rem, 4vw, 3.25rem)' }}
              prefersReduced={prefersReduced}
            />
            <motion.p
              initial={prefersReduced ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.08 }}
              transition={{ duration: 0.55, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
              style={{ fontSize: '0.92rem', color: 'var(--ck-muted)', lineHeight: 1.58, maxWidth: '42ch', margin: 0 }}
            >
              Handwritten answer OCR, live student exam previews, and class score analytics inside one calm workspace.
            </motion.p>
          </div>

          {/* Infinite Looping 3D Card Deck with Smooth 3D Motion & Depth */}
          <div
            className={`ck-deck-shell ${deckPaused ? 'is-paused' : ''}`}
            tabIndex={0}
            aria-roledescription="carousel"
            aria-label="Cracko classroom capabilities 3D deck"
            onKeyDown={handleDeckKeyDown}
            onMouseEnter={() => setDeckPaused(true)}
            onMouseLeave={() => {
              setDeckPaused(false);
              setDeckTilt({ x: 0, y: 0 });
            }}
            onFocusCapture={() => setDeckPaused(true)}
            onBlurCapture={() => setDeckPaused(false)}
            onTouchStart={(e) => setTouchStartX(e.touches?.[0]?.clientX ?? null)}
            onTouchEnd={(e) => {
              if (touchStartX === null) return;
              const endX = e.changedTouches?.[0]?.clientX;
              if (typeof endX === 'number') {
                const diff = endX - touchStartX;
                if (Math.abs(diff) > 36) stepDeck(diff < 0 ? 1 : -1);
              }
              setTouchStartX(null);
            }}
          >
            <div className="ck-deck-viewport" onPointerMove={handleDeckPointerMove}>
              <div className="ck-deck-floor-glow" aria-hidden="true" />
              {[
                {
                  id: 'ocr',
                  code: '01 / OCR',
                  hint: 'Click strips to scan',
                  title: 'Handwriting OCR',
                  content: (
                    <>
                      <div className="ck-ocr-stack">
                        {OCR_SAMPLES.map((sample, idx) => {
                          const isSelected = ocrIdx === idx;
                          return (
                            <button
                              key={sample.id}
                              type="button"
                              onClick={() => setOcrIdx(idx)}
                              onMouseEnter={() => setOcrIdx(idx)}
                              className={`ck-paper-wrap ${isSelected ? 'is-active' : ''}`}
                              style={{
                                transform: isSelected
                                  ? 'rotate(0deg) scale(1.02)'
                                  : `rotate(${sample.tilt})`,
                              }}
                            >
                              <span className="ck-read-badge">
                                <Check size={9} strokeWidth={3} /> Read
                              </span>
                              <span className={`ck-paper-cutout ${sample.tornClass}`}>
                                <img
                                  src={sample.img}
                                  alt={sample.alt}
                                  className="ck-paper-photo"
                                  loading="lazy"
                                />
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      <div className="ck-ocr-output">
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px', marginBottom: '0.24rem' }}>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '0.7rem', fontWeight: 600, color: 'var(--ck-accent)' }}>
                            <ScanLine size={12} />
                            <span>Read from handwriting</span>
                          </span>
                          <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.6rem', fontWeight: 600, color: 'var(--ck-accent)', backgroundColor: 'var(--ck-accent-soft)', padding: '0.1rem 0.42rem', borderRadius: '9999px' }}>
                            OCR ready
                          </span>
                        </div>
                        <div style={{ fontSize: '0.78rem', fontWeight: 500, color: 'var(--ck-ink)', lineHeight: 1.35, fontFamily: "'Inter', sans-serif" }}>
                          {OCR_SAMPLES[ocrIdx].decoded}
                        </div>
                      </div>
                    </>
                  ),
                },
                {
                  id: 'split',
                  code: '02 / Exam Preview',
                  hint: 'Drag divider · Switch lang',
                  title: 'Live Exam View',
                  content: (
                    <>
                      <div className="ck-split-topbar">
                        <span className="ck-split-badge">Your exam</span>
                        <span className="ck-split-badge">What students see</span>
                      </div>

                      <div
                        ref={splitBoxRef}
                        className="ck-split-viewport"
                        onPointerDown={(e) => {
                          e.stopPropagation();
                          handleSplitPointerDown(e);
                        }}
                        role="slider"
                        aria-label="Drag to compare original exam and student language view"
                        aria-valuemin={14}
                        aria-valuemax={86}
                        aria-valuenow={Math.round(splitPct)}
                      >
                        <SplitExamPane
                          view={EXAM_TRANSLATIONS.EN}
                          clipPath={`inset(0 ${100 - splitPct}% 0 0)`}
                        />
                        <SplitExamPane
                          view={EXAM_TRANSLATIONS[examLang] || EXAM_TRANSLATIONS.FR}
                          clipPath={`inset(0 0 0 ${splitPct}%)`}
                        />

                        {/* Draggable Divider Line & Handle */}
                        <div className="ck-split-divider" style={{ left: `${splitPct}%` }}>
                          <div className="ck-split-handle">
                            <ChevronLeft size={10} strokeWidth={2.5} style={{ marginRight: '-2px' }} />
                            <ChevronRight size={10} strokeWidth={2.5} style={{ marginLeft: '-2px' }} />
                          </div>
                        </div>
                      </div>

                      <div className="ck-lang-bar" role="tablist" aria-label="Preview exam language">
                        {LANG_CODES.map((code) => (
                          <button
                            key={code}
                            type="button"
                            role="tab"
                            aria-selected={examLang === code}
                            onClick={() => setExamLang(code)}
                            className={`ck-lang-pill ${examLang === code ? 'is-active' : ''}`}
                          >
                            {code}
                          </button>
                        ))}
                      </div>
                    </>
                  ),
                },
                {
                  id: 'analytics',
                  code: '03 / Analytics',
                  hint: 'Hover bars to inspect',
                  title: 'Score Distribution',
                  content: (
                    <div className="ck-dist-card">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
                        <div>
                          <div style={{ fontSize: '0.86rem', fontWeight: 600, color: 'var(--ck-ink)', lineHeight: 1.2 }}>
                            Score distribution
                          </div>
                          <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.63rem', color: 'var(--ck-subtle)', marginTop: '2px' }}>
                            CS-201 &middot; 496 submissions
                          </div>
                        </div>
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            padding: '0.18rem 0.52rem',
                            borderRadius: '9999px',
                            backgroundColor: 'var(--ck-accent-soft)',
                            border: '1px solid var(--ck-border-soft)',
                            color: 'var(--ck-accent)',
                            fontSize: '0.64rem',
                            fontWeight: 600,
                            whiteSpace: 'nowrap',
                          }}
                        >
                          <span style={{ letterSpacing: '1px', opacity: 0.7 }}>•••</span> Average 71%
                        </span>
                      </div>

                      <div style={{ position: 'relative', paddingTop: '0.25rem' }}>
                        <div
                          style={{
                            position: 'absolute',
                            top: '-2px',
                            left: `${Math.min(72, Math.max(18, hoveredBucket * 10 + 5))}%`,
                            transform: 'translateX(-50%)',
                            backgroundColor: 'var(--ck-surface-solid)',
                            border: '1px solid var(--ck-border-soft)',
                            borderRadius: '8px',
                            padding: '0.24rem 0.5rem',
                            boxShadow: '0 6px 14px -6px rgba(13, 17, 16, 0.2)',
                            zIndex: 4,
                            pointerEvents: 'none',
                            transition: 'left 160ms ease',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          <div style={{ fontSize: '0.64rem', fontWeight: 600, color: 'var(--ck-ink)', lineHeight: 1.15 }}>
                            {SCORE_BUCKETS[hoveredBucket].range}
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.6rem', color: 'var(--ck-muted)', marginTop: '1px' }}>
                            <span style={{ width: '5px', height: '5px', borderRadius: '50%', backgroundColor: 'var(--ck-accent)' }} />
                            {SCORE_BUCKETS[hoveredBucket].count} students
                          </div>
                        </div>

                        <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'flex-end', height: '94px', paddingTop: '1.7rem' }}>
                          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', height: '100%', fontFamily: "'JetBrains Mono', monospace", fontSize: '0.56rem', color: '#94A3B8', paddingBottom: '2px' }}>
                            <span>120</span>
                            <span>60</span>
                            <span>0</span>
                          </div>

                          <div style={{ flex: 1, position: 'relative', height: '100%', display: 'grid', gridTemplateColumns: 'repeat(10, 1fr)', gap: '4px', alignItems: 'flex-end', borderBottom: '1px solid #E2E8F0' }}>
                            <div
                              aria-hidden="true"
                              style={{
                                position: 'absolute',
                                left: '71%',
                                top: '-3px',
                                bottom: 0,
                                borderLeft: '1.5px dashed rgba(13, 122, 95, 0.55)',
                                pointerEvents: 'none',
                                zIndex: 2,
                              }}
                            >
                              <span style={{ position: 'absolute', top: '-3px', left: '-3.5px', width: '5px', height: '5px', borderRadius: '50%', backgroundColor: '#0D7A5F' }} />
                            </div>

                            {SCORE_BUCKETS.map((b, idx) => {
                              const isHot = hoveredBucket === idx;
                              const pctH = Math.max(8, Math.round((b.count / 124) * 100));
                              return (
                                <div
                                  key={b.range}
                                  onMouseEnter={() => setHoveredBucket(idx)}
                                  onClick={() => setHoveredBucket(idx)}
                                  title={`${b.range}: ${b.count} students`}
                                  className="ck-hist-bar"
                                  style={{
                                    height: `${pctH}%`,
                                    backgroundColor: isHot ? '#0D7A5F' : idx >= 5 ? '#A7D7C5' : '#D5EAE2',
                                  }}
                                />
                              );
                            })}
                          </div>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', paddingLeft: '1.45rem', marginTop: '3px', fontFamily: "'JetBrains Mono', monospace", fontSize: '0.56rem', color: '#94A3B8' }}>
                          <span>0</span>
                          <span>50</span>
                          <span>100</span>
                        </div>
                      </div>

                      <div style={{ borderTop: '1px solid var(--ck-border-soft)', paddingTop: '0.48rem' }}>
                        <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.56rem', fontWeight: 600, color: 'var(--ck-subtle)', letterSpacing: '0.08em', marginBottom: '0.32rem' }}>
                          HARDEST QUESTIONS
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.28rem' }}>
                          {[
                            { q: '4', pct: '38%', w: '38%', bar: '#F59E0B' },
                            { q: '7', pct: '52%', w: '52%', bar: '#FBBF24' },
                          ].map((row) => (
                            <div key={row.q} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.67rem' }}>
                              <span style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 600, color: 'var(--ck-body)', width: '10px' }}>
                                {row.q}
                              </span>
                              <div style={{ flex: 1, height: '4.5px', borderRadius: '9999px', backgroundColor: 'var(--ck-surface-soft)', overflow: 'hidden' }}>
                                <div style={{ height: '100%', width: row.w, borderRadius: '9999px', backgroundColor: row.bar }} />
                              </div>
                              <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.64rem', color: 'var(--ck-body)' }}>
                                {row.pct}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', alignItems: 'center' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '0.22rem 0.52rem', borderRadius: '9999px', backgroundColor: '#FEF3C7', color: '#92400E', fontSize: '0.63rem', fontWeight: 600 }}>
                          <TrendingUp size={10} />
                          <span>Q4 &middot; 38% avg</span>
                        </div>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '0.22rem 0.52rem', borderRadius: '9999px', backgroundColor: '#FEE2E2', color: '#991B1B', fontSize: '0.63rem', fontWeight: 600 }}>
                          <span style={{ display: 'inline-flex', alignItems: 'center' }}>
                            <span style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: '#FCA5A5', color: '#7F1D1D', fontSize: '0.48rem', fontWeight: 700, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', border: '1px solid #FFFFFF' }}>
                              A
                            </span>
                            <span style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: '#FDBA74', color: '#7C2D12', fontSize: '0.48rem', fontWeight: 700, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', border: '1px solid #FFFFFF', marginLeft: '-4px' }}>
                              R
                            </span>
                          </span>
                          <span>24 need help</span>
                        </div>
                      </div>
                    </div>
                  ),
                },
              ].map((card, idx) => {
                const rel = ((idx - deckStep) % 3 + 3) % 3; // 0: center, 1: right, 2: left
                const isCenter = rel === 0;
                const spreadX = viewportWidth <= 600 ? 48 : viewportWidth <= 960 ? 190 : 296;
                const xTarget = isCenter ? 0 : rel === 1 ? spreadX : -spreadX;
                const rotateYTarget = isCenter
                  ? deckTilt.x * 5.5
                  : rel === 1
                    ? -22
                    : 22;
                const rotateXTarget = isCenter ? -deckTilt.y * 4.5 : -2;
                const scaleTarget = isCenter ? 1 : viewportWidth <= 600 ? 0.88 : 0.84;
                const zTarget = isCenter ? 75 : -115;
                const zIndexVal = isCenter ? 10 : deckDir > 0 ? (rel === 2 ? 6 : 2) : (rel === 1 ? 6 : 2);

                return (
                  <motion.div
                    key={card.id}
                    className={`ck-showcase-tray ck-deck-card ${isCenter ? 'is-center' : 'is-flank'}`}
                    onClick={!isCenter ? () => stepDeck(rel === 1 ? 1 : -1) : undefined}
                    initial={false}
                    animate={
                      prefersReduced
                        ? { x: xTarget, scale: scaleTarget, opacity: isCenter ? 1 : 0.85 }
                        : {
                            x: xTarget,
                            y: isCenter ? 0 : 12,
                            z: zTarget,
                            scale: scaleTarget,
                            rotateX: rotateXTarget,
                            rotateY: rotateYTarget,
                            opacity: isCenter ? 1 : 0.9,
                          }
                    }
                    transition={{
                      type: 'spring',
                      stiffness: 145,
                      damping: 23,
                      mass: 0.92,
                    }}
                    style={{
                      zIndex: zIndexVal,
                      transformStyle: 'preserve-3d',
                      cursor: isCenter ? 'default' : 'pointer',
                    }}
                    aria-hidden={!isCenter}
                  >
                    <div
                      className="ck-deck-card-inner"
                      style={{ pointerEvents: isCenter ? 'auto' : 'none' }}
                    >
                      {card.content}
                    </div>
                    <div className="ck-deck-caption">
                      <span className="ck-deck-caption-left">
                        <span className="ck-deck-dot" />
                        <span>{card.code}</span>
                      </span>
                      {isCenter && (
                        <span className="ck-deck-hint">{card.hint}</span>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {/* Deck Navigation Controls */}
            <div className="ck-deck-controls">
              <button
                type="button"
                className="ck-deck-arrow"
                onClick={() => stepDeck(-1)}
                aria-label="Previous feature card"
              >
                <ChevronLeft size={15} />
              </button>

              <div className="ck-deck-pills" role="tablist" aria-label="Feature card selector">
                {[
                  { id: 'ocr', label: '01 / OCR' },
                  { id: 'split', label: '02 / Preview' },
                  { id: 'analytics', label: '03 / Analytics' },
                ].map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={deckStep === idx}
                    onClick={() => jumpDeckTo(idx)}
                    className={`ck-deck-pill ${deckStep === idx ? 'is-active' : ''}`}
                  >
                    <span className="ck-deck-pill-dot" />
                    <span>{item.label}</span>
                    {deckStep === idx && !prefersReduced && (
                      <span key={`prog-${deckStep}`} className="ck-deck-pill-progress" aria-hidden="true" />
                    )}
                  </button>
                ))}
              </div>

              <button
                type="button"
                className="ck-deck-arrow"
                onClick={() => stepDeck(1)}
                aria-label="Next feature card"
              >
                <ChevronRight size={15} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================
          03 ─── PORTALS
          ================================================================ */}
      <section id="portals" className="ck-section" style={{ paddingTop: '2.5rem' }}>
        <div className="ck-wrap">
          <div className="ck-eyebrow">
            <span className="ck-eyebrow-num">03</span>
            <span className="ck-eyebrow-line" />
            <span>PORTALS</span>
          </div>

          <StandUpText
            lines={['One platform.', 'Three dedicated roles.']}
            style={{ marginBottom: '2.25rem' }}
            prefersReduced={prefersReduced}
          />

          <div className="ck-portal-wrap">
            <div className="ck-bento-3" ref={portalGridRef}>
              {[
                {
                  title: 'Students',
                  desc: 'Take assigned exams, practice privately with AI, and inspect full scorecards.',
                  cta: 'Open student portal',
                  to: '/login/student',
                },
                {
                  title: 'Educators',
                  desc: 'Create tests in a 4-step wizard, schedule windows, and audit proctoring logs.',
                  cta: 'Open teacher console',
                  to: '/login/teacher',
                },
                {
                  title: 'Admins',
                  desc: 'Approve student and faculty registrations and export institutional rosters.',
                  cta: 'Open admin console',
                  to: '/login/admin',
                },
              ].map((card, idx) => (
                <PortalMeltCard
                  key={card.title}
                  card={card}
                  idx={idx}
                  scrollProgress={smoothPortal}
                  prefersReduced={prefersReduced}
                  isDark={theme === 'dark'}
                />
              ))}
            </div>

            <motion.div
              className="ck-portal-card-emerald"
              initial={prefersReduced ? false : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.08 }}
              transition={{ duration: 0.55, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            >
              <div>
                <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.7rem', color: '#B7F0DC', letterSpacing: '0.09em', marginBottom: '0.5rem' }}>
                  INCLUDED FOR LEARNERS
                </div>
                <StandUpText
                  as="h3"
                  className="ck-serif"
                  lines={['Cracko Practice Studio.']}
                  style={{ fontSize: 'clamp(1.85rem, 3vw, 2.5rem)', color: '#FFFFFF', lineHeight: 1.05, marginBottom: '0.45rem' }}
                  prefersReduced={prefersReduced}
                />
                <p style={{ fontSize: '0.94rem', color: 'rgba(255,255,255,0.82)', margin: 0, maxWidth: '46ch' }}>
                  Generate custom tests on any topic with instant grading and step-by-step explanations.
                </p>
              </div>
              <Link to="/signup/student" className="ck-btn ck-btn-white ck-btn-lg">
                Create student account <ArrowRight size={15} />
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ================================================================
          04 ─── FAQ
          ================================================================ */}
      <section id="faq" className="ck-section" style={{ paddingTop: '2.5rem' }}>
        <div className="ck-wrap ck-faq-grid">
          <div>
            <div className="ck-eyebrow">
              <span className="ck-eyebrow-num">04</span>
              <span className="ck-eyebrow-line" />
              <span>FAQ</span>
            </div>
            <StandUpText
              lines={['Frequently', 'asked questions']}
              style={{ marginBottom: '1rem' }}
              prefersReduced={prefersReduced}
            />
            <Link to="/signup/student" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem', fontWeight: 600, color: 'var(--ck-accent)', textDecoration: 'none' }}>
              Get started with Cracko <ArrowRight size={14} />
            </Link>
          </div>

          <motion.div
            className="ck-faq-card"
            initial={prefersReduced ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.72)',
              backdropFilter: 'blur(14px)',
              WebkitBackdropFilter: 'blur(14px)',
              border: '1px solid rgba(255, 255, 255, 0.86)',
              borderRadius: '22px',
              padding: '0.25rem 1.65rem',
              boxShadow: '0 14px 36px -22px rgba(13, 17, 16, 0.14)',
            }}
          >
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="ck-faq-row">
                  <button
                    type="button"
                    className="ck-faq-btn"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    aria-expanded={isOpen}
                  >
                    <span style={{ display: 'flex', alignItems: 'baseline', gap: '1rem' }}>
                      <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.74rem', color: 'var(--ck-subtle)' }}>
                        0{idx + 1}
                      </span>
                      <span>{item.q}</span>
                    </span>
                    <span className="ck-faq-plus">
                      {isOpen ? <Minus size={14} /> : <Plus size={14} />}
                    </span>
                  </button>
                  {isOpen && (
                    <p style={{ padding: '0 0 1.3rem 2.25rem', fontSize: '0.92rem', lineHeight: 1.65, color: 'var(--ck-muted)', margin: 0 }}>
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* ================================================================
          CLOSING CTA — Echoes Hero Atmospheric Horizon
          ================================================================ */}
      <section className="ck-closing">
        <div className="ck-wrap" style={{ position: 'relative', zIndex: 2 }}>
          <StandUpText
            lines={['Give every exam', 'calm clarity.']}
            className="ck-serif"
            style={{ fontSize: 'clamp(2.65rem, 5vw, 4.15rem)', lineHeight: 1.0, color: 'var(--ck-ink)', marginBottom: '1rem' }}
            prefersReduced={prefersReduced}
          />
          <motion.p
            initial={prefersReduced ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.5, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            style={{ fontSize: '1rem', color: 'var(--ck-muted)', maxWidth: '46ch', margin: '0 auto 2rem' }}
          >
            Sign in as a student to practice right away, or open the educator console to publish your next assessment.
          </motion.p>
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.5, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
            style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', gap: '0.85rem' }}
          >
            <Link to="/signup/student" className="ck-btn ck-btn-emerald ck-btn-lg">
              Create student account <ArrowRight size={15} />
            </Link>
            <Link to="/signup/teacher" className="ck-btn ck-btn-text ck-btn-lg">
              Register as educator <ArrowRight size={15} />
            </Link>
          </motion.div>
        </div>
      </section>

      <Footer theme={theme} />
      </div>
    </div>
  );
}
