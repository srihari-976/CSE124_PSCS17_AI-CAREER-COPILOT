import React, { useRef, useState } from 'react';
import Hero from './components/Hero';
import ChatWidget from './components/ChatWidget';
import JobMatcher from './components/JobMatcher';
import HowItWorks from './components/HowItWorks';
import Features from './components/Features';
import SDGSection from './components/SDGSection';
import QuickActions from './components/QuickActions';
import AboutTeam from './components/AboutTeam';
import Footer from './components/Footer';
import CustomTranslate from './components/CustomTranslate';
import UserDashboard from './components/UserDashboard';
import AdvancedSearch from './components/AdvancedSearch';
import Analytics from './components/Analytics';
import StudyMaterials from './components/StudyMaterials';
import InstallPrompt from './components/InstallPrompt';
import AuthModal from './components/AuthModal';
import { AuthProvider, useAuth } from './hooks/useAuth.jsx';
import { User, Search, BarChart, BookOpen, Home } from 'lucide-react';

const AppContent = () => {
  const { user, logout } = useAuth();
  const chatWidgetRef = useRef(null);
  const [resumeData, setResumeData] = useState(null);
  const [currentPage, setCurrentPage] = useState('home');
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authModalMode, setAuthModalMode] = useState('login'); // 'login' or 'register'

  const handleOpenAuth = (mode = 'login') => {
    setAuthModalMode(mode);
    setShowAuthModal(true);
  };

  const handleOpenChat = () => {
    if (chatWidgetRef.current) {
      chatWidgetRef.current.openChat();
    }
  };

  const handleResumeUploaded = (data) => {
    setResumeData(data);
  };

  const handleLogout = () => {
    logout();
    setCurrentPage('home');
  };

  const navItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'search', label: 'Advanced Search', icon: Search },
    { id: 'study', label: 'Study Materials', icon: BookOpen },
    ...(user ? [{ id: 'dashboard', label: 'Dashboard', icon: User }] : []),
    ...(user?.role === 'admin' ? [{ id: 'analytics', label: 'Analytics', icon: BarChart }] : [])
  ];

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return user ? <UserDashboard user={user} onLogout={handleLogout} /> : <div>Please login</div>;
      case 'search':
        return <AdvancedSearch onSearch={(filters) => console.log(filters)} />;
      case 'analytics':
        return <Analytics />;
      case 'study':
        return <StudyMaterials onShowAuth={() => handleOpenAuth('register')} />;
      default:
        return (
          <>
            <Hero onOpenChat={handleOpenChat} />
            <div id="job-matcher">
              <JobMatcher
                resumeData={resumeData}
                onNavigateToStudy={() => setCurrentPage('study')}
              />
            </div>
            <HowItWorks />
            <Features />
            <SDGSection />
            <QuickActions
              onResumeUploaded={handleResumeUploaded}
              onNavigateToStudy={() => setCurrentPage('study')}
              onNavigateToJobMatcher={() => {
                const jobMatcherElement = document.getElementById('job-matcher');
                if (jobMatcherElement) {
                  jobMatcherElement.scrollIntoView({ behavior: 'smooth' });
                } else {
                  // If not on home page, go to home first
                  setCurrentPage('home');
                  setTimeout(() => {
                    const element = document.getElementById('job-matcher');
                    if (element) element.scrollIntoView({ behavior: 'smooth' });
                  }, 100);
                }
              }}
            />
            <AboutTeam />
          </>
        );
    }
  };

  return (
    <div className="min-h-screen bg-white">


      {/* Top Bar - Government Branding */}
      <div className="bg-gov-light border-b text-xs py-1 px-4 hidden md:block">
        <div className="max-w-7xl mx-auto flex justify-between items-center text-gray-600">
          <span>Government of India Initiative</span>
          <div className="flex gap-4">
            <span>Skip to Main Content</span>
            <span>Screen Reader Access</span>
          </div>
        </div>
      </div>

      {/* Main Navigation */}
      <nav className="bg-white shadow-md sticky top-0 z-40 border-t-4 border-gov-orange">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center gap-4">
              {/* Emblem Placeholder */}
              <div className="flex flex-col items-center justify-center w-12 h-12">
                <img
                  src="https://upload.wikimedia.org/wikipedia/commons/5/55/Emblem_of_India.svg"
                  alt="Emblem"
                  className="h-10 w-auto opacity-80"
                />
              </div>
              <div className="flex flex-col">
                <h1 className="text-2xl font-bold text-gov-blue tracking-tight">JobSphere</h1>
                <span className="text-xs font-semibold text-gov-orange tracking-widest uppercase">Government Job Portal</span>
              </div>
            </div>

            <div className="hidden md:flex items-center space-x-1">
              {navItems.map(item => {
                const Icon = item.icon;
                const isActive = currentPage === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setCurrentPage(item.id)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${isActive
                      ? 'bg-gov-blue text-white shadow-sm'
                      : 'text-gray-700 hover:bg-gray-100 hover:text-gov-blue'
                      }`}
                  >
                    <Icon size={16} />
                    {item.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-4">
              {/* Language Selector */}
              <CustomTranslate />

              {user ? (
                <div className="flex items-center gap-3 pl-4 border-l">
                  <div className="text-right hidden sm:block">
                    <p className="text-sm font-semibold text-gray-900">{user.full_name}</p>
                    <p className="text-xs text-gray-500 capitalize">{user.role}</p>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="text-sm text-red-600 hover:bg-red-50 px-3 py-1 rounded-md transition-colors"
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => handleOpenAuth('login')}
                  className="bg-gov-blue text-white px-6 py-2.5 rounded-md hover:bg-blue-900 transition-colors shadow-sm font-medium text-sm"
                >
                  Login / Register
                </button>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main>
        {renderPage()}
      </main>

      {/* Footer - only on home page */}
      {currentPage === 'home' && <Footer />}

      {/* Global Components */}
      <ChatWidget ref={chatWidgetRef} />
      <InstallPrompt />



      {/* Auth Modal */}
      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        initialMode={authModalMode}
        onAuthSuccess={() => {
          setShowAuthModal(false);
        }}
      />
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;