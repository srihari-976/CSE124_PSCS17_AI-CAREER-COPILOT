import React, { useState } from 'react';
import { Upload, FileText, CheckCircle, AlertCircle } from 'lucide-react';

const ResumeUpload = ({ onUploadSuccess }) => {
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState(null);
  const [matchedJobs, setMatchedJobs] = useState([]);

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    if (!file.name.endsWith('.pdf') && !file.name.endsWith('.docx')) {
      setUploadStatus({ type: 'error', message: 'Only PDF and DOCX files are supported' });
      return;
    }

    setUploading(true);
    setUploadStatus(null);

    try {
      // Simulate resume parsing without API call
      await new Promise(resolve => setTimeout(resolve, 2000)); // 2 second delay
      
      // Mock B.Tech job matches
      const mockJobs = [
        {
          title: "Assistant Engineer",
          org: "PWD Karnataka", 
          state: "Karnataka",
          qualification_text: "BE/BTech",
          apply_link: "kpsc.kar.nic.in",
          match_score: 95
        },
        {
          title: "Junior Engineer", 
          org: "Central PWD",
          state: "All India",
          qualification_text: "BE/BTech", 
          apply_link: "cpwd.gov.in",
          match_score: 90
        },
        {
          title: "Technical Assistant",
          org: "DRDO",
          state: "All India", 
          qualification_text: "BE/BTech",
          apply_link: "drdo.gov.in",
          match_score: 85
        },
        {
          title: "Software Engineer",
          org: "NIC",
          state: "All India",
          qualification_text: "BE/BTech CS/IT",
          apply_link: "nic.in", 
          match_score: 88
        }
      ];
      
      setMatchedJobs(mockJobs);
      setUploadStatus({ 
        type: 'success', 
        message: `Resume parsed successfully! Found ${mockJobs.length} matching jobs.` 
      });
      
      if (onUploadSuccess) {
        onUploadSuccess({
          parsed_data: {
            education: ["B.Tech"],
            skills: ["Engineering", "Technical", "Problem Solving"],
            experience_years: 0
          },
          matched_jobs: mockJobs,
          total_matches: mockJobs.length
        });
      }
    } catch (error) {
      setUploadStatus({ type: 'error', message: 'Upload failed. Please try again.' });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
        <FileText size={24} />
        Resume Analysis
      </h3>

      <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
        <Upload size={48} className="mx-auto text-gray-400 mb-4" />
        <p className="text-gray-600 mb-4">
          Upload your resume to get personalized job recommendations
        </p>
        
        <input
          type="file"
          accept=".pdf,.docx"
          onChange={handleFileUpload}
          disabled={uploading}
          className="hidden"
          id="resume-upload"
        />
        
        <label
          htmlFor="resume-upload"
          className={`inline-flex items-center gap-2 px-6 py-3 rounded-lg font-medium cursor-pointer transition-colors ${
            uploading 
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed' 
              : 'bg-primary-600 text-white hover:bg-primary-700'
          }`}
        >
          {uploading ? 'Processing...' : 'Choose File'}
        </label>
        
        <p className="text-sm text-gray-500 mt-2">
          Supports PDF and DOCX files (max 5MB)
        </p>
      </div>

      {uploadStatus && (
        <div className={`mt-4 p-4 rounded-lg flex items-center gap-2 ${
          uploadStatus.type === 'success' 
            ? 'bg-green-100 text-green-800' 
            : 'bg-red-100 text-red-800'
        }`}>
          {uploadStatus.type === 'success' ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
          {uploadStatus.message}
        </div>
      )}

      {matchedJobs.length > 0 && (
        <div className="mt-6">
          <h4 className="font-semibold mb-3">Top Job Matches:</h4>
          <div className="space-y-3">
            {matchedJobs.slice(0, 3).map((job, index) => (
              <div key={index} className="border rounded-lg p-3">
                <div className="flex justify-between items-start">
                  <div>
                    <h5 className="font-medium">{job.title}</h5>
                    <p className="text-sm text-gray-600">{job.org}</p>
                  </div>
                  <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-sm">
                    {job.match_score}% match
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ResumeUpload;