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

function App() {
  const chatWidgetRef = useRef(null);
  const [resumeData, setResumeData] = useState(null);

  const handleOpenChat = () => {
    if (chatWidgetRef.current) {
      chatWidgetRef.current.openChat();
    }
  };

  const handleResumeUploaded = (data) => {
    setResumeData(data);
  };

  return (
    <div className="min-h-screen bg-white">
      <CustomTranslate />
      
      {/* Main Content */}
      <main>
        <Hero onOpenChat={handleOpenChat} />
        <JobMatcher resumeData={resumeData} />
        <HowItWorks />
        <Features />
        <SDGSection />
        <QuickActions onResumeUploaded={handleResumeUploaded} />
        <AboutTeam />
      </main>

      {/* Footer */}
      <Footer />

      {/* Chat Widget */}
      <ChatWidget ref={chatWidgetRef} />
    </div>
  );
}

export default App;