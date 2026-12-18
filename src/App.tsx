import React, { useState, useEffect } from 'react';
import { ModuleId, UserProfile, AiConfig } from './types';
import { INITIAL_USER } from './data/mockData';
import { seedInitialData, getUserProfile, logoutUser, updateUserProfile } from './services/db';
import { getAdminSessionToken, logoutServerSession } from './services/authSession';
import { getAiConfig, checkAiHealth } from './services/aiService';

import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { LearnToEarnModule } from './components/modules/LearnToEarnModule';
import { CampusPulseModule } from './components/modules/CampusPulseModule';
import { CampusNavigatorModule } from './components/modules/CampusNavigatorModule';
import { CampusAdvisorModule } from './components/modules/CampusAdvisorModule';
import { AdminDashboard } from './components/AdminDashboard';
import { MaintenanceDashboard } from './components/MaintenanceDashboard';

import { AuthModal } from './components/AuthModal';
import { WelcomeHomepage } from './components/WelcomeHomepage';
import { ProfileModal } from './components/ProfileModal';
import { AiStatusModal } from './components/AiStatusModal';
import { RewardsModal } from './components/RewardsModal';
import { KnowledgeSearchModal } from './components/KnowledgeSearchModal';

export default function App() {
  const [activeModule, setActiveModule] = useState<ModuleId>('dashboard');
  const [user, setUser] = useState<UserProfile | null>(null);
  const [aiConfig, setAiConfig] = useState<AiConfig>(getAiConfig());
  const [searchQuery, setSearchQuery] = useState('');

  // Knowledge Base Search Modal State
  const [isKnowledgeSearchOpen, setIsKnowledgeSearchOpen] = useState(false);
  const [knowledgeSearchQuery, setKnowledgeSearchQuery] = useState('');

  // Authentication state
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);
  const [authDefaultTab, setAuthDefaultTab] = useState<'login' | 'register' | 'admin' | 'maint'>('register');

  // Modals state
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isAiStatusOpen, setIsAiStatusOpen] = useState(false);
  const [isRewardsOpen, setIsRewardsOpen] = useState(false);

  useEffect(() => {
    initApp();
  }, []);

  const initApp = async () => {
    try {
      await seedInitialData();
      const u = await getUserProfile();

      if (u) {
        if (u.role === 'admin' && !getAdminSessionToken()) {
          // Require fresh server-side verification for admin sessions after page reload
          await logoutUser();
          setUser(null);
          setIsAuthenticated(false);
          setIsAuthModalOpen(false);
        } else {
          setUser(u);
          setIsAuthenticated(true);
          setIsAuthModalOpen(false);
          if (u.role === 'admin') {
            setActiveModule('admin');
          } else if (u.role === 'maintenance') {
            setActiveModule('maintenance');
          }
        }
      } else {
        setUser(null);
        setIsAuthenticated(false);
        setIsAuthModalOpen(false);
      }

      await checkAiHealth();
      setAiConfig(getAiConfig());
    } catch (e) {
      console.error('Initialization error:', e);
    }
  };

  const handleUserUpdate = async (updated: UserProfile) => {
    setUser(updated);
    await updateUserProfile(updated);
  };

  const handleLoginSuccess = (loggedInUser: UserProfile) => {
    setUser(loggedInUser);
    setIsAuthenticated(true);
    setIsAuthModalOpen(false);

    if (loggedInUser.role === 'admin') {
      setActiveModule('admin');
    } else if (loggedInUser.role === 'maintenance') {
      setActiveModule('maintenance');
    } else {
      setActiveModule('dashboard');
    }
  };

  const handleLogout = async () => {
    await logoutServerSession();
    await logoutUser();
    setIsAuthenticated(false);
    setUser(null);
    setIsProfileOpen(false);
    setIsAuthModalOpen(false);
  };

  const handleOpenKnowledgeSearch = (initialQ?: string) => {
    setKnowledgeSearchQuery(initialQ || searchQuery || '');
    setIsKnowledgeSearchOpen(true);
  };

  if (!isAuthenticated) {
    return (
      <div id="campus-ecosystem-app" className="min-h-screen bg-[#0B0D11] text-white font-sans antialiased selection:bg-[#F5C518] selection:text-[#0B0D11]">
        <WelcomeHomepage
          onProceed={() => {
            setAuthDefaultTab('register');
            setIsAuthModalOpen(true);
          }}
          onAdminClick={() => {
            setAuthDefaultTab('admin');
            setIsAuthModalOpen(true);
          }}
        />

        <AuthModal
          isOpen={isAuthModalOpen}
          defaultTab={authDefaultTab}
          onClose={() => setIsAuthModalOpen(false)}
          onLoginSuccess={handleLoginSuccess}
        />
      </div>
    );
  }

  return (
    <div id="campus-ecosystem-app" className="min-h-screen bg-[#0B0D11] text-white flex flex-col font-sans antialiased selection:bg-[#F5C518] selection:text-[#0B0D11]">
      {/* Top Bar Header */}
      <Header
        user={user || INITIAL_USER}
        aiConfig={aiConfig}
        onOpenAiStatus={() => setIsAiStatusOpen(true)}
        onOpenRewards={() => setIsRewardsOpen(true)}
        onOpenProfile={() => setIsProfileOpen(true)}
        onOpenKnowledgeSearch={handleOpenKnowledgeSearch}
        activeModule={activeModule}
        onSelectModule={setActiveModule}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      {/* Main Container: Sidebar + Active View */}
      <div className="flex-1 flex overflow-hidden">
        {/* Navigation Sidebar */}
        <Sidebar
          user={user || INITIAL_USER}
          activeModule={activeModule}
          onSelectModule={setActiveModule}
          onOpenAiStatus={() => setIsAiStatusOpen(true)}
          onOpenRewards={() => setIsRewardsOpen(true)}
          onOpenKnowledgeSearch={() => handleOpenKnowledgeSearch()}
        />


        {/* Module View Content */}
        <main className="flex-1 overflow-y-auto bg-[#0B0D11]">
          {activeModule === 'dashboard' && (
            <Dashboard
              user={user || INITIAL_USER}
              aiConfig={aiConfig}
              onSelectModule={setActiveModule}
              onOpenAiStatus={() => setIsAiStatusOpen(true)}
              onOpenRewards={() => setIsRewardsOpen(true)}
            />
          )}

          {activeModule === 'lte' && (
            <LearnToEarnModule
              user={user || INITIAL_USER}
              onUserUpdate={handleUserUpdate}
            />
          )}

          {activeModule === 'pulse' && (
            <CampusPulseModule
              user={user || INITIAL_USER}
              onUserUpdate={handleUserUpdate}
            />
          )}

          {activeModule === 'navigator' && (
            <CampusNavigatorModule
              user={user || INITIAL_USER}
              onUserUpdate={handleUserUpdate}
            />
          )}

          {activeModule === 'advisor' && (
            <CampusAdvisorModule
              user={user || INITIAL_USER}
              onUserUpdate={handleUserUpdate}
            />
          )}

          {activeModule === 'admin' && (
            <AdminDashboard
              currentAdmin={user || INITIAL_USER}
              onLogout={handleLogout}
            />
          )}

          {activeModule === 'maintenance' && (
            <MaintenanceDashboard
              currentStaff={user || INITIAL_USER}
              onLogout={handleLogout}
            />
          )}
        </main>
      </div>

      {/* Global Auth Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        defaultTab={authDefaultTab}
        onClose={() => setIsAuthModalOpen(false)}
        onLoginSuccess={handleLoginSuccess}
      />

      {/* Student Profile Modal */}
      <ProfileModal
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
        user={user || INITIAL_USER}
        onUserUpdate={setUser}
        onLogout={handleLogout}
      />

      {/* AI Configuration Modal */}
      <AiStatusModal
        isOpen={isAiStatusOpen}
        onClose={() => setIsAiStatusOpen(false)}
        aiConfig={aiConfig}
        onConfigChange={setAiConfig}
      />

      {/* Reward Perks Modal Store */}
      <RewardsModal
        isOpen={isRewardsOpen}
        onClose={() => setIsRewardsOpen(false)}
        user={user || INITIAL_USER}
        onUserUpdate={setUser}
      />

      {/* ABU Offline Knowledge Base Search Modal */}
      <KnowledgeSearchModal
        isOpen={isKnowledgeSearchOpen}
        onClose={() => setIsKnowledgeSearchOpen(false)}
        initialQuery={knowledgeSearchQuery}
      />
    </div>
  );
}

