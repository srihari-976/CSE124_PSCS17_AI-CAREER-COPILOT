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
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Powerful Features</h2>
          <p className="text-gray-600">Complete government job preparation ecosystem</p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <div key={index} className="bg-white rounded-xl p-8 shadow-lg hover:shadow-xl transition-shadow">
              <div className="w-16 h-16 bg-primary-100 rounded-lg flex items-center justify-center mb-6">
                <feature.icon size={28} className="text-primary-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">{feature.title}</h3>
              <p className="text-gray-600 leading-relaxed">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features;