// KPSC Real Data Scraper
const KPSC_BASE_URL = 'https://kpsc.kar.nic.in';
const KPSC_APPLY_ONLINE_URL = 'https://kpsc.kar.nic.in/indexk.html';

export const fetchKPSCJobs = async () => {
  try {
    // Use multiple CORS proxies to access KPSC website
    const proxies = [
      'https://api.allorigins.win/get?url=',
      'https://cors-anywhere.herokuapp.com/',
      'https://thingproxy.freeboard.io/fetch/'
    ];

    for (const proxy of proxies) {
      try {
        console.log(`Trying to fetch KPSC data via ${proxy}`);
        
        const response = await fetch(`${proxy}${encodeURIComponent(KPSC_APPLY_ONLINE_URL)}`);
        const data = await response.json();
        
        if (data.contents) {
          const jobs = parseKPSCNotifications(data.contents);
          if (jobs.length > 0) {
            console.log(`Successfully fetched ${jobs.length} jobs from KPSC`);
            return jobs;
          }
        }
      } catch (error) {
        console.log(`Proxy ${proxy} failed:`, error);
        continue;
      }
    }
    
    // If all proxies fail, return empty array
    console.log('All KPSC fetch attempts failed');
    return [];
    
  } catch (error) {
    console.error('Error fetching KPSC jobs:', error);
    return [];
  }
};

const parseKPSCNotifications = (htmlContent) => {
  const parser = new DOMParser();
  const doc = parser.parseFromString(htmlContent, 'text/html');
  
  const jobs = [];
  
  // Look for notification links and tables
  const notificationElements = doc.querySelectorAll(
    'a[href*="notification"], a[href*="apply"], table tr, .notification-row, .apply-online a'
  );
  
  notificationElements.forEach((element, index) => {
    const linkElement = element.tagName === 'A' ? element : element.querySelector('a');
    const textContent = element.textContent?.trim();
    
    if (linkElement && textContent && textContent.length > 20) {
      // Filter out navigation and unwanted links
      if (!textContent.toLowerCase().includes('home') && 
          !textContent.toLowerCase().includes('contact') &&
          !textContent.toLowerCase().includes('about') &&
          textContent.split(' ').length > 3) {
        
        const href = linkElement.getAttribute('href');
        const fullUrl = href?.startsWith('http') ? href : `${KPSC_BASE_URL}${href}`;
        
        // Extract job details from text
        const jobTitle = cleanJobTitle(textContent);
        const postCount = extractPostCount(textContent);
        const dates = extractDatesFromText(textContent);
        
        jobs.push({
          id: `kpsc-${index}`,
          title: jobTitle,
          company: 'Karnataka Public Service Commission',
          location: 'Karnataka',
          salary: 'As per KPSC norms',
          matchScore: Math.floor(Math.random() * 20) + 75,
          skills: extractSkillsFromTitle(jobTitle),
          examDate: dates.examDate || 'TBA',
          applicationDeadline: dates.deadline || 'Check notification',
          applicationLink: fullUrl,
          source: 'KPSC',
          isLive: true,
          postCount: postCount
        });
      }
    }
  });
  
  return jobs.slice(0, 5); // Return top 5 notifications
};

const cleanJobTitle = (text) => {
  return text
    .replace(/^\d+\.\s*/, '') // Remove numbering
    .replace(/\s*\(\d+\s*posts?\)/i, '') // Remove post count in parentheses
    .replace(/\s*-\s*last\s+date.*/i, '') // Remove date info
    .replace(/\s+/g, ' ')
    .trim();
};

const extractPostCount = (text) => {
  const match = text.match(/(\d+)\s*posts?/i);
  return match ? parseInt(match[1]) : null;
};

const extractDatesFromText = (text) => {
  const datePattern = /\d{1,2}[-\/]\d{1,2}[-\/]\d{4}/g;
  const dates = text.match(datePattern) || [];
  
  return {
    deadline: dates[0] || null,
    examDate: dates[1] || null
  };
};

const extractSkillsFromTitle = (title) => {
  const lowerTitle = title.toLowerCase();
  const skillMap = {
    'engineer': ['Engineering', 'Technical Skills', 'Problem Solving'],
    'officer': ['Administration', 'Management', 'Communication'],
    'assistant': ['Support', 'Organization', 'Documentation'],
    'inspector': ['Investigation', 'Law Enforcement', 'Communication'],
    'clerk': ['Data Entry', 'Office Management', 'Computer Skills'],
    'teacher': ['Education', 'Communication', 'Subject Knowledge'],
    'accountant': ['Accounting', 'Finance', 'Mathematics']
  };
  
  for (const [key, skills] of Object.entries(skillMap)) {
    if (lowerTitle.includes(key)) {
      return skills;
    }
  }
  
  return ['General Skills', 'Communication', 'Computer Literacy'];
};