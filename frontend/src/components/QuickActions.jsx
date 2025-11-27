import React, { useState } from 'react';
import { Upload, FileText, Bell, Mail, CheckCircle } from 'lucide-react';

const QuickActions = ({ onResumeUploaded, onNavigateToStudy, onNavigateToJobMatcher }) => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [uploadedResume, setUploadedResume] = useState(null);
  const [uploading, setUploading] = useState(false);

  const handleResumeUpload = () => {
    if (onNavigateToJobMatcher) {
      onNavigateToJobMatcher();
    } else {
      alert('Resume analysis section not available');
    }
  };

  const handleSkillQuiz = () => {
    if (onNavigateToStudy) {
      onNavigateToStudy();
    } else {
      alert('Study materials section not available');
    }
  };

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      setTimeout(() => setSubscribed(false), 3000);
    }
  };

  return (
    <section className="py-20 px-4 bg-white border-t border-gray-100">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Quick Actions</h2>
          <p className="text-gray-600">Take the next step in your career journey</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {/* Upload Resume */}
          <div className="bg-white rounded-lg p-8 text-center border border-gray-200 hover:border-gov-blue hover:shadow-md transition-all">
            <div className="w-16 h-16 bg-blue-50 text-gov-blue rounded-full flex items-center justify-center mx-auto mb-6">
              <Upload size={28} />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-4">Upload Resume</h3>
            <p className="text-gray-600 mb-6 text-sm h-10">Get personalized government job recommendations based on your qualifications</p>
            <button
              onClick={handleResumeUpload}
              className="w-full bg-gov-blue text-white px-6 py-3 rounded-md hover:bg-blue-900 transition-colors font-medium shadow-sm"
            >
              Analyze Resume
            </button>
          </div>

          {/* Skill Quiz */}
          <div className="bg-white rounded-lg p-8 text-center border border-gray-200 hover:border-gov-orange hover:shadow-md transition-all">
            <div className="w-16 h-16 bg-orange-50 text-gov-orange rounded-full flex items-center justify-center mx-auto mb-6">
              <FileText size={28} />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-4">Exam Preparation</h3>
            <p className="text-gray-600 mb-6 text-sm h-10">Access previous year papers, mock tests, and study materials</p>
            <button
              onClick={handleSkillQuiz}
              className="w-full bg-gov-orange text-white px-6 py-3 rounded-md hover:bg-orange-600 transition-colors font-medium shadow-sm"
            >
              Start Prep
            </button>
          </div>

          {/* Job Alerts */}
          <div className="bg-white rounded-lg p-8 text-center border border-gray-200 hover:border-gov-green hover:shadow-md transition-all">
            <div className="w-16 h-16 bg-green-50 text-gov-green rounded-full flex items-center justify-center mx-auto mb-6">
              <Bell size={28} />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-4">Exam Alerts</h3>
            <p className="text-gray-600 mb-6 text-sm h-10">Get notified about new government job postings and exam dates</p>

            {subscribed ? (
              <div className="bg-green-50 text-gov-green border border-green-200 px-6 py-3 rounded-md font-medium flex items-center justify-center gap-2">
                <CheckCircle size={18} />
                Subscribed!
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="space-y-3">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-gov-green focus:border-transparent text-sm"
                  required
                />
                <button
                  type="submit"
                  className="w-full bg-gov-green text-white px-6 py-2 rounded-md hover:bg-green-700 transition-colors font-medium flex items-center justify-center gap-2 shadow-sm"
                >
                  <Mail size={16} />
                  Subscribe
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default QuickActions;