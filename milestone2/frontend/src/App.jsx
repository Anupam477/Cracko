import React, { Suspense, lazy, useEffect, useRef } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import Landing from './pages/Landing';

const Login = lazy(() => import('./pages/Login'));
const Signup = lazy(() => import('./pages/Signup'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const AdminOverview = lazy(() => import('./pages/AdminOverview'));
const AdminUsers = lazy(() => import('./pages/AdminUsers'));
const TeacherPortal = lazy(() => import('./pages/TeacherPortal'));
const StudentPortal = lazy(() => import('./pages/StudentPortal'));
const NotFound = lazy(() => import('./pages/NotFound'));

function RouteLoader() {
  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#F7FAF8',
        color: '#2F6B52',
        fontFamily: "'Inter', sans-serif",
        fontSize: '0.9rem',
        fontWeight: 500,
      }}
    >
      Loading Cracko…
    </div>
  );
}

function SmoothScrollController() {
  const { pathname, hash } = useLocation();
  const lenisRef = useRef(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 0.9,
      autoRaf: true,
      allowNestedScroll: true,
      anchors: { offset: -72 },
      prevent: (node) => Boolean(document.fullscreenElement) || Boolean(node.closest('.ck-split-viewport')),
    });
    lenisRef.current = lenis;

    return () => {
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (hash) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash]);

  return null;
}

/**
 * Root Application Router
 * Configured with Milestone 2, Teacher Studio & Student Practice Studio routes:
 * - / (Landing)
 * - /login/student, /login/teacher, /login/admin
 * - /signup/student, /signup/teacher
 * - /student/practice, /student/dashboard, /student/tests, /student/results
 * - /dashboard/student
 * - /teacher/create-test, /teacher/tests, /teacher/dashboard, /teacher/students
 * - /admin/overview & /admin/dashboard & /dashboard/admin (Platform Overview Console)
 * - /admin/users (Institutional Users & Approvals Console)
 * - * (404 Not Found)
 */
export default function App() {
  return (
    <BrowserRouter>
      <SmoothScrollController />
      <Suspense fallback={<RouteLoader />}>
        <Routes>
        {/* Landing Page */}
        <Route path="/" element={<Landing />} />

        {/* Login Routes for each role */}
        <Route path="/login/student" element={<Login roleOverride="student" />} />
        <Route path="/login/teacher" element={<Login roleOverride="teacher" />} />
        <Route path="/login/admin" element={<Login roleOverride="admin" />} />

        {/* Signup Routes (Students & Teachers only; Admin has NO signup page) */}
        <Route path="/signup/student" element={<Signup roleOverride="student" />} />
        <Route path="/signup/teacher" element={<Signup roleOverride="teacher" />} />
        <Route path="/signup/admin" element={<Navigate to="/login/admin" replace />} />

        {/* Dynamic fallback for /login and /signup */}
        <Route path="/login" element={<Navigate to="/login/student" replace />} />
        <Route path="/signup" element={<Navigate to="/signup/student" replace />} />

        {/* Student Practice Studio & Learning Portal Routes */}
        <Route path="/student/practice" element={<StudentPortal initialView="practice" />} />
        <Route path="/student/dashboard" element={<StudentPortal initialView="dashboard" />} />
        <Route path="/student/tests" element={<StudentPortal initialView="tests" />} />
        <Route path="/student/results" element={<StudentPortal initialView="results" />} />
        <Route path="/student" element={<Navigate to="/student/practice" replace />} />
        <Route path="/dashboard/student" element={<StudentPortal initialView="practice" />} />

        {/* Teacher Studio & Assessment Authoring Routes */}
        <Route path="/teacher/create-test" element={<TeacherPortal initialView="create-test" />} />
        <Route path="/teacher/tests" element={<TeacherPortal initialView="tests" />} />
        <Route path="/teacher/dashboard" element={<TeacherPortal initialView="dashboard" />} />
        <Route path="/teacher/students" element={<TeacherPortal initialView="students" />} />
        <Route path="/teacher/submissions" element={<TeacherPortal initialView="submissions" />} />
        <Route path="/teacher" element={<Navigate to="/teacher/create-test" replace />} />
        <Route path="/dashboard/teacher" element={<TeacherPortal initialView="create-test" />} />

        {/* Admin Overview & Management Routes */}
        <Route path="/admin/overview" element={<AdminOverview />} />
        <Route path="/admin/dashboard" element={<Navigate to="/admin/overview" replace />} />
        <Route path="/dashboard/admin" element={<Navigate to="/admin/overview" replace />} />
        <Route path="/admin/users" element={<AdminUsers />} />
        <Route path="/admin" element={<Navigate to="/admin/overview" replace />} />

        {/* Dynamic role dashboard route fallback */}
        <Route path="/dashboard/:role" element={<Dashboard />} />

        {/* 404 Catch-All Page */}
        <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}


