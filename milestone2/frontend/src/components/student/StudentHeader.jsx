import React from 'react';
import { useNavigate } from 'react-router-dom';
import { clearActiveSession } from '../../utils/mockApi';
import { PortalHeaderBar } from '../PortalAccountBar';

const TAB_LABELS = {
  dashboard: 'Dashboard',
  tests: 'My Tests',
  practice: 'AI Practice Studio',
  results: 'Results & History',
};

/**
 * Student Portal Top Navigation Bar
 * Powered by shared Cracko PortalHeaderBar (breadcrumbs, notifications, profile & settings).
 */
export default function StudentHeader({
  theme,
  onToggleTheme,
  activeUser,
  currentTab = 'practice',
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
      portalName="Student Portal"
      sectionTitle={TAB_LABELS[currentTab] || 'Workspace'}
      theme={theme}
      onToggleTheme={onToggleTheme}
      onOpenMobileMenu={onOpenMobileMenu}
      activeUser={activeUser}
      notifications={notifications}
      onSignOut={handleSignOut}
      hideBreadcrumbs={currentTab === 'results'}
    />
  );
}
