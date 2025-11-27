import React from 'react';
import { Globe, Shield, Target, Mic, Bell, Wifi } from 'lucide-react';

const Features = () => {
  const features = [
    {
      icon: Globe,
      title: "Resume Analysis",
      description: "AI-powered resume screening to match you with suitable government positions"
    },
    {
      icon: Shield,
      title: "Live PGRKAM Data",
      description: "Real-time government job listings directly from official PGRKAM portal"
    },
    {
      icon: Target,
      title: "Exam Preparation",
      description: "Previous year papers, study materials, and exam schedules for each position"
    },
    {
      icon: Mic,
      title: "Application Guidance",
      description: "Step-by-step help with application forms and document requirements"
    },
    {
      icon: Bell,
      title: "Exam Alerts",
      description: "Never miss application deadlines or exam dates with smart notifications"
    },
    {
      icon: Wifi,
      title: "YouTube Resources",
      description: "Curated video tutorials and preparation content from top educators"
    }
  ];

  return (
    <section className="py-20 px-4 bg-gray-50">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <div className="inline-block px-3 py-1 bg-blue-50 text-gov-blue text-xs font-bold uppercase tracking-wider rounded-full mb-4">
            Key Features
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Comprehensive Support Ecosystem</h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Everything you need to succeed in government exams, from application to appointment.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <div key={index} className="bg-white rounded-lg p-8 shadow-sm border border-gray-200 hover:border-gov-blue hover:shadow-md transition-all duration-300 group">
              <div className="w-14 h-14 bg-blue-50 rounded-lg flex items-center justify-center mb-6 group-hover:bg-gov-blue transition-colors">
                <feature.icon size={28} className="text-gov-blue group-hover:text-white transition-colors" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-gov-blue transition-colors">{feature.title}</h3>
              <p className="text-gray-600 leading-relaxed text-sm">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features;