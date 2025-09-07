import React, { useState, useEffect } from 'react';
import { Search, MapPin, DollarSign, TrendingUp, RefreshCw } from 'lucide-react';
import { fetchPGRKAMJobs } from '../services/pgrkamaApi';
import { matchJobsToResume } from '../services/resumeParser';

const JobMatcher = ({ resumeData }) => {
  const [formData, setFormData] = useState({
    degree: '',
    skills: '',
    location: ''
  });
  const [showResults, setShowResults] = useState(false);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [allJobs, setAllJobs] = useState([]);

  useEffect(() => {
    loadPGRKAMJobs();
  }, []);

  useEffect(() => {
    if (resumeData && allJobs.length > 0) {
      const matchedJobs = matchJobsToResume(resumeData, allJobs);
      setJobs(matchedJobs);
      setShowResults(true);
    }
  }, [resumeData, allJobs]);

  const loadPGRKAMJobs = async () => {
    setLoading(true);
    try {
      const pgrkamaJobs = await fetchPGRKAMJobs(formData.location);
      setAllJobs(pgrkamaJobs);
      
      // If resume data exists, match jobs to resume
      if (resumeData) {
        const matchedJobs = matchJobsToResume(resumeData, pgrkamaJobs);
        setJobs(matchedJobs);
        setShowResults(true);
      } else {
        setJobs(pgrkamaJobs);
      }
      
      setLastUpdated(new Date().toLocaleString());
    } catch (error) {
      console.error('Failed to load PGRKAM jobs:', error);
      setJobs([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (resumeData) {
      // Use resume data for matching
      const matchedJobs = matchJobsToResume(resumeData, allJobs);
      setJobs(matchedJobs);
    }
    
    setShowResults(true);
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <section id="job-matcher" className="py-20 px-4 bg-gray-50">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Government Job Matcher</h2>
          <p className="text-gray-600">Live data from PGRKAM.com - Find government jobs based on your qualifications</p>
          <div className="flex items-center justify-center gap-4 mt-4">
            <button
              onClick={loadPGRKAMJobs}
              disabled={loading}
              className="flex items-center gap-2 text-sm bg-green-100 text-green-700 px-3 py-1 rounded-full hover:bg-green-200 transition-colors"
            >
              <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
              {loading ? 'Fetching from PGRKAM...' : 'Refresh Live Data'}
            </button>
            {lastUpdated && (
              <span className="text-xs text-gray-500">Last synced: {lastUpdated}</span>
            )}
            <span className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded-full">🔴 LIVE</span>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-lg p-8 mb-8">
          <div className="grid md:grid-cols-3 gap-6 mb-6">
            <div>
              <label htmlFor="degree" className="block text-sm font-medium text-gray-700 mb-2">
                Degree/Education
              </label>
              <select
                id="degree"
                value={formData.degree}
                onChange={(e) => handleInputChange('degree', e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary-500"
                required
              >
                <option value="">Select degree</option>
                <option value="btech">B.Tech/B.E.</option>
                <option value="mtech">M.Tech/M.E.</option>
                <option value="bca">BCA</option>
                <option value="mca">MCA</option>
                <option value="bsc">B.Sc</option>
                <option value="msc">M.Sc</option>
                <option value="ba">B.A.</option>
                <option value="ma">M.A.</option>
                <option value="bcom">B.Com</option>
                <option value="mcom">M.Com</option>
              </select>
            </div>

            <div>
              <label htmlFor="skills" className="block text-sm font-medium text-gray-700 mb-2">
                Specialization/Skills
              </label>
              <input
                type="text"
                id="skills"
                value={formData.skills}
                onChange={(e) => handleInputChange('skills', e.target.value)}
                placeholder="Civil Engineering, Public Administration, Finance"
                className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary-500"
                required
              />
            </div>

            <div>
              <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-2">
                Preferred Location
              </label>
              <input
                type="text"
                id="location"
                value={formData.location}
                onChange={(e) => handleInputChange('location', e.target.value)}
                placeholder="Bangalore, Mumbai, Delhi"
                className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary-500"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-primary-600 text-white py-3 rounded-lg font-semibold hover:bg-primary-700 transition-colors flex items-center justify-center gap-2"
          >
            <Search size={20} />
            Find Matching Jobs
          </button>
        </form>

        {/* Results */}
        {(showResults || resumeData) && (
          <div className="space-y-4">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">
              {jobs.length > 0 ? `{jobs.length} Government Job Matches` : 'No Jobs Found'}
              {resumeData && <span className="text-sm text-green-600 ml-2">(Based on your resume)</span>}
            </h3>
            {jobs.length > 0 ? jobs.map((job) => (
              <div key={job.id} className="bg-white rounded-lg shadow-md p-6 border-l-4 border-primary-500">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h4 className="text-lg font-semibold text-gray-900">{job.title}</h4>
                      <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-sm font-medium flex items-center gap-1">
                        <TrendingUp size={14} />
                        {job.matchScore}% match
                      </span>
                    </div>
                    <p className="text-gray-600 mb-2">{job.company}</p>
                    <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                      <span className="flex items-center gap-1">
                        <MapPin size={14} />
                        {job.location}
                      </span>
                      <span className="flex items-center gap-1">
                        <span className="text-green-600">💰</span>
                        {job.salary}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-4 text-xs mt-2">
                      <span className="text-red-600">Exam: {job.examDate}</span>
                      <span className="text-orange-600">Apply by: {job.applicationDeadline}</span>
                      {job.isLive && <span className="bg-green-100 text-green-700 px-2 py-1 rounded-full">🔴 Live from PGRKAM</span>}
                    </div>
                    <div className="flex flex-wrap gap-2 mt-3">
                      {job.skills.map((skill, idx) => (
                        <span key={idx} className="bg-primary-100 text-primary-700 px-2 py-1 rounded text-xs">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="flex flex-col gap-2">
                    <a 
                      href={job.applicationLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700 transition-colors whitespace-nowrap text-center"
                    >
                      Apply Now
                    </a>
                    <button className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors whitespace-nowrap text-xs">
                      Exam Prep
                    </button>
                  </div>
                </div>
              </div>
            )) : (
              <div className="text-center py-8 text-gray-500">
                <p>No government jobs found. Try refreshing or check back later.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};

export default JobMatcher;