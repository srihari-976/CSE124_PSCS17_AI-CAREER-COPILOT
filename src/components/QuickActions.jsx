import React, { useState } from 'react';
import { Upload, FileText, Bell, Mail, CheckCircle } from 'lucide-react';
import { parseResume } from '../services/resumeParser';

const QuickActions = ({ onResumeUploaded }) => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [uploadedResume, setUploadedResume] = useState(null);
  const [uploading, setUploading] = useState(false);

  const handleResumeUpload = async (event) => {
    const file = event.target.files[0];
    if (file) {
      const fileType = file.type;
      const validTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
      
      if (validTypes.includes(fileType)) {
        setUploading(true);
        try {
          const resumeData = await parseResume(file);
          setUploadedResume({ file: file.name, data: resumeData });
          if (onResumeUploaded) {
            onResumeUploaded(resumeData);
          }
        } catch (error) {
          alert('Error processing resume. Please try again.');
        } finally {
          setUploading(false);
        }
      } else {
        alert('Please upload only PDF or DOC files.');
      }
    }
  };

  const handleSkillQuiz = () => {
    // Mock skill quiz
    alert('Skill assessment quiz launching soon!');
  };

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      setTimeout(() => setSubscribed(false), 3000);
    }
  };

  return (
    <section className="py-20 px-4 bg-white">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Quick Actions</h2>
          <p className="text-gray-600">Take the next step in your career journey</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {/* Upload Resume */}
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-8 text-center">
            <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <Upload size={28} className="text-white" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Upload Resume</h3>
            <p className="text-gray-600 mb-6">Get personalized government job recommendations based on your qualifications</p>
            {uploadedResume ? (
              <div className="bg-green-100 text-green-800 px-6 py-3 rounded-lg font-medium flex items-center gap-2">
                <CheckCircle size={20} />
                <div>
                  <div className="font-semibold">Resume Uploaded!</div>
                  <div className="text-sm">{uploadedResume.file}</div>
                </div>
              </div>
            ) : (
              <div className="relative">
                <input
                  type="file"
                  id="resume-upload"
                  accept=".pdf,.doc,.docx"
                  onChange={handleResumeUpload}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  disabled={uploading}
                />
                <label
                  htmlFor="resume-upload"
                  className={`px-6 py-3 rounded-lg font-medium cursor-pointer inline-block transition-colors ${
                    uploading 
                      ? 'bg-gray-400 text-white cursor-not-allowed' 
                      : 'bg-blue-500 text-white hover:bg-blue-600'
                  }`}
                >
                  {uploading ? 'Processing...' : 'Upload Resume'}
                </label>
              </div>
            )}
          </div>

          {/* Skill Quiz */}
          <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-8 text-center">
            <div className="w-16 h-16 bg-purple-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <FileText size={28} className="text-white" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Exam Preparation</h3>
            <p className="text-gray-600 mb-6">Access previous year papers, mock tests, and study materials</p>
            <button
              onClick={handleSkillQuiz}
              className="bg-purple-500 text-white px-6 py-3 rounded-lg hover:bg-purple-600 transition-colors font-medium"
            >
              Start Prep
            </button>
          </div>

          {/* Job Alerts */}
          <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-8 text-center">
            <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <Bell size={28} className="text-white" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Exam Alerts</h3>
            <p className="text-gray-600 mb-6">Get notified about new government job postings and exam dates</p>
            
            {subscribed ? (
              <div className="bg-green-500 text-white px-6 py-3 rounded-lg font-medium">
                ✓ Subscribed Successfully!
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="space-y-3">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  required
                />
                <button
                  type="submit"
                  className="w-full bg-green-500 text-white px-6 py-2 rounded-lg hover:bg-green-600 transition-colors font-medium flex items-center justify-center gap-2"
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