import React, { useState, useEffect } from 'react';
import { Search, Filter, MapPin, Calendar, DollarSign, Save, History } from 'lucide-react';

const AdvancedSearch = ({ onSearch, onSaveSearch }) => {
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({
    query: '',
    state: '',
    qualification: '',
    category: '',
    minSalary: '',
    maxSalary: '',
    deadline: '',
    experience: ''
  });
  const [savedSearches, setSavedSearches] = useState([]);
  const [searchHistory, setSearchHistory] = useState([]);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    loadSavedSearches();
    loadSearchHistory();
  }, []);

  const loadSavedSearches = () => {
    const saved = localStorage.getItem('saved_searches');
    if (saved) {
      setSavedSearches(JSON.parse(saved));
    }
  };

  const loadSearchHistory = () => {
    const history = localStorage.getItem('search_history');
    if (history) {
      setSearchHistory(JSON.parse(history));
    }
  };

  const handleSearch = async () => {
    setLoading(true);
    
    // Create search key for deduplication
    const searchKey = filters.query || 'Advanced search';
    
    // Remove existing entry with same search key
    const filteredHistory = searchHistory.filter(item => 
      (item.query || 'Advanced search') !== searchKey
    );
    
    // Add new entry at the beginning
    const newHistory = [
      { ...filters, timestamp: new Date().toISOString() },
      ...filteredHistory.slice(0, 9) // Keep last 9 + new one = 10 total
    ];
    
    setSearchHistory(newHistory);
    localStorage.setItem('search_history', JSON.stringify(newHistory));

    try {
      // Mock search results
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const mockResults = [
        {
          title: "Assistant Engineer",
          organization: "PWD Karnataka",
          state: "Karnataka",
          qualification_text: "BE/BTech",
          apply_link: "kpsc.kar.nic.in"
        },
        {
          title: "Staff Nurse",
          organization: "AIIMS Delhi",
          state: "Delhi",
          qualification_text: "GNM/BSc Nursing",
          apply_link: "aiims.edu"
        },
        {
          title: "Civil Services Officer",
          organization: "UPSC",
          state: "All India",
          qualification_text: "Graduate",
          apply_link: "upsc.gov.in"
        }
      ];
      
      // Filter based on search criteria
      let filteredResults = mockResults;
      if (filters.query) {
        filteredResults = mockResults.filter(job => 
          job.title.toLowerCase().includes(filters.query.toLowerCase()) ||
          job.organization.toLowerCase().includes(filters.query.toLowerCase())
        );
      }
      if (filters.state && filters.state !== 'All States') {
        filteredResults = filteredResults.filter(job => 
          job.state.toLowerCase().includes(filters.state.toLowerCase())
        );
      }
      
      setSearchResults(filteredResults);
      if (onSearch) onSearch(filters);
    } catch (error) {
      console.error('Search failed:', error);
      setSearchResults([]);
    } finally {
      setLoading(false);
    }
  };

  const saveCurrentSearch = () => {
    const searchName = prompt('Enter a name for this search:');
    if (searchName) {
      const newSearch = {
        id: Date.now(),
        name: searchName,
        filters: { ...filters },
        created: new Date().toISOString()
      };
      const updated = [...savedSearches, newSearch];
      setSavedSearches(updated);
      localStorage.setItem('saved_searches', JSON.stringify(updated));
      if (onSaveSearch) onSaveSearch(newSearch);
    }
  };

  const loadSavedSearch = (search) => {
    setFilters(search.filters || search);
    handleSearch();
  };

  const deleteSavedSearch = (id) => {
    const updated = savedSearches.filter(s => s.id !== id);
    setSavedSearches(updated);
    localStorage.setItem('saved_searches', JSON.stringify(updated));
  };

  const states = [
    'All India', 'Karnataka', 'Tamil Nadu', 'Maharashtra', 'Uttar Pradesh',
    'West Bengal', 'Gujarat', 'Rajasthan', 'Madhya Pradesh', 'Bihar',
    'Andhra Pradesh', 'Telangana', 'Kerala', 'Odisha', 'Punjab'
  ];

  const qualifications = [
    '10th Pass', '12th Pass', 'Diploma', 'Bachelors', 'Masters', 'PhD'
  ];

  const categories = [
    'Engineering', 'Administrative', 'Health', 'Teaching', 'Police',
    'Railway', 'Banking', 'Defense', 'Research', 'IT'
  ];

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-semibold flex items-center gap-2">
          <Search size={24} />
          Advanced Job Search
        </h3>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="flex items-center gap-2 text-primary-600 hover:text-primary-700"
        >
          <Filter size={16} />
          {showFilters ? 'Hide' : 'Show'} Filters
        </button>
      </div>

      {/* Main Search */}
      <div className="flex gap-2 mb-4">
        <input
          type="text"
          placeholder="Search jobs, organizations, or keywords..."
          value={filters.query}
          onChange={(e) => setFilters({...filters, query: e.target.value})}
          className="flex-1 border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
        />
        <button
          onClick={handleSearch}
          className="bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700 transition-colors"
        >
          Search
        </button>
      </div>

      {/* Advanced Filters */}
      {showFilters && (
        <div className="border-t pt-4 space-y-4">
          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <MapPin size={16} className="inline mr-1" />
                State
              </label>
              <select
                value={filters.state}
                onChange={(e) => setFilters({...filters, state: e.target.value})}
                className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="">All States</option>
                {states.map(state => (
                  <option key={state} value={state}>{state}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Qualification
              </label>
              <select
                value={filters.qualification}
                onChange={(e) => setFilters({...filters, qualification: e.target.value})}
                className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="">Any Qualification</option>
                {qualifications.map(qual => (
                  <option key={qual} value={qual}>{qual}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Category
              </label>
              <select
                value={filters.category}
                onChange={(e) => setFilters({...filters, category: e.target.value})}
                className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="">All Categories</option>
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <Calendar size={16} className="inline mr-1" />
                Application Deadline
              </label>
              <input
                type="date"
                value={filters.deadline}
                onChange={(e) => setFilters({...filters, deadline: e.target.value})}
                className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Experience Required
              </label>
              <select
                value={filters.experience}
                onChange={(e) => setFilters({...filters, experience: e.target.value})}
                className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="">Any Experience</option>
                <option value="fresher">Fresher</option>
                <option value="1-3">1-3 years</option>
                <option value="3-5">3-5 years</option>
                <option value="5+">5+ years</option>
              </select>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={saveCurrentSearch}
              className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
            >
              <Save size={16} />
              Save Search
            </button>
            <button
              onClick={() => setFilters({
                query: '', state: '', qualification: '', category: '',
                minSalary: '', maxSalary: '', deadline: '', experience: ''
              })}
              className="border border-gray-300 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Clear All
            </button>
          </div>
        </div>
      )}

      {/* Saved Searches */}
      {savedSearches.length > 0 && (
        <div className="border-t pt-4 mt-4">
          <h4 className="font-medium mb-2 flex items-center gap-2">
            <Save size={16} />
            Saved Searches
          </h4>
          <div className="flex flex-wrap gap-2">
            {savedSearches.map(search => (
              <div key={search.id} className="flex items-center gap-1 bg-gray-100 rounded-lg px-3 py-1">
                <button
                  onClick={() => loadSavedSearch(search)}
                  className="text-sm hover:text-primary-600"
                >
                  {search.name}
                </button>
                <button
                  onClick={() => deleteSavedSearch(search.id)}
                  className="text-red-500 hover:text-red-700 ml-1"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Search History */}
      {searchHistory.length > 0 && (
        <div className="border-t pt-4 mt-4">
          <h4 className="font-medium mb-2 flex items-center gap-2">
            <History size={16} />
            Recent Searches
          </h4>
          <div className="space-y-1">
            {searchHistory.slice(0, 5).map((search, index) => (
              <button
                key={index}
                onClick={() => loadSavedSearch(search)}
                className="block text-sm text-gray-600 hover:text-primary-600 truncate w-full text-left"
              >
                {search.query || 'Advanced search'} - {new Date(search.timestamp).toLocaleDateString()}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Search Results */}
      {searchResults.length > 0 && (
        <div className="mt-6 bg-white rounded-lg shadow-md p-6">
          <h4 className="font-semibold mb-4">Search Results ({searchResults.length} jobs found)</h4>
          <div className="space-y-4">
            {searchResults.map((job, index) => (
              <div key={index} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                <div className="flex justify-between items-start">
                  <div>
                    <h5 className="font-medium">{job.title}</h5>
                    <p className="text-gray-600">{job.organization}</p>
                    <p className="text-sm text-gray-500">{job.state}</p>
                    <p className="text-sm text-gray-500">Required: {job.qualification_text}</p>
                  </div>
                  <div className="flex gap-2">
                    <button className="text-blue-600 hover:text-blue-700 text-sm">
                      View Details
                    </button>
                    <button className="text-green-600 hover:text-green-700 text-sm">
                      Apply
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {loading && (
        <div className="mt-6 text-center py-8">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
          <p className="mt-2 text-gray-600">Searching jobs...</p>
        </div>
      )}
    </div>
  );
};

export default AdvancedSearch;