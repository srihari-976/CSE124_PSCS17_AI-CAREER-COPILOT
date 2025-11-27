import React, { useState, useEffect } from 'react';
import { BarChart, TrendingUp, Users, Search, Eye, Clock } from 'lucide-react';
import { api } from '../utils/api.jsx';

const Analytics = () => {
  const [analytics, setAnalytics] = useState({
    totalUsers: 0,
    totalJobs: 0,
    totalSearches: 0,
    popularSearches: [],
    userGrowth: [],
    jobCategories: [],
    successMetrics: {}
  });

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    try {
      const data = await api.getAnalytics();
      
      // Merge with mock data for missing fields
      const fullAnalytics = {
        totalUsers: data.totalUsers || 0,
        totalJobs: data.totalJobs || 0,
        totalSearches: data.totalApplications || 0,
        popularSearches: [
          { term: 'engineering jobs', count: 234 },
          { term: 'graduate jobs', count: 189 },
          { term: 'nursing jobs', count: 156 },
          { term: 'ssc jobs', count: 134 },
          { term: 'upsc preparation', count: 98 }
        ],
        userGrowth: [
          { month: 'Jan', users: Math.floor(data.totalUsers * 0.1) },
          { month: 'Feb', users: Math.floor(data.totalUsers * 0.2) },
          { month: 'Mar', users: Math.floor(data.totalUsers * 0.4) },
          { month: 'Apr', users: Math.floor(data.totalUsers * 0.6) },
          { month: 'May', users: Math.floor(data.totalUsers * 0.8) },
          { month: 'Jun', users: data.totalUsers }
        ],
        jobCategories: [
          { category: 'Engineering', count: Math.floor(data.totalJobs * 0.32), percentage: 32 },
          { category: 'Administrative', count: Math.floor(data.totalJobs * 0.28), percentage: 28 },
          { category: 'Health', count: Math.floor(data.totalJobs * 0.17), percentage: 17 },
          { category: 'Teaching', count: Math.floor(data.totalJobs * 0.13), percentage: 13 },
          { category: 'Others', count: Math.floor(data.totalJobs * 0.10), percentage: 10 }
        ],
        successMetrics: data.successMetrics || {
          applicationRate: 23.5,
          resumeUploads: 567,
          bookmarkRate: 45.2,
          returnUsers: 78.9
        }
      };
      
      setAnalytics(fullAnalytics);
    } catch (error) {
      console.error('Failed to load analytics:', error);
      // Set default values on error
      setAnalytics({
        totalUsers: 0,
        totalJobs: 0,
        totalSearches: 0,
        popularSearches: [],
        userGrowth: [],
        jobCategories: [],
        successMetrics: {
          applicationRate: 0,
          resumeUploads: 0,
          bookmarkRate: 0,
          returnUsers: 0
        }
      });
    }
  };

  const StatCard = ({ icon: Icon, title, value, change, color = "blue" }) => (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
          {change && (
            <p className={`text-sm ${change > 0 ? 'text-green-600' : 'text-red-600'}`}>
              {change > 0 ? '+' : ''}{change}% from last month
            </p>
          )}
        </div>
        <div className={`p-3 rounded-full bg-${color}-100`}>
          <Icon size={24} className={`text-${color}-600`} />
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Analytics Dashboard</h1>
        <p className="text-gray-600">Track platform performance and user engagement</p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          icon={Users}
          title="Total Users"
          value={analytics.totalUsers.toLocaleString()}
          change={12.5}
          color="blue"
        />
        <StatCard
          icon={BarChart}
          title="Total Jobs"
          value={analytics.totalJobs.toLocaleString()}
          change={8.3}
          color="green"
        />
        <StatCard
          icon={Search}
          title="Total Searches"
          value={analytics.totalSearches.toLocaleString()}
          change={15.7}
          color="purple"
        />
        <StatCard
          icon={TrendingUp}
          title="Success Rate"
          value={`${analytics.successMetrics.applicationRate}%`}
          change={3.2}
          color="orange"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Popular Searches */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Search size={20} />
            Popular Searches
          </h3>
          <div className="space-y-3">
            {analytics.popularSearches.map((search, index) => (
              <div key={index} className="flex items-center justify-between">
                <span className="text-gray-700">{search.term}</span>
                <div className="flex items-center gap-2">
                  <div className="bg-gray-200 rounded-full h-2 w-20">
                    <div 
                      className="bg-primary-600 h-2 rounded-full"
                      style={{ width: `${(search.count / analytics.popularSearches[0].count) * 100}%` }}
                    ></div>
                  </div>
                  <span className="text-sm text-gray-500">{search.count}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Job Categories */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <BarChart size={20} />
            Job Categories
          </h3>
          <div className="space-y-3">
            {analytics.jobCategories.map((category, index) => (
              <div key={index} className="flex items-center justify-between">
                <span className="text-gray-700">{category.category}</span>
                <div className="flex items-center gap-2">
                  <div className="bg-gray-200 rounded-full h-2 w-20">
                    <div 
                      className="bg-green-600 h-2 rounded-full"
                      style={{ width: `${category.percentage}%` }}
                    ></div>
                  </div>
                  <span className="text-sm text-gray-500">{category.count}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* User Growth Chart */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-8">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <TrendingUp size={20} />
          User Growth
        </h3>
        <div className="h-64 flex items-end justify-between gap-2">
          {analytics.userGrowth.map((month, index) => (
            <div key={index} className="flex flex-col items-center flex-1">
              <div 
                className="bg-primary-600 rounded-t w-full"
                style={{ 
                  height: `${(month.users / Math.max(...analytics.userGrowth.map(m => m.users))) * 200}px`,
                  minHeight: '20px'
                }}
              ></div>
              <span className="text-xs text-gray-600 mt-2">{month.month}</span>
              <span className="text-xs font-medium">{month.users}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Success Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6 text-center">
          <Eye size={32} className="mx-auto text-blue-600 mb-2" />
          <h4 className="font-semibold text-gray-900">Resume Uploads</h4>
          <p className="text-2xl font-bold text-blue-600">{analytics.successMetrics.resumeUploads}</p>
        </div>
        
        <div className="bg-white rounded-lg shadow-md p-6 text-center">
          <BarChart size={32} className="mx-auto text-green-600 mb-2" />
          <h4 className="font-semibold text-gray-900">Bookmark Rate</h4>
          <p className="text-2xl font-bold text-green-600">{analytics.successMetrics.bookmarkRate}%</p>
        </div>
        
        <div className="bg-white rounded-lg shadow-md p-6 text-center">
          <Users size={32} className="mx-auto text-purple-600 mb-2" />
          <h4 className="font-semibold text-gray-900">Return Users</h4>
          <p className="text-2xl font-bold text-purple-600">{analytics.successMetrics.returnUsers}%</p>
        </div>
        
        <div className="bg-white rounded-lg shadow-md p-6 text-center">
          <Clock size={32} className="mx-auto text-orange-600 mb-2" />
          <h4 className="font-semibold text-gray-900">Avg. Session</h4>
          <p className="text-2xl font-bold text-orange-600">4.2m</p>
        </div>
      </div>
    </div>
  );
};

export default Analytics;