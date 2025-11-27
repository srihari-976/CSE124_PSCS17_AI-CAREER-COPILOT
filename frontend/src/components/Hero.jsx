import React from 'react';
import { MessageCircle, Search, Shield } from 'lucide-react';

const Hero = ({ onOpenChat }) => {
  const scrollToJobMatcher = () => {
    document.getElementById('job-matcher')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="relative overflow-hidden bg-white">
      {/* Background Pattern */}
      <div className="absolute inset-0 z-0 opacity-5">
        <div className="absolute inset-0 bg-[url('https://upload.wikimedia.org/wikipedia/commons/5/55/Emblem_of_India.svg')] bg-repeat space-x-12 opacity-10" style={{ backgroundSize: '100px' }}></div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-16 lg:py-24 relative z-10">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Content */}
          <div className="text-center lg:text-left">
            <div className="inline-flex items-center gap-2 bg-orange-50 border border-orange-100 text-gov-orange px-4 py-1.5 rounded-full text-sm font-semibold mb-6">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-orange-500"></span>
              </span>
              Official Government Job Portal
            </div>

            <h1 className="text-4xl lg:text-6xl font-bold text-gov-blue mb-6 leading-tight">
              Your Gateway to <br />
              <span className="text-gov-orange">Public Service</span> Careers
            </h1>

            <p className="text-lg text-gray-600 mb-8 leading-relaxed max-w-xl mx-auto lg:mx-0">
              Access real-time job notifications from PGRKAM (Punjab Ghar Ghar Rozgar and Karobar Mission).
              Powered by AI for personalized matching and exam preparation.
            </p>

            {/* Search Box */}
            <div className="bg-white p-2 rounded-lg shadow-lg border border-gray-200 flex flex-col sm:flex-row gap-2 max-w-lg mx-auto lg:mx-0 mb-8">
              <div className="flex-1 flex items-center px-4">
                <Search className="text-gray-400 mr-2" size={20} />
                <input
                  type="text"
                  placeholder="Search jobs (e.g. 'Civil Engineer')"
                  className="w-full py-2 outline-none text-gray-700"
                />
              </div>
              <button
                onClick={scrollToJobMatcher}
                className="bg-gov-blue text-white px-8 py-3 rounded-md font-medium hover:bg-blue-900 transition-colors"
              >
                Search Jobs
              </button>
            </div>

            {/* Trust Badges */}
            <div className="flex flex-wrap justify-center lg:justify-start gap-6 text-sm text-gray-500 font-medium">
              <div className="flex items-center gap-2">
                <Shield className="text-gov-green" size={18} />
                <span>Verified Listings</span>
              </div>
              <div className="flex items-center gap-2">
                <MessageCircle className="text-gov-blue" size={18} />
                <span>24/7 AI Support</span>
              </div>
            </div>
          </div>

          {/* Hero Visual - Official Look */}
          <div className="relative hidden lg:block">
            <div className="absolute -inset-4 bg-gradient-to-r from-gov-orange to-gov-green opacity-20 blur-2xl rounded-full"></div>
            <div className="relative bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
              <div className="bg-gov-blue text-white p-4 flex justify-between items-center">
                <span className="font-semibold">Latest Notifications</span>
                <span className="text-xs bg-white/20 px-2 py-1 rounded">Live Updates</span>
              </div>
              <div className="p-6 space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-start gap-4 p-3 rounded-lg hover:bg-gray-50 transition-colors border-b border-gray-50 last:border-0">
                    <div className="text-center">
                      <div className="text-3xl font-bold text-gov-blue">
                        {i === 1 ? '22,628' : i === 2 ? '1,187' : '2.2M+'}
                      </div>
                      <div className="text-sm text-gray-600">
                        {i === 1 ? 'Govt Jobs' : i === 2 ? 'Private Jobs' : 'Registered Users'}
                      </div>
                    </div>
                  </div>
                ))}
                <button onClick={scrollToJobMatcher} className="w-full text-center text-gov-blue text-sm font-medium hover:underline pt-2">
                  View All Notifications →
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;