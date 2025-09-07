import React from 'react';
import { Users, TrendingUp, Award } from 'lucide-react';

const SDGSection = () => {
  const metrics = [
    { icon: Users, label: "Job Seekers Helped", value: "10,000+" },
    { icon: TrendingUp, label: "Success Rate", value: "85%" },
    { icon: Award, label: "Partner Organizations", value: "50+" }
  ];

  return (
    <section className="py-20 px-4 bg-green-50">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">SDG Impact & Metrics</h2>
          <p className="text-gray-600">Contributing to Sustainable Development Goal 8: Decent Work and Economic Growth</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Metrics */}
          <div className="grid grid-cols-3 gap-6">
            {metrics.map((metric, index) => (
              <div key={index} className="text-center">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <metric.icon size={24} className="text-green-600" />
                </div>
                <div className="text-2xl font-bold text-gray-900 mb-2">{metric.value}</div>
                <div className="text-sm text-gray-600">{metric.label}</div>
              </div>
            ))}
          </div>

          {/* User Story */}
          <div className="bg-white rounded-xl p-8 shadow-lg">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                <Users size={20} className="text-primary-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Success Story</h3>
                <p className="text-gray-600 mb-4">
                  "JobSphere helped me find my dream job as a software engineer in just 2 weeks. 
                  The multilingual support made it easy to communicate, and the verified job listings 
                  gave me confidence in my applications."
                </p>
                <div className="text-sm text-gray-500">
                  <strong>Priya S.</strong> - Software Engineer, Bangalore
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* SDG Badge */}
        <div className="text-center mt-12">
          <div className="inline-flex items-center gap-3 bg-white rounded-full px-6 py-3 shadow-md">
            <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-sm">8</span>
            </div>
            <span className="text-gray-700 font-medium">UN Sustainable Development Goal 8</span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SDGSection;