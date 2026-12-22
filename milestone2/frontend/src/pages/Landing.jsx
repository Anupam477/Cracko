import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform, useSpring, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Check,
  Lock,
  ScanFace,
  ShieldCheck,
  Sparkles,
  FileScan,
  BarChart3,
  Plus,
  Minus,
  Eye,
  ClipboardX,
  LogOut,
  UserX,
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

const DIFFICULTIES = ['Easy', 'Medium', 'Hard'];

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

export default function Landing() {
  const [scriptIdx, setScriptIdx] = useState(0);
  const [accepted, setAccepted] = useState(false);
  const [practiceDiff, setPracticeDiff] = useState('Medium');
  const [openFaq, setOpenFaq] = useState(0);
  const [fullscreenLock, setFullscreenLock] = useState(true);

  const stageRef = useRef(null);
  const integrityRef = useRef(null);
  const prefersReduced = useReducedMotion();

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

  const script = SCRIPTS[scriptIdx];

  const nextScript = () => {
    setAccepted(false);
    setScriptIdx((i) => (i + 1) % SCRIPTS.length);
  };

  return (
    <div className="ck-root">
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
      </div>

      <div className="ck-content-layer">
      <Navbar />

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

          <h1 className="ck-hero-h1" style={{ perspective: '700px' }}>
            {['Every exam,', 'fairly marked.'].map((line, lineIdx) => (
              <span key={line} style={{ display: 'block', overflow: 'hidden', padding: '0.08em 0' }}>
                {line.split('').map((ch, i) => (
                  <motion.span
                    key={`${lineIdx}-${i}`}
                    style={{
                      display: 'inline-block',
                      transformOrigin: 'bottom center',
                      willChange: 'transform, opacity',
                      whiteSpace: ch === ' ' ? 'pre' : 'normal',
                    }}
                    initial={prefersReduced ? false : { opacity: 0, y: 26, rotateX: 68 }}
                    animate={{ opacity: 1, y: 0, rotateX: 0 }}
                    transition={{
                      duration: 0.52,
                      delay: (lineIdx * 0.22) + i * 0.026,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  >
                    {ch === ' ' ? '\u00A0' : ch}
                  </motion.span>
                ))}
              </span>
            ))}
          </h1>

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
                <span style={{ fontWeight: 500, color: '#0D1110' }}>{script.course}</span>
                <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.7rem', color: '#0D7A5F' }}>
                  Script {scriptIdx + 1} of {SCRIPTS.length}
                </span>
              </div>

              <div className="ck-window-grid">
                {/* Light handwritten-style script paper */}
                <motion.div
                  className="ck-script-paper"
                  style={prefersReduced ? undefined : { y: scriptY, willChange: 'transform' }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', fontFamily: "'JetBrains Mono', monospace", fontSize: '0.7rem', color: '#64706D' }}>
                    <span>NAME: {script.name.toUpperCase()}</span>
                    <span>ID: {script.roll}</span>
                  </div>
                  <div style={{ fontSize: '0.84rem', fontWeight: 600, color: '#0D1110', marginBottom: '0.8rem' }}>
                    Q1. {script.question}
                  </div>
                  <p style={{ fontFamily: "'Embolism Spark', 'EB Garamond', Georgia, serif", fontSize: '1.22rem', lineHeight: 1.72, color: '#1F3A34', margin: 0 }}>
                    {script.answer}
                  </p>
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
            <h2 className="ck-h2">
              No copy-paste.
              <br />
              No wandering eyes.
            </h2>
            <p style={{ fontSize: '0.96rem', color: '#5A6260', lineHeight: 1.65, maxWidth: '46ch', margin: 0 }}>
              Local MediaPipe verification runs in the candidate’s browser with full-screen focus checks and a clear integrity log for educators to review.
            </p>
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
                <span style={{ fontSize: '0.88rem', fontWeight: 600, color: '#0D1110' }}>Integrity log</span>
                <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.7rem', color: '#717A77' }}>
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
                          <div style={{ fontSize: '0.82rem', fontWeight: 600, color: '#0D1110', lineHeight: 1.25 }}>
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
                            <span style={{ fontSize: '0.7rem', color: '#64706D' }}>{ev.detail}</span>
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
            ].map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.title}>
                  <div className="ck-icon-tile">
                    <Icon size={19} />
                  </div>
                  <h3 style={{ fontSize: '1.05rem', fontWeight: 600, color: '#0D1110', marginBottom: '0.4rem' }}>{f.title}</h3>
                  <p style={{ fontSize: '0.9rem', color: '#5A6260', lineHeight: 1.6, margin: 0 }}>{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================================================================
          02 ─── GRADING, OCR & PRACTICE
          ================================================================ */}
      <section id="features" className="ck-section" style={{ paddingTop: '2.5rem' }}>
        <div className="ck-wrap">
          <div className="ck-eyebrow">
            <span className="ck-eyebrow-num">02</span>
            <span className="ck-eyebrow-line" />
            <span>GRADING &amp; PRACTICE</span>
          </div>

          <div className="ck-split-header">
            <h2 className="ck-h2">
              Built for the
              <br />
              whole classroom.
            </h2>
            <p style={{ fontSize: '0.96rem', color: '#5A6260', lineHeight: 1.65, maxWidth: '46ch', margin: 0 }}>
              Combine handwritten photo uploads, dynamic AI practice sets, and crisp scorecards inside one unified workflow.
            </p>
          </div>

          <div className="ck-bento-3">
            {/* OCR Card */}
            <div className="ck-soft-card">
              <div>
                <div className="ck-icon-tile" style={{ backgroundColor: '#FFFFFF' }}>
                  <FileScan size={19} />
                </div>
                <h3 style={{ fontSize: '1.15rem', fontWeight: 600, color: '#0D1110', marginBottom: '0.4rem' }}>Read from handwriting</h3>
                <p style={{ fontSize: '0.88rem', color: '#5A6260', lineHeight: 1.55, margin: 0 }}>
                  Snap a photo, upload an image, or press Ctrl+V right inside written questions.
                </p>
              </div>
              <div style={{ backgroundColor: '#FFFFFF', borderRadius: '14px', padding: '1rem', border: '1px solid #E3E8E6', fontFamily: "'Embolism Spark', 'EB Garamond', Georgia, serif", fontSize: '1.14rem', color: '#1F3A34' }}>
                “F = m × a — net force equals mass times acceleration.”
              </div>
            </div>

            {/* Interactive Practice Card */}
            <div className="ck-soft-card">
              <div>
                <div className="ck-icon-tile" style={{ backgroundColor: '#FFFFFF' }}>
                  <Sparkles size={19} />
                </div>
                <h3 style={{ fontSize: '1.15rem', fontWeight: 600, color: '#0D1110', marginBottom: '0.4rem' }}>AI Practice Studio</h3>
                <p style={{ fontSize: '0.88rem', color: '#5A6260', lineHeight: 1.55, margin: 0 }}>
                  Students generate private timed sets by topic and difficulty anytime.
                </p>
              </div>
              <div style={{ backgroundColor: '#FFFFFF', borderRadius: '14px', padding: '0.9rem', border: '1px solid #E3E8E6' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.35rem', marginBottom: '0.7rem' }}>
                  {DIFFICULTIES.map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setPracticeDiff(d)}
                      style={{
                        border: 'none',
                        borderRadius: '7px',
                        padding: '0.42rem 0.25rem',
                        fontSize: '0.76rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                        backgroundColor: practiceDiff === d ? '#0D7A5F' : '#F2F6F4',
                        color: practiceDiff === d ? '#FFFFFF' : '#4B5552',
                      }}
                    >
                      {d}
                    </button>
                  ))}
                </div>
                <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.7rem', color: '#64706D', textAlign: 'center' }}>
                  {practiceDiff} • MCQ + Written • Instant review
                </div>
              </div>
            </div>

            {/* Score Breakdown Card */}
            <div className="ck-soft-card">
              <div>
                <div className="ck-icon-tile" style={{ backgroundColor: '#FFFFFF' }}>
                  <BarChart3 size={19} />
                </div>
                <h3 style={{ fontSize: '1.15rem', fontWeight: 600, color: '#0D1110', marginBottom: '0.4rem' }}>Instant scorecards</h3>
                <p style={{ fontSize: '0.88rem', color: '#5A6260', lineHeight: 1.55, margin: 0 }}>
                  Objective and written splits with full per-question explanations.
                </p>
              </div>
              <div style={{ backgroundColor: '#FFFFFF', borderRadius: '14px', padding: '1rem', border: '1px solid #E3E8E6', display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                {[
                  { label: 'Q1 • Balanced BST', pct: '92%', w: '92%' },
                  { label: 'Q2 • SQL Joins', pct: '74%', w: '74%' },
                  { label: 'Q3 • Scheduling', pct: '85%', w: '85%' },
                ].map((b) => (
                  <div key={b.label}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.73rem', color: '#4B5552', marginBottom: '3px' }}>
                      <span>{b.label}</span>
                      <span style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 600, color: '#0D7A5F' }}>{b.pct}</span>
                    </div>
                    <div style={{ height: '6px', borderRadius: '9999px', backgroundColor: '#EBF1EE', overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: b.w, borderRadius: '9999px', backgroundColor: '#109976' }} />
                    </div>
                  </div>
                ))}
              </div>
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

          <h2 className="ck-h2" style={{ marginBottom: '2.25rem' }}>
            One platform.
            <br />
            Three dedicated roles.
          </h2>

          <div className="ck-portal-wrap">
            <div className="ck-bento-3">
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
              ].map((p) => (
                <div key={p.title} className="ck-portal-card">
                  <div>
                    <h3 style={{ fontFamily: "'Embolism Spark', 'EB Garamond', Georgia, serif", fontSize: '1.85rem', fontWeight: 400, color: '#0D1110', marginBottom: '0.45rem' }}>
                      {p.title}
                    </h3>
                    <p style={{ fontSize: '0.89rem', color: '#5A6260', lineHeight: 1.55, margin: 0 }}>
                      {p.desc}
                    </p>
                  </div>
                  <Link to={p.to} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.87rem', fontWeight: 600, color: '#0D7A5F', textDecoration: 'none' }}>
                    {p.cta} <ArrowRight size={14} />
                  </Link>
                </div>
              ))}
            </div>

            <div className="ck-portal-card-emerald">
              <div>
                <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.7rem', color: '#B7F0DC', letterSpacing: '0.09em', marginBottom: '0.5rem' }}>
                  INCLUDED FOR LEARNERS
                </div>
                <h3 className="ck-serif" style={{ fontSize: 'clamp(1.85rem, 3vw, 2.5rem)', color: '#FFFFFF', lineHeight: 1.05, marginBottom: '0.45rem' }}>
                  Cracko Practice Studio.
                </h3>
                <p style={{ fontSize: '0.94rem', color: 'rgba(255,255,255,0.82)', margin: 0, maxWidth: '46ch' }}>
                  Generate custom tests on any topic with instant grading and step-by-step explanations.
                </p>
              </div>
              <Link to="/signup/student" className="ck-btn ck-btn-white ck-btn-lg">
                Create student account <ArrowRight size={15} />
              </Link>
            </div>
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
            <h2 className="ck-h2" style={{ marginBottom: '1rem' }}>
              Frequently
              <br />
              asked questions
            </h2>
            <Link to="/signup/student" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem', fontWeight: 600, color: '#0D7A5F', textDecoration: 'none' }}>
              Get started with Cracko <ArrowRight size={14} />
            </Link>
          </div>

          <div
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
                      <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.74rem', color: '#8A9491' }}>
                        0{idx + 1}
                      </span>
                      <span>{item.q}</span>
                    </span>
                    <span className="ck-faq-plus">
                      {isOpen ? <Minus size={14} /> : <Plus size={14} />}
                    </span>
                  </button>
                  {isOpen && (
                    <p style={{ padding: '0 0 1.3rem 2.25rem', fontSize: '0.92rem', lineHeight: 1.65, color: '#5A6260', margin: 0 }}>
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================================================================
          CLOSING CTA — Echoes Hero Atmospheric Horizon
          ================================================================ */}
      <section className="ck-closing">
        <div className="ck-wrap" style={{ position: 'relative', zIndex: 2 }}>
          <h2 className="ck-serif" style={{ fontSize: 'clamp(2.65rem, 5vw, 4.15rem)', lineHeight: 1.0, color: '#0D1110', marginBottom: '1rem' }}>
            Give every exam
            <br />
            calm clarity.
          </h2>
          <p style={{ fontSize: '1rem', color: '#4B5552', maxWidth: '46ch', margin: '0 auto 2rem' }}>
            Sign in as a student to practice right away, or open the educator console to publish your next assessment.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', gap: '0.85rem' }}>
            <Link to="/signup/student" className="ck-btn ck-btn-emerald ck-btn-lg">
              Create student account <ArrowRight size={15} />
            </Link>
            <Link to="/signup/teacher" className="ck-btn ck-btn-text ck-btn-lg">
              Register as educator <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      <Footer />
      </div>
    </div>
  );
}
