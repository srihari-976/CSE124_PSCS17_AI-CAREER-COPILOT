// Resume parsing and job matching service
export const parseResume = async (file) => {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target.result;
      const parsedData = extractResumeData(text);
      resolve(parsedData);
    };
    reader.readAsText(file);
  });
};

const extractResumeData = (text) => {
  const lowerText = text.toLowerCase();
  
  // Extract skills
  const skills = [];
  const skillKeywords = ['javascript', 'python', 'java', 'react', 'node', 'sql', 'html', 'css', 'engineering', 'management', 'finance', 'accounting', 'teaching', 'administration'];
  skillKeywords.forEach(skill => {
    if (lowerText.includes(skill)) {
      skills.push(skill);
    }
  });
  
  // Extract education
  let education = 'Graduate';
  if (lowerText.includes('b.tech') || lowerText.includes('b.e.')) education = 'B.Tech/B.E.';
  if (lowerText.includes('m.tech') || lowerText.includes('m.e.')) education = 'M.Tech/M.E.';
  if (lowerText.includes('mba')) education = 'MBA';
  if (lowerText.includes('phd')) education = 'PhD';
  
  // Extract experience
  const expMatch = text.match(/(\d+)\s*(year|yr)/i);
  const experience = expMatch ? parseInt(expMatch[1]) : 0;
  
  return {
    skills,
    education,
    experience,
    rawText: text
  };
};

export const matchJobsToResume = (resumeData, allJobs) => {
  return allJobs.map(job => {
    let score = 0;
    
    // Skill matching
    const jobSkills = job.skills.map(s => s.toLowerCase());
    const resumeSkills = resumeData.skills;
    
    resumeSkills.forEach(skill => {
      if (jobSkills.some(js => js.includes(skill) || skill.includes(js))) {
        score += 20;
      }
    });
    
    // Education matching
    if (job.title.toLowerCase().includes('engineer') && resumeData.education.includes('Tech')) {
      score += 30;
    }
    
    // Experience bonus
    if (resumeData.experience > 2) score += 10;
    
    return {
      ...job,
      matchScore: Math.min(95, Math.max(60, score))
    };
  }).sort((a, b) => b.matchScore - a.matchScore);
};