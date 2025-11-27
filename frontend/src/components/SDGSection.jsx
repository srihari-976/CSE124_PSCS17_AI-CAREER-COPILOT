import React from 'react';
import { Users, TrendingUp, Award } from 'lucide-react';

const SDGSection = () => {
  const metrics = [
    { icon: Users, label: "Job Seekers Helped", value: "10,000+" },
    { icon: TrendingUp, label: "Success Rate", value: "85%" },
    { icon: Award, label: "Partner Organizations", value: "50+" }
  ];

  return (
    <section className="py-20 px-4 bg-gradient-to-b from-white to-green-50">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <div className="inline-block px-3 py-1 bg-green-100 text-gov-green text-xs font-bold uppercase tracking-wider rounded-full mb-4">
            Social Impact
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Empowering the Nation's Youth</h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Contributing to the United Nations Sustainable Development Goal 8: Decent Work and Economic Growth.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Metrics */}
          <div className="grid grid-cols-3 gap-6">
            {metrics.map((metric, index) => (
              <div key={index} className="text-center p-6 bg-white rounded-lg shadow-sm border border-green-100 hover:border-gov-green transition-colors">
                <div className="w-12 h-12 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-4">
                  <metric.icon size={24} className="text-gov-green" />
                </div>
                <div className="text-2xl font-bold text-gray-900 mb-1">{metric.value}</div>
                <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{metric.label}</div>
              </div>
            ))}
          </div>

          {/* User Story */}
          <div className="bg-white rounded-lg p-8 shadow-md border-l-4 border-gov-green relative overflow-hidden">
            <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-green-50 rounded-full opacity-50"></div>

            <div className="flex items-start gap-4 relative z-10">
              <div className="w-12 h-12 bg-gov-green text-white rounded-full flex items-center justify-center flex-shrink-0 font-bold text-lg shadow-md">
                PS
              </div>
              <div>
                <h3 className="font-bold text-gray-900 mb-2 text-lg">Success Story</h3>
                <p className="text-gray-600 mb-4 italic leading-relaxed">
                  "JobSphere helped me find my dream job as a software engineer in just 2 weeks.
                  The multilingual support made it easy to communicate, and the verified job listings
                  gave me confidence in my applications."
                </p>
                <div className="text-sm">
                  <strong className="text-gray-900 block">Priya S.</strong>
                  <span className="text-gov-green font-medium">Software Engineer, Bangalore</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* SDG Badge */}
        <div className="text-center mt-16">
          <div className="inline-flex items-center gap-4 bg-white rounded-full px-8 py-4 shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
            <div className="w-10 h-10 bg-[#A21942] rounded flex items-center justify-center shadow-sm">
              <span className="text-white font-bold text-lg">8</span>
            </div>
            <div className="text-left">
              <span className="block text-xs text-gray-500 font-semibold uppercase">Supported Goal</span>
              <span className="text-gray-900 font-bold">Decent Work and Economic Growth</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SDGSection;