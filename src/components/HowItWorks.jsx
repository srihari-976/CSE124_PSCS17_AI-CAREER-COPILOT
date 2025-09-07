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
    <section className="py-20 px-4 bg-white">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">How It Works</h2>
          <p className="text-gray-600">Your complete government job application journey</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {steps.map((step, index) => (
            <div key={index} className="text-center relative">
              {/* Connector Line */}
              {index < steps.length - 1 && (
                <div className="hidden md:block absolute top-12 left-1/2 w-full h-0.5 bg-primary-200 z-0" 
                     style={{ transform: 'translateX(50%)' }} />
              )}
              
              {/* Step Content */}
              <div className="relative z-10">
                <div className="w-24 h-24 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-6 relative">
                  <step.icon size={32} className="text-primary-600" />
                  <span className="absolute -top-2 -right-2 w-8 h-8 bg-primary-600 text-white rounded-full flex items-center justify-center text-sm font-bold">
                    {index + 1}
                  </span>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">{step.title}</h3>
                <p className="text-gray-600 leading-relaxed">{step.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;