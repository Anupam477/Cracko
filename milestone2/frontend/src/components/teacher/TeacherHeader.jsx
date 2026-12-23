import React from 'react';
import { useNavigate } from 'react-router-dom';
import { clearActiveSession } from '../../utils/mockApi';
import { PortalHeaderBar } from '../PortalAccountBar';

const TAB_LABELS = {
  dashboard: 'Dashboard',
  tests: 'Tests',
  'create-test': 'Create Assessment',
  students: 'Students',
  submissions: 'Submissions & Proctoring',
};

/**
 * Teacher Console Top Navigation Bar
 * Powered by shared Cracko PortalHeaderBar.
 */
export default function TeacherHeader({
  theme,
  onToggleTheme,
  activeUser,
  currentTab = 'create-test',
  onOpenMobileMenu,
  notifications = [],
}) {
  const navigate = useNavigate();

  const handleSignOut = () => {
    clearActiveSession();
    navigate('/');
  };

  return (
    <PortalHeaderBar
      portalName="Educator Console"
      sectionTitle={TAB_LABELS[currentTab] || 'Studio'}
      theme={theme}
      onToggleTheme={onToggleTheme}
      onOpenMobileMenu={onOpenMobileMenu}
      activeUser={activeUser}
      notifications={notifications}
      onSignOut={handleSignOut}
    />
  );
}
