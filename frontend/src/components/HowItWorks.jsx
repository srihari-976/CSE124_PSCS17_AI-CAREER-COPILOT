import React from 'react';
import { MessageCircle, Database, Zap } from 'lucide-react';

const HowItWorks = () => {
  const steps = [
    {
      icon: MessageCircle,
      title: "Upload Resume",
      description: "Share your qualifications and get personalized recommendations"
    },
    {
      icon: Database,
      title: "Get Matches",
      description: "Live government job data from PGRKAM with exam schedules"
    },
    {
      icon: Zap,
      title: "Prepare & Apply",
      description: "Access study materials, previous papers, and application links"
    }
  ];

  return (
    <section className="py-20 px-4 bg-white border-b border-gray-100">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-16">
          <div className="inline-block px-3 py-1 bg-blue-50 text-gov-blue text-xs font-bold uppercase tracking-wider rounded-full mb-4">
            Process Flow
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-4">How It Works</h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            A simple, transparent process to help you secure a government position.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-12 relative">
          {/* Connector Line (Desktop) */}
          <div className="hidden md:block absolute top-12 left-0 w-full h-0.5 bg-gray-200 z-0 transform -translate-y-1/2"></div>

          {steps.map((step, index) => (
            <div key={index} className="text-center relative z-10 group">
              <div className="w-24 h-24 bg-white border-4 border-gray-100 rounded-full flex items-center justify-center mx-auto mb-6 relative transition-all duration-300 group-hover:border-gov-blue group-hover:shadow-lg">
                <step.icon size={32} className="text-gov-blue group-hover:scale-110 transition-transform" />
                <span className="absolute -top-2 -right-2 w-8 h-8 bg-gov-orange text-white rounded-full flex items-center justify-center text-sm font-bold shadow-sm border-2 border-white">
                  {index + 1}
                </span>
              </div>
              <h3 className="text-xl font-bold text-gov-blue mb-3">{step.title}</h3>
              <p className="text-gray-600 leading-relaxed text-sm px-4">{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;