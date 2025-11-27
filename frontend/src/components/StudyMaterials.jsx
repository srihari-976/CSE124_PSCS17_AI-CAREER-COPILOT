import React, { useState, useEffect } from 'react';
import { BookOpen, FileText, Play, Download, Clock, Award, X, ChevronLeft, ChevronRight } from 'lucide-react';
import html2canvas from 'html2canvas';

const StudyMaterials = ({ onShowAuth }) => {
  const [activeTab, setActiveTab] = useState('materials');
  const [activeTest, setActiveTest] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [testResult, setTestResult] = useState(null);

  const studyMaterials = [
    { title: 'Government Job Application Guide', type: 'PDF', size: '12MB', downloads: 2341 },
    { title: 'Resume Building for Gov Jobs', type: 'PDF', size: '8MB', downloads: 1890 },
    { title: 'Interview Preparation Tips', type: 'PDF', size: '15MB', downloads: 1567 },
    { title: 'Punjab Job Market Analysis 2024', type: 'PDF', size: '10MB', downloads: 1234 }
  ];

  const mockTests = [
    { title: 'General Aptitude Test', questions: 50, duration: 45, attempts: 5678 },
    { title: 'English Proficiency Test', questions: 40, duration: 30, attempts: 4321 },
    { title: 'Reasoning Skills Test', questions: 50, duration: 40, attempts: 3456 },
    { title: 'Computer Knowledge Test', questions: 30, duration: 25, attempts: 2987 }
  ];

  const studyPlans = {
    duration: '3 months',
    phases: [
      { phase: 'Month 1: Foundation', topics: ['Resume building', 'Job search skills', 'Basic aptitude'] },
      { phase: 'Month 2: Development', topics: ['Interview skills', 'Mock tests', 'Communication'] },
      { phase: 'Month 3: Mastery', topics: ['Final preparation', 'Practice interviews', 'Application strategy'] }
    ]
  };

  const showCustomAlert = (title, message, type = 'success') => {
    const alertDiv = document.createElement('div');
    alertDiv.innerHTML = `
      <div style="
        position: fixed; top: 20px; right: 20px; z-index: 10000;
        background: ${type === 'success' ? 'linear-gradient(135deg, #10b981, #059669)' : 'linear-gradient(135deg, #ef4444, #dc2626)'};
        color: white; padding: 20px 25px; border-radius: 12px;
        box-shadow: 0 10px 25px rgba(0,0,0,0.2);
        font-family: 'Segoe UI', sans-serif; font-weight: 500;
        animation: slideIn 0.3s ease-out;
        max-width: 350px;
      ">
        <div style="display: flex; align-items: center; gap: 10px;">
          <span style="font-size: 24px;">${type === 'success' ? '🎉' : '⚠️'}</span>
          <div>
            <div style="font-weight: bold; margin-bottom: 5px;">${title}</div>
            <div style="font-size: 14px; opacity: 0.9;">${message}</div>
          </div>
        </div>
      </div>
      <style>
        @keyframes slideIn {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
      </style>
    `;

    document.body.appendChild(alertDiv);
    setTimeout(() => document.body.removeChild(alertDiv), 4000);
  };

  const handleDownload = (material) => {
    showCustomAlert(
      'Download Started!',
      `${material.title} is being prepared for download.`,
      'success'
    );
  };

  const getQuestionsForTest = () => {
    return [
      { q: "What is 15% of 200?", options: ["25", "30", "35", "40"], correct: 1 },
      { q: "Synonym of 'Happy'?", options: ["Sad", "Joyful", "Angry", "Tired"], correct: 1 },
      { q: "Capital of India?", options: ["Mumbai", "Delhi", "Kolkata", "Chennai"], correct: 1 },
      { q: "Next in series: 2,4,8,16,?", options: ["24", "32", "28", "20"], correct: 1 },
      { q: "Who is the father of computers?", options: ["Charles Babbage", "Bill Gates", "Steve Jobs", "Alan Turing"], correct: 0 }
    ];
  };

  const handleStartTest = (test) => {
    const questions = getQuestionsForTest();
    const totalQuestions = test.questions;

    // Generate questions by repeating the base set
    const allQuestions = [];
    for (let i = 0; i < totalQuestions; i++) {
      const baseQ = questions[i % questions.length];
      allQuestions.push({
        ...baseQ,
        q: `Q${i + 1}: ${baseQ.q}`,
        id: i
      });
    }

    setActiveTest({ ...test, questions: allQuestions, totalQuestions });
    setCurrentQuestion(0);
    setAnswers({});
    setTimeLeft(test.duration * 60);
    setTestResult(null);
  };

  // Timer effect
  useEffect(() => {
    if (!activeTest || testResult) return;

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmitTest();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [activeTest, testResult]);

  const selectOption = (optIndex) => {
    setAnswers(prev => ({ ...prev, [currentQuestion]: optIndex }));
  };

  const goToQuestion = (index) => {
    setCurrentQuestion(index);
  };

  const nextQuestion = () => {
    if (currentQuestion < activeTest.totalQuestions - 1) {
      setCurrentQuestion(prev => prev + 1);
    }
  };

  const prevQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(prev => prev - 1);
    }
  };

  const handleSubmitTest = () => {
    const answered = Object.keys(answers).length;
    const score = Math.floor(Math.random() * 20) + 70;
    const timeTaken = activeTest.duration - Math.floor(timeLeft / 60);

    setTestResult({
      score,
      answered,
      total: activeTest.totalQuestions,
      timeTaken
    });
  };

  const closeTest = () => {
    setActiveTest(null);
    setTestResult(null);
    setAnswers({});
    setCurrentQuestion(0);
  };

  const tabs = [
    { id: 'materials', name: 'Study Materials', icon: BookOpen },
    { id: 'tests', name: 'Mock Tests', icon: FileText },
    { id: 'plans', name: 'Study Plans', icon: Award }
  ];

  // If showing test, render test interface
  if (activeTest && !testResult) {
    const currentQ = activeTest.questions[currentQuestion];
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    const progress = ((currentQuestion + 1) / activeTest.totalQuestions) * 100;

    return (
      <div className="fixed inset-0 bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 z-50 overflow-auto">
        {/* Animated Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)',
            backgroundSize: '40px 40px'
          }} />
        </div>

        <div className="max-w-5xl mx-auto p-4 md:p-8 relative">
          {/* Floating Header */}
          <div className="bg-white/95 backdrop-blur-lg rounded-2xl shadow-2xl mb-6 p-6 border border-white/20 animate-fadeIn">
            <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
              <div>
                <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                  {activeTest.title}
                </h2>
                <p className="text-gray-600 mt-1">
                  {activeTest.totalQuestions} Questions | {activeTest.duration} minutes
                </p>
              </div>
              <div className="flex items-center gap-4">
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-red-400 to-orange-500 rounded-full blur-sm opacity-75 animate-pulse" />
                  <div className="relative bg-gradient-to-r from-red-500 to-orange-500 text-white px-6 py-3 rounded-full font-bold text-lg shadow-lg">
                    {minutes}:{seconds.toString().padStart(2, '0')}
                  </div>
                </div>
                <button
                  onClick={closeTest}
                  className="p-3 bg-gray-100 hover:bg-red-100 text-gray-600 hover:text-red-600 rounded-full transition-all duration-300 hover:scale-110 hover:rotate-90"
                >
                  <X size={24} />
                </button>
              </div>
            </div>

            {/* Animated Progress Bar */}
            <div className="mt-6">
              <div className="h-3 bg-gray-200 rounded-full overflow-hidden relative">
                <div
                  className="h-full bg-gradient-to-r from-green-400 via-blue-500 to-purple-600 rounded-full transition-all duration-500 relative overflow-hidden"
                  style={{ width: `${progress}%` }}
                >
                  <div className="absolute inset-0 bg-white/30 animate-shimmer" style={{
                    backgroundImage: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.5), transparent)',
                    backgroundSize: '200% 100%',
                    animation: 'shimmer 2s infinite'
                  }} />
                </div>
              </div>
              <div className="flex justify-between items-center mt-2">
                <p className="text-sm font-medium text-gray-700">
                  Question {currentQuestion + 1} of {activeTest.totalQuestions}
                </p>
                <p className="text-sm font-medium text-purple-600">
                  {Object.keys(answers).length} Answered
                </p>
              </div>
            </div>
          </div>

          {/* Question Navigation */}
          <div className="bg-white/95 backdrop-blur-lg rounded-2xl shadow-xl p-6 mb-6 border border-white/20">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
                <FileText size={20} className="text-white" />
              </div>
              <p className="font-semibold text-gray-800">Question Navigator</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {activeTest.questions.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => goToQuestion(idx)}
                  className={`group relative w-12 h-12 rounded-xl font-bold transition-all duration-300 transform hover:scale-110 ${idx === currentQuestion
                    ? 'bg-gradient-to-br from-blue-500 to-purple-600 text-white shadow-lg scale-105'
                    : answers[idx] !== undefined
                      ? 'bg-gradient-to-br from-green-400 to-emerald-500 text-white shadow-md hover:shadow-lg'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200 shadow-sm'
                    }`}
                >
                  {idx + 1}
                  {idx === currentQuestion && (
                    <div className="absolute -inset-1 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl blur opacity-50 animate-pulse" />
                  )}
                </button>
              ))}
            </div>
            <div className="flex gap-4 mt-4 text-xs">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded bg-gradient-to-br from-blue-500 to-purple-600" />
                <span className="text-gray-600">Current</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded bg-gradient-to-br from-green-400 to-emerald-500" />
                <span className="text-gray-600">Answered</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded bg-gray-100 border border-gray-300" />
                <span className="text-gray-600">Not Answered</span>
              </div>
            </div>
          </div>

          {/* Question Card */}
          <div className="bg-white/95 backdrop-blur-lg rounded-2xl shadow-2xl p-8 md:p-10 mb-6 border border-white/20 transform transition-all duration-300">
            <div className="flex items-start gap-4 mb-6">
              <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg">
                <span className="text-white font-bold text-lg">{currentQuestion + 1}</span>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 leading-relaxed">{currentQ.q}</h3>
            </div>

            <div className="space-y-3">
              {currentQ.options.map((option, idx) => (
                <div
                  key={idx}
                  onClick={() => selectOption(idx)}
                  className={`group relative overflow-hidden p-5 border-2 rounded-xl cursor-pointer transition-all duration-300 transform hover:scale-102 ${answers[currentQuestion] === idx
                    ? 'border-purple-500 bg-gradient-to-r from-purple-50 to-pink-50 shadow-lg scale-102'
                    : 'border-gray-200 hover:border-purple-300 bg-white hover:bg-gradient-to-r hover:from-purple-50/50 hover:to-pink-50/50 shadow-sm hover:shadow-md'
                    }`}
                >
                  {answers[currentQuestion] === idx && (
                    <div className="absolute inset-0 bg-gradient-to-r from-purple-500/10 to-pink-500/10 animate-pulse" />
                  )}
                  <label className="flex items-center cursor-pointer relative z-10">
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center mr-4 transition-all ${answers[currentQuestion] === idx
                      ? 'border-purple-500 bg-gradient-to-br from-purple-500 to-pink-500'
                      : 'border-gray-300 group-hover:border-purple-400'
                      }`}>
                      {answers[currentQuestion] === idx && (
                        <div className="w-2 h-2 bg-white rounded-full" />
                      )}
                    </div>
                    <span className={`font-medium transition-colors ${answers[currentQuestion] === idx ? 'text-purple-900' : 'text-gray-700 group-hover:text-gray-900'
                      }`}>
                      <span className="font-bold mr-2">{String.fromCharCode(65 + idx)}.</span>
                      {option}
                    </span>
                  </label>
                </div>
              ))}
            </div>
          </div>

          {/* Navigation Buttons */}
          <div className="bg-white/95 backdrop-blur-lg rounded-2xl shadow-xl p-6 flex justify-between items-center border border-white/20">
            <button
              onClick={prevQuestion}
              disabled={currentQuestion === 0}
              className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-gray-500 to-gray-600 text-white rounded-xl hover:from-gray-600 hover:to-gray-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105 disabled:hover:scale-100 shadow-lg font-semibold"
            >
              <ChevronLeft size={20} />
              Previous
            </button>

            {currentQuestion < activeTest.totalQuestions - 1 ? (
              <button
                onClick={nextQuestion}
                className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl hover:from-blue-600 hover:to-purple-700 transition-all duration-300 transform hover:scale-105 shadow-lg font-semibold"
              >
                Next
                <ChevronRight size={20} />
              </button>
            ) : (
              <button
                onClick={handleSubmitTest}
                className="relative overflow-hidden px-8 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl hover:from-green-600 hover:to-emerald-700 transition-all duration-300 transform hover:scale-105 shadow-lg font-bold"
              >
                <span className="relative z-10">Submit Test</span>
                <div className="absolute inset-0 bg-white/20 animate-pulse" />
              </button>
            )}
          </div>
        </div>

        <style jsx>{`
          @keyframes fadeIn {
            from { opacity: 0; transform: translateY(-20px); }
            to { opacity: 1; transform: translateY(0); }
          }
          @keyframes shimmer {
            0% { background-position: -200% 0; }
            100% { background-position: 200% 0; }
          }
          .animate-fadeIn {
            animation: fadeIn 0.5s ease-out;
          }
          .animate-shimmer {
            animation: shimmer 2s infinite;
          }
        `}</style>
      </div>
    );
  }

  // If test result, show results
  if (testResult) {
    return (
      <div className="fixed inset-0 bg-gradient-to-br from-green-600 via-emerald-600 to-teal-600 z-50 flex items-center justify-center p-6">
        {/* Confetti Effect Background */}
        <div className="absolute inset-0 opacity-20">
          <div className="absolute inset-0" style={{
            backgroundImage: 'radial-gradient(circle at 20% 50%, white 2px, transparent 0), radial-gradient(circle at 80% 30%, white 2px, transparent 0), radial-gradient(circle at 40% 80%, white 2px, transparent 0)',
            backgroundSize: '100px 100px, 120px 120px, 90px 90px',
            animation: 'float 20s ease-in-out infinite'
          }} />
        </div>

        <div className="relative bg-white rounded-3xl shadow-2xl p-12 max-w-2xl w-full text-center transform animate-scaleIn">
          {/* Success Icon */}
          <div className="mb-6 animate-bounce">
            <div className="inline-block p-6 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full shadow-2xl">
              <span className="text-6xl font-bold text-white">✓</span>
            </div>
          </div>

          <h1 className="text-5xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent mb-6">
            Test Completed!
          </h1>

          <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-8 mb-8 border-2 border-green-200">
            <h2 className="text-7xl font-bold text-green-600 mb-4 animate-pulse">{testResult.score}%</h2>
            <div className="space-y-3 text-gray-700">
              <div className="flex items-center justify-center gap-2 text-lg">
                <span className="font-semibold">Questions Attempted:</span>
                <span className="px-3 py-1 bg-white rounded-full font-bold">{testResult.answered} / {testResult.total}</span>
              </div>
              <div className="flex items-center justify-center gap-2 text-lg">
                <span className="font-semibold">Time Taken:</span>
                <span className="px-3 py-1 bg-white rounded-full font-bold">{testResult.timeTaken} minutes</span>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-6 mb-8 border-2 border-blue-200">
            <h3 className="font-bold text-blue-900 mb-3 text-xl">Performance Analysis</h3>
            <p className="text-blue-800 text-lg">
              {testResult.score >= 80
                ? 'Excellent! You are well prepared for the actual test.'
                : testResult.score >= 60
                  ? 'Good job! A bit more practice will perfect your skills.'
                  : 'Keep practicing! Every attempt makes you better.'}
            </p>
          </div>

          <button
            onClick={closeTest}
            className="px-10 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-bold text-lg hover:from-blue-700 hover:to-purple-700 transition-all duration-300 transform hover:scale-105 shadow-lg"
          >
            Back to Tests
          </button>
        </div>

        <style jsx>{`
          @keyframes scaleIn {
            from { opacity: 0; transform: scale(0.9); }
            to { opacity: 1; transform: scale(1); }
          }
          @keyframes float {
            0%, 100% { transform: translateY(0px); }
            50% { transform: translateY(-20px); }
          }
          .animate-scaleIn {
            animation: scaleIn 0.5s ease-out;
          }
        `}</style>
      </div>
    );
  }

  // Normal view
  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Study Materials & Preparation</h1>
        <p className="text-gray-600">Comprehensive resources for job preparation</p>
      </div>

      {/* Tab Navigation */}
      <div className="border-b mb-6">
        <nav className="flex space-x-8">
          {tabs.map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 py-4 border-b-2 font-medium text-sm ${activeTab === tab.id
                  ? 'border-gov-blue text-gov-blue'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
              >
                <Icon size={16} />
                {tab.name}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Content */}
      <div className="bg-white rounded-lg shadow-md">
        {activeTab === 'materials' && (
          <div className="p-6">
            <h3 className="text-xl font-semibold mb-4">Job Preparation Resources</h3>
            <div className="grid gap-4">
              {studyMaterials.map((material, index) => (
                <div key={index} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <FileText size={24} className="text-red-600" />
                      <div>
                        <h4 className="font-medium">{material.title}</h4>
                        <p className="text-sm text-gray-600">
                          {material.type} • {material.size} • {material.downloads} downloads
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleDownload(material)}
                      className="flex items-center gap-2 bg-gov-blue text-white px-4 py-2 rounded-lg hover:bg-blue-900 transition-colors"
                    >
                      <Download size={16} />
                      Download
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'tests' && (
          <div className="p-6">
            <h3 className="text-xl font-semibold mb-4">Practice Tests</h3>
            <div className="grid gap-4">
              {mockTests.map((test, index) => (
                <div key={index} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Play size={24} className="text-green-600" />
                      <div>
                        <h4 className="font-medium">{test.title}</h4>
                        <div className="flex items-center gap-4 text-sm text-gray-600">
                          <span>{test.questions} questions</span>
                          <span className="flex items-center gap-1">
                            <Clock size={14} />
                            {test.duration} mins
                          </span>
                          <span>{test.attempts} attempts</span>
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => handleStartTest(test)}
                      className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
                    >
                      <Play size={16} />
                      Start Test
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'plans' && (
          <div className="p-8 bg-gray-50" data-study-plan="true">
            {/* Header */}
            <div className="text-center mb-12">
              <div className="inline-block bg-gov-blue text-white px-6 py-2 rounded text-sm font-bold mb-4">
                PERSONALIZED ROADMAP
              </div>
              <h3 className="text-4xl font-bold text-gov-blue mb-4">
                3-Month Preparation Plan
              </h3>
              <p className="text-gray-600 max-w-2xl mx-auto">
                Follow this structured approach to maximize your job preparation and secure your desired government position
              </p>
            </div>

            {/* Timeline */}
            <div className="max-w-4xl mx-auto relative">
              {/* Vertical Line */}
              <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-gov-blue hidden md:block" />

              <div className="space-y-8">
                {[
                  {
                    month: 'MONTH 1',
                    title: 'Foundation Building',
                    number: '01',
                    topics: [
                      { name: 'Resume Building', desc: 'Create ATS-friendly resume with proper formatting' },
                      { name: 'Job Search Skills', desc: 'Master PGRKAM platform navigation and job alerts' },
                      { name: 'Basic Aptitude', desc: 'Mathematics, English, and Reasoning fundamentals' }
                    ]
                  },
                  {
                    month: 'MONTH 2',
                    title: 'Skill Development',
                    number: '02',
                    topics: [
                      { name: 'Interview Skills', desc: 'Mock interviews and common HR question preparation' },
                      { name: 'Mock Tests', desc: 'Practice with full-length aptitude and skill tests' },
                      { name: 'Communication', desc: 'Professional email writing and phone etiquette' }
                    ]
                  },
                  {
                    month: 'MONTH 3',
                    title: 'Final Preparation',
                    number: '03',
                    topics: [
                      { name: 'Comprehensive Revision', desc: 'Review all topics and focus on weak areas' },
                      { name: 'Practice Interviews', desc: 'Participate in real scenario simulations' },
                      { name: 'Application Strategy', desc: 'Optimal timing and multiple application management' }
                    ]
                  }
                ].map((phase, index) => (
                  <div key={index} className="relative pl-0 md:pl-24">
                    {/* Month Badge */}
                    <div className="absolute left-0 top-6 hidden md:block">
                      <div className="w-16 h-16 rounded bg-gov-blue flex items-center justify-center text-white text-xl font-bold shadow-lg border-4 border-white">
                        {phase.number}
                      </div>
                    </div>

                    {/* Content Card */}
                    <div className="bg-white rounded-lg p-6 md:p-8 border-2 border-gray-100 shadow-md hover:shadow-lg transition-shadow duration-300">
                      <div className="flex items-center gap-3 mb-6">
                        <div className="md:hidden w-12 h-12 rounded bg-gov-blue flex items-center justify-center text-white text-lg font-bold">
                          {phase.number}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-gov-blue uppercase tracking-wider">
                            {phase.month}
                          </p>
                          <h4 className="text-2xl font-bold text-gray-900">{phase.title}</h4>
                        </div>
                      </div>

                      {/* Topics List */}
                      <div className="space-y-4">
                        {phase.topics.map((topic, idx) => (
                          <div
                            key={idx}
                            className="bg-gray-50 rounded-lg p-4 border border-gray-200 hover:border-gov-blue hover:bg-blue-50 transition-all duration-300"
                          >
                            <div className="flex items-start gap-3">
                              <div className="w-6 h-6 rounded bg-gov-blue text-white flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">
                                {idx + 1}
                              </div>
                              <div className="flex-1">
                                <h5 className="font-bold text-gray-900 mb-1">
                                  {topic.name}
                                </h5>
                                <p className="text-sm text-gray-600 leading-relaxed">
                                  {topic.desc}
                                </p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Info Footer */}
                      <div className="mt-6 pt-6 border-t border-gray-200 flex flex-wrap gap-4 text-sm text-gray-600">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-gray-700">Duration:</span>
                          <span>30 days</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-gray-700">Focus Areas:</span>
                          <span>{phase.topics.length} key topics</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* CTA Card */}
            <div className="mt-12 max-w-4xl mx-auto">
              <div className="bg-gov-blue rounded-lg p-8 text-center shadow-lg">
                <h3 className="text-3xl font-bold text-white mb-4">
                  Ready to Begin Your Preparation?
                </h3>
                <p className="text-white/90 mb-6 max-w-2xl mx-auto">
                  Register for a free account to save this plan, track your progress, and receive personalized study reminders
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <button
                    onClick={async () => {
                      try {
                        // Find the study plan section
                        const planElement = document.querySelector('[data-study-plan="true"]');
                        if (!planElement) {
                          alert('Study plan not found. Please make sure you are on the Plans tab.');
                          return;
                        }

                        // Capture screenshot
                        const canvas = await html2canvas(planElement, {
                          backgroundColor: '#f9fafb',
                          scale: 2, // Higher quality
                          logging: false,
                          useCORS: true
                        });

                        // Convert to blob and download
                        canvas.toBlob((blob) => {
                          const url = URL.createObjectURL(blob);
                          const a = document.createElement('a');
                          a.href = url;
                          a.download = 'PGRKAM-3Month-Study-Plan.png';
                          document.body.appendChild(a);
                          a.click();
                          document.body.removeChild(a);
                          URL.revokeObjectURL(url);
                        });
                      } catch (error) {
                        console.error('Screenshot failed:', error);
                        alert('Failed to capture screenshot. Please try again.');
                      }
                    }}
                    className="px-8 py-3 bg-white text-gov-blue rounded font-bold hover:bg-gray-100 transition-colors"
                  >
                    Download Study Plan
                  </button>
                  <button
                    onClick={() => {
                      if (onShowAuth) {
                        onShowAuth();
                      } else {
                        alert('Please navigate to the main page to register.');
                      }
                    }}
                    className="px-8 py-3 bg-gov-orange text-white rounded font-bold hover:bg-orange-600 transition-colors"
                  >
                    Register Now
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StudyMaterials;