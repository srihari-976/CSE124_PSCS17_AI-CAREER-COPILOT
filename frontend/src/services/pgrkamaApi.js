// Government Job Data Fetching Service
const GOVERNMENT_SITES = [
  { name: 'PGRKAM', url: 'https://pgrkam.com' },
  { name: 'APPSC', url: 'https://appsc.gov.in/Index/institute_home/ins/RECINS001' },
  { name: 'TSPSC', url: 'https://www.tspsc.gov.in/' },
  { name: 'KPSC', url: 'https://kpsc.kar.nic.in/' },
  { name: 'WBPSC', url: 'https://psc.wb.gov.in/' }
];

const CORS_PROXIES = [
  'https://api.allorigins.win/get?url=',
  'https://cors-anywhere.herokuapp.com/',
  'https://thingproxy.freeboard.io/fetch/'
];

export const fetchPGRKAMJobs = async (userLocation = '') => {
  console.log('Fetching jobs from backend API...');
  try {
    const response = await fetch('http://localhost:8000/api/jobs');
    const data = await response.json();

    if (data.jobs && data.jobs.length > 0) {
      return data.jobs.map((job, index) => ({
        id: job.unique_id || `job-${index}`,
        title: job.title,
        company: job.organization,
        location: job.state,
        salary: job.salary,
        matchScore: job.match_score || Math.floor(Math.random() * 20) + 80,
        skills: typeof job.skills === 'string' ? JSON.parse(job.skills) : (job.skills || []),
        examDate: 'TBA', // Could be added to DB schema if needed
        applicationDeadline: job.deadline || 'Check notification',
        applicationLink: job.apply_link,
        source: job.source || 'JobSphere',
        isLive: job.is_live
      }));
    }

    // Fallback if API returns empty
    return [];
  } catch (error) {
    console.error('Error fetching jobs from backend:', error);
    return [];
  }
};

// End of file