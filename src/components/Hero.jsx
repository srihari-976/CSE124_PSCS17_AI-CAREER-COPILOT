import React from 'react';
import { MessageCircle, Search, Shield } from 'lucide-react';

const Hero = ({ onOpenChat }) => {
  const scrollToJobMatcher = () => {
    document.getElementById('job-matcher')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="bg-gradient-to-br from-primary-50 to-white py-20 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Content */}
          <div className="text-center lg:text-left">
            <h1 className="text-4xl lg:text-6xl font-bold text-gray-900 mb-6">
              JobSphere — Your Government Job Guide
            </h1>
            <p className="text-xl text-gray-600 mb-8 leading-relaxed">
              Get personalized government job recommendations, exam preparation guidance, and application assistance — all powered by PGRKAM data.
            </p>
            
            {/* CTAs */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start mb-8">
              <button
                onClick={onOpenChat}
                className="bg-primary-600 text-white px-8 py-4 rounded-lg font-semibold hover:bg-primary-700 transition-colors flex items-center justify-center gap-2"
                aria-label="Open JobSphere chat"
              >
                <MessageCircle size={20} />
                Ask JobSphere
              </button>
              <button
                onClick={scrollToJobMatcher}
                className="border-2 border-primary-600 text-primary-600 px-8 py-4 rounded-lg font-semibold hover:bg-primary-50 transition-colors flex items-center justify-center gap-2"
                aria-label="Find jobs"
              >
                <Search size={20} />
                Find Jobs
              </button>
            </div>

            {/* Trustline */}
            <div className="flex items-center justify-center lg:justify-start gap-2 text-sm text-gray-500">
              <Shield size={16} />
              <span>Live data from PGRKAM.com • Government Job Portal</span>
            </div>
          </div>

          {/* Hero Visual */}
          <div className="relative">
            <div className="bg-white rounded-2xl shadow-2xl p-8 border">
              <div className="aspect-video bg-gradient-to-br from-primary-100 to-primary-200 rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <MessageCircle size={48} className="text-primary-600 mx-auto mb-4" />
                  <p className="text-primary-700 font-semibold">Interactive Demo</p>
                  <p className="text-sm text-primary-600">Click "Ask JobSphere" to try</p>
                </div>
              </div>
            </div>
            
            {/* Floating elements */}
            <div className="absolute -top-4 -right-4 bg-green-500 text-white px-3 py-1 rounded-full text-sm font-semibold">
              Live AI
            </div>
            <div className="absolute -bottom-4 -left-4 bg-blue-500 text-white px-3 py-1 rounded-full text-sm font-semibold">
              Multilingual
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;