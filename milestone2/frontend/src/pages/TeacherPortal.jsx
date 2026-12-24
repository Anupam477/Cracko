import React, { useState, useEffect } from 'react';
import TeacherSidebar from '../components/teacher/TeacherSidebar';
import TeacherHeader from '../components/teacher/TeacherHeader';
import StepDetailsAndRules from '../components/teacher/StepDetailsAndRules';
import StepQuestions from '../components/teacher/StepQuestions';
import StepAssignStudents from '../components/teacher/StepAssignStudents';
import StepPublish from '../components/teacher/StepPublish';
import TeacherTestsList from '../components/teacher/TeacherTestsList';
import TeacherDashboardView from '../components/teacher/TeacherDashboardView';
import TeacherStudentsView from '../components/teacher/TeacherStudentsView';
import TeacherSubmissionsView from '../components/teacher/TeacherSubmissionsView';
import {
  saveOrUpdateTeacherTest,
  getTestsForTeacher,
  getSubmissionsForTeacher,
  getActiveSession,
} from '../utils/mockApi';
import '../styles/teacher.css';

/**
 * Main Teacher Portal & Assessment Creator Studio
 * Replicates the educator dashboard and test authoring wizard.
 */
export default function TeacherPortal({ initialView = 'create-test' }) {
  const [currentTab, setCurrentTab] = useState(initialView);
  const [trackedInitialView, setTrackedInitialView] = useState(initialView);
  if (initialView && initialView !== trackedInitialView) {
    setTrackedInitialView(initialView);
    setCurrentTab(initialView);
  }
  const [currentStep, setCurrentStep] = useState(1);
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('examai_teacher_theme') || 'light';
    } catch {
      return 'light';
    }
  });
  const [toastMessage, setToastMessage] = useState(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  // Active educator session state
  const [session, setSession] = useState(() => getActiveSession('teacher') || getActiveSession());

  useEffect(() => {
    const handleSync = () => {
      setSession(getActiveSession('teacher') || getActiveSession());
    };
    window.addEventListener('storage', handleSync);
    window.addEventListener('examai_auth_updated', handleSync);
    return () => {
      window.removeEventListener('storage', handleSync);
      window.removeEventListener('examai_auth_updated', handleSync);
    };
  }, []);

  const teacherName = session?.fullName || session?.name || 'Course Faculty';
  const teacherRole = session?.roleTitle || session?.subDetails || session?.department || 'Department of Computer Science';
  const teacherInitials = (teacherName || 'CF')
    .replace(/^(Dr\.|Prof\.|Mr\.|Ms\.)\s*/i, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase() || 'CF';

  const activeUser = {
    id: session?.id || '',
    email: session?.email || 'faculty@cracko.edu',
    name: teacherName,
    fullName: teacherName,
    role: 'teacher',
    roleTitle: teacherRole,
    department: session?.department || 'Computer Science',
    college: session?.college || 'Cracko Partner Institution',
    initials: teacherInitials,
  };

  const teacherNotifications = React.useMemo(() => {
    const items = [];
    try {
      const scopedTeacher = { id: session?.id || '', email: session?.email || '', name: teacherName, fullName: teacherName };
      const subs = getSubmissionsForTeacher(scopedTeacher);
      subs.slice(0, 3).forEach((s) => {
        items.push({
          id: `tsub-${s.id}`,
          title: `Submission: ${s.studentName || 'Student'}`,
          detail: `${s.testTitle || 'Assessment'} • ${s.percentage ?? 0}%`,
          time: 'New',
        });
      });
      const published = getTestsForTeacher(scopedTeacher).filter((t) => t.status === 'published');
      if (published.length > 0) {
        items.push({
          id: 'pub-count',
          title: `${published.length} published test${published.length > 1 ? 's' : ''}`,
          detail: 'Active for assigned student cohorts',
          time: 'Live',
        });
      }
    } catch {
      // ignore storage failure
    }
    return items;
  }, [session, teacherName]);

  // Clean blank test blueprint helper
  const createBlankTest = () => ({
    id: `test_${Date.now()}`,
    title: '',
    subject: '',
    topic: '',
    description: '',
    instructions: '',
    instructor: teacherName,
    instructorRole: teacherRole,
    instructorEmail: session?.email || '',
    difficulty: 'Medium',
    duration: 30,
    maxTabSwitches: 3,
    proctoring: {
      webcam: true,
      negativeMarking: false,
      shuffleQuestions: true,
      shuffleOptions: true,
    },
    questions: [],
    assignedStudents: [],
    code: `EXAM-${Math.floor(1000 + Math.random() * 9000)}`,
    status: 'draft',
  });

  // Form State initialized to empty blank fields for new assessment
  const [formData, setFormData] = useState(createBlankTest);

  const toggleTheme = () => {
    setTheme((prev) => {
      const next = prev === 'light' ? 'dark' : 'light';
      try {
        localStorage.setItem('examai_teacher_theme', next);
      } catch {
        // ignore storage error
      }
      return next;
    });
  };

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleSaveDraft = (data) => {
    saveOrUpdateTeacherTest({
      ...data,
      instructor: data.instructor || teacherName,
      instructorRole: data.instructorRole || teacherRole,
      status: 'draft',
    });
    showToast('Assessment blueprint saved as Draft.');
  };

  const handlePublish = (data) => {
    saveOrUpdateTeacherTest({
      ...data,
      instructor: data.instructor || teacherName,
      instructorRole: data.instructorRole || teacherRole,
      status: 'published',
    });
    showToast('Assessment published successfully!');
  };

  const handleCreateNewTest = () => {
    setFormData(createBlankTest());
    setCurrentStep(1);
    setCurrentTab('create-test');
  };

  const handleEditTest = (test, step = 1) => {
    setFormData(test);
    setCurrentStep(step);
    setCurrentTab('create-test');
  };

  const handleDirectPublish = (test) => {
    const updatedTest = {
      ...test,
      instructor: test.instructor || teacherName,
      instructorRole: test.instructorRole || teacherRole,
      status: 'published',
    };
    saveOrUpdateTeacherTest(updatedTest);
    setFormData(updatedTest);
    showToast(`✓ Test "${test.title || 'Assessment'}" is now PUBLISHED and live for students! (Code: ${test.code})`);
    setCurrentTab('tests');
  };

  return (
    <div className="teacher-layout" data-teacher-theme={theme}>
      {/* Left Sidebar */}
      <TeacherSidebar
        currentTab={currentTab}
        theme={theme}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileDrawerOpen}
        onCloseMobile={() => setMobileDrawerOpen(false)}
        onSelectTab={(tab) => {
          if (tab === 'create-test') {
            handleCreateNewTest();
          } else {
            setCurrentTab(tab);
          }
        }}
      />

      {/* Main Body */}
      <div className="teacher-main">
        {/* Top Header */}
        <TeacherHeader
          theme={theme}
          onToggleTheme={toggleTheme}
          activeUser={activeUser}
          currentTab={currentTab}
          onOpenMobileMenu={() => setMobileDrawerOpen(true)}
          notifications={teacherNotifications}
        />

        {/* Dynamic Toast Feedback */}
        {toastMessage && (
          <div
            style={{
              position: 'fixed',
              top: '75px',
              right: '24px',
              backgroundColor: '#0D7A5F',
              color: '#FFFFFF',
              padding: '0.75rem 1.25rem',
              borderRadius: '10px',
              fontSize: '0.84375rem',
              fontWeight: 600,
              boxShadow: '0 8px 24px rgba(13, 122, 95, 0.28)',
              zIndex: 9999,
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <span>✓</span> {toastMessage}
          </div>
        )}

        {/* Wizard or Subview Container */}
        <div className="teacher-wizard-container">
          {currentTab === 'create-test' && (
            <>
              {/* Wizard Subtitle Guide matching screenshot */}
              <div className="teacher-step-guide">
                {currentStep === 1 && "Start with the basics. You'll add questions and students next."}
                {currentStep === 2 && 'Author test questions manually or generate peer-reviewed questions with Gemini AI.'}
                {currentStep === 3 && 'Select eligible candidates or institutional cohorts admitted to take this test.'}
                {currentStep === 4 && 'Final review of proctoring policies, duration limits, and test distribution code.'}
              </div>

              {/* 4-Step Stepper Bar matching screenshot */}
              <div className="teacher-stepper-bar">
                <div
                  className={`teacher-step-pill ${currentStep === 1 ? 'active' : ''} ${currentStep > 1 ? 'completed' : ''}`}
                  onClick={() => setCurrentStep(1)}
                  role="button"
                  tabIndex={0}
                >
                  <span className="teacher-step-num">1</span>
                  <span>Details &amp; rules</span>
                </div>

                <div
                  className={`teacher-step-pill ${currentStep === 2 ? 'active' : ''} ${currentStep > 2 ? 'completed' : ''}`}
                  onClick={() => setCurrentStep(2)}
                  role="button"
                  tabIndex={0}
                >
                  <span className="teacher-step-num">2</span>
                  <span>Questions</span>
                </div>

                <div
                  className={`teacher-step-pill ${currentStep === 3 ? 'active' : ''} ${currentStep > 3 ? 'completed' : ''}`}
                  onClick={() => setCurrentStep(3)}
                  role="button"
                  tabIndex={0}
                >
                  <span className="teacher-step-num">3</span>
                  <span>Assign students</span>
                </div>

                <div
                  className={`teacher-step-pill ${currentStep === 4 ? 'active' : ''}`}
                  onClick={() => setCurrentStep(4)}
                  role="button"
                  tabIndex={0}
                >
                  <span className="teacher-step-num">4</span>
                  <span>Publish</span>
                </div>
              </div>

              {/* Active Wizard Step Content */}
              {currentStep === 1 && (
                <StepDetailsAndRules
                  formData={formData}
                  onChange={setFormData}
                  onNext={() => {
                    handleSaveDraft(formData);
                    setCurrentStep(2);
                  }}
                />
              )}

              {currentStep === 2 && (
                <StepQuestions
                  formData={formData}
                  onChange={setFormData}
                  onNext={() => {
                    handleSaveDraft(formData);
                    setCurrentStep(3);
                  }}
                  onBack={() => setCurrentStep(1)}
                  onDirectPublish={handleDirectPublish}
                />
              )}

              {currentStep === 3 && (
                <StepAssignStudents
                  formData={formData}
                  onChange={setFormData}
                  onNext={() => {
                    handlePublish({ ...formData, status: 'published' });
                    setCurrentStep(4);
                  }}
                  onBack={() => setCurrentStep(2)}
                  onDirectPublish={handleDirectPublish}
                />
              )}

              {currentStep === 4 && (
                <StepPublish
                  formData={formData}
                  onSaveDraft={handleSaveDraft}
                  onPublish={handlePublish}
                  onBack={() => setCurrentStep(3)}
                  onViewTests={() => setCurrentTab('tests')}
                />
              )}
            </>
          )}

          {currentTab === 'tests' && (
            <TeacherTestsList
              currentTeacher={activeUser}
              onCreateNew={handleCreateNewTest}
              onEditTest={handleEditTest}
              onDirectPublish={handleDirectPublish}
            />
          )}

          {currentTab === 'dashboard' && (
            <TeacherDashboardView
              currentTeacher={activeUser}
              onNavigateToCreate={handleCreateNewTest}
              onNavigateToTests={() => setCurrentTab('tests')}
            />
          )}

          {currentTab === 'students' && (
            <TeacherStudentsView currentTeacher={activeUser} />
          )}

          {currentTab === 'submissions' && (
            <TeacherSubmissionsView currentTeacher={activeUser} />
          )}
        </div>
      </div>
    </div>
  );
}
