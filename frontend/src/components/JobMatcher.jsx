import React, { useState } from 'react';
import { Search, MapPin, TrendingUp, Upload, FileText } from 'lucide-react';

const JobMatcher = ({ onNavigateToStudy }) => {
  const [formData, setFormData] = useState({
    degree: '',
    skills: '',
    location: ''
  });
  const [jobs, setJobs] = useState([]);
  const [showResults, setShowResults] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resumeUploaded, setResumeUploaded] = useState(false);

  const handleResumeUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    if (!file.name.endsWith('.pdf') && !file.name.endsWith('.docx')) {
      alert('Only PDF and DOCX files are supported');
      return;
    }

    setLoading(true);

    // Simulate processing
    setTimeout(() => {
      setResumeUploaded(true);
      setJobs(mockJobs);
      setShowResults(true);
      setLoading(false);
    }, 2000);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);

    setTimeout(() => {
      setJobs(mockJobs);
      setShowResults(true);
      setLoading(false);
    }, 1000);
  };

  return (
    <section id="job-matcher" className="py-20 px-4 bg-gray-50">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gov-blue mb-4">Resume Analysis & Job Matcher</h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Upload your resume to find government jobs that match your qualifications.
            Our AI analyzes your skills against official recruitment notifications.
          </p>
        </div>

        {/* Resume Upload */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 mb-8">
          <h3 className="text-xl font-semibold text-gray-900 mb-6 flex items-center gap-2 border-b pb-4">
            <Upload className="text-gov-orange" size={24} />
            Upload Resume for Smart Matching
          </h3>

          {resumeUploaded ? (
            <div className="bg-green-50 border border-green-200 rounded-lg p-6 text-center">
              <FileText size={48} className="mx-auto text-gov-green mb-4" />
              <h4 className="text-lg font-semibold text-green-800 mb-2">Resume Analyzed Successfully!</h4>
              <p className="text-green-600">Found {jobs.length} matching government jobs based on your qualifications</p>
            </div>
          ) : (
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-10 text-center hover:border-gov-blue transition-colors bg-gray-50">
              <input
                type="file"
                id="resume-upload"
                accept=".pdf,.docx"
                onChange={handleResumeUpload}
                className="hidden"
                disabled={loading}
              />
              <label
                htmlFor="resume-upload"
                className={`cursor-pointer ${loading ? 'opacity-50' : ''}`}
              >
                <div className="w-16 h-16 bg-blue-100 text-gov-blue rounded-full flex items-center justify-center mx-auto mb-4">
                  <Upload size={32} />
                </div>
                <p className="text-lg font-medium text-gray-900 mb-2">
                  {loading ? 'Analyzing Resume...' : 'Click to upload your resume'}
                </p>
                <p className="text-sm text-gray-500">Supported formats: PDF, DOCX (Max 5MB)</p>
              </label>
              {loading && (
                <div className="mt-6">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gov-orange mx-auto"></div>
                  <p className="text-sm text-gray-500 mt-2">Processing with AI...</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Manual Form */}
        <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 mb-8">
          <h3 className="text-xl font-semibold text-gray-900 mb-6 border-b pb-4">Or Search Manually</h3>

          <div className="grid md:grid-cols-3 gap-6 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Education Level
              </label>
              <select
                value={formData.degree}
                onChange={(e) => setFormData({ ...formData, degree: e.target.value })}
                className="w-full border border-gray-300 rounded-md px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-gov-blue focus:border-transparent bg-white"
                required
              >
                <option value="">Select education</option>
                <option value="10th">10th Pass</option>
                <option value="12th">12th Pass</option>
                <option value="diploma">Diploma</option>
                <option value="bachelors">Bachelor's Degree</option>
                <option value="btech">B.Tech/B.E.</option>
                <option value="masters">Master's Degree</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Skills/Specialization
              </label>
              <input
                type="text"
                value={formData.skills}
                onChange={(e) => setFormData({ ...formData, skills: e.target.value })}
                placeholder="e.g. Civil Engineering"
                className="w-full border border-gray-300 rounded-md px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-gov-blue focus:border-transparent"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Preferred Location
              </label>
              <input
                type="text"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                placeholder="e.g. Karnataka"
                className="w-full border border-gray-300 rounded-md px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-gov-blue focus:border-transparent"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gov-blue text-white py-3 rounded-md font-semibold hover:bg-blue-900 transition-colors flex items-center justify-center gap-2 shadow-sm"
          >
            <Search size={20} />
            {loading ? 'Searching...' : 'Find Matching Jobs'}
          </button>
        </form>

        {/* Results */}
        {showResults && (
          <div className="space-y-4">
            <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <span className="bg-gov-blue text-white text-sm px-2 py-1 rounded-full">{jobs.length}</span>
              Government Job Matches Found
            </h3>

            {jobs.map((job) => (
              <div key={job.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow relative overflow-hidden group">
                <div className="absolute top-0 left-0 w-1 h-full bg-gov-orange group-hover:bg-gov-blue transition-colors"></div>

                <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 pl-4">
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h4 className="text-lg font-bold text-gov-blue group-hover:text-blue-700 transition-colors">
                          {job.title}
                        </h4>
                        <p className="text-gray-600 font-medium">{job.company}</p>
                      </div>
                      <span className="bg-green-50 text-green-700 px-3 py-1 rounded-full text-sm font-semibold flex items-center gap-1 border border-green-100">
                        <TrendingUp size={14} />
                        {job.matchScore}% Match
                      </span>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600 mb-4 mt-4">
                      <div className="flex items-center gap-2">
                        <MapPin size={16} className="text-gray-400" />
                        {job.location}
                      </div>
                      <div className="font-medium text-gray-900">
                        ₹ {job.salary}
                      </div>
                      <div className="text-red-600 font-medium">
                        Deadline: {job.applicationDeadline}
                      </div>
                      <div className="text-orange-600">
                        Exam: {job.examDate}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 mt-2">
                      {job.skills.map((skill, idx) => (
                        <span key={idx} className="bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs border border-gray-200">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col gap-3 min-w-[140px]">
                    <a
                      href={job.applicationLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-gov-orange text-white px-4 py-2 rounded-md hover:bg-orange-600 transition-colors text-center font-medium shadow-sm"
                    >
                      Apply Now
                    </a>
                    <button
                      onClick={() => {
                        const studyTab = document.querySelector('[data-page="study"]');
                        if (studyTab) studyTab.click();
                        else if (onNavigateToStudy) onNavigateToStudy();
                      }}
                      className="bg-white text-gov-blue border border-gov-blue px-4 py-2 rounded-md hover:bg-blue-50 transition-colors text-center font-medium text-sm"
                    >
                      Exam Prep
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default JobMatcher;