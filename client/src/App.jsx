import { useEffect, useState } from 'react';
import { StoreProvider, useStore } from './services/store';
import AppShell from './components/layout/AppShell';
import { Toast } from './components/ui/Primitives';
import AuthPage from './pages/auth/AuthPage';
import MemberViews from './pages/member/MemberViews';
import StaffViews from './pages/staff/StaffViews';
import TrainerViews from './pages/trainer/TrainerViews';
import AdminViews from './pages/admin/AdminViews';
import OwnerViews from './pages/owner/OwnerViews';
import ProfileView from './pages/shared/ProfileView';

function MainRouter() {
  const { currentUser, toast } = useStore();
  const [activeTab, setActiveTab] = useState('dashboard');

  useEffect(() => {
    setActiveTab('dashboard');
  }, [currentUser?.id]);

  if (!currentUser) {
    return (
      <>
        <AuthPage />
        <Toast toast={toast} />
      </>
    );
  }

  const renderRoleView = () => {
    if (activeTab === 'profile') {
      return <ProfileView />;
    }

    switch (currentUser.role) {
      case 'MEMBER':
        return <MemberViews activeTab={activeTab} setActiveTab={setActiveTab} />;
      case 'STAFF':
        return <StaffViews activeTab={activeTab} setActiveTab={setActiveTab} />;
      case 'TRAINER':
        return <TrainerViews activeTab={activeTab} setActiveTab={setActiveTab} />;
      case 'ADMIN':
        return <AdminViews activeTab={activeTab} setActiveTab={setActiveTab} />;
      case 'OWNER':
        if (activeTab === 'equipment') {
          return <AdminViews activeTab="equipment" setActiveTab={setActiveTab} />;
        }
        return <OwnerViews activeTab={activeTab} />;
      default:
        return <MemberViews activeTab={activeTab} setActiveTab={setActiveTab} />;
    }
  };

  return (
    <>
      <AppShell activeTab={activeTab} setActiveTab={setActiveTab}>
        {renderRoleView()}
      </AppShell>
      <Toast toast={toast} />
    </>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <MainRouter />
    </StoreProvider>
  );
}
