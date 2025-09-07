import React from 'react';
import { Github, ExternalLink } from 'lucide-react';
import { teamMembers } from '../data/mockData';

const AboutTeam = () => {
  return (
    <section className="py-20 px-4 bg-gray-50">
      <div className="max-w-6xl mx-auto">
        {/* Mission */}
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-6">About JobSphere</h2>
          <div className="max-w-4xl mx-auto">
            <p className="text-lg text-gray-600 leading-relaxed mb-8">
              JobSphere is an AI-powered government job guidance platform that helps students navigate 
              the complex world of government job applications. We provide personalized job recommendations 
              based on resume analysis, real-time job data from PGRKAM.com, exam preparation resources, 
              and step-by-step application guidance to help students secure government positions.
            </p>
            

          </div>
        </div>

        {/* Team */}
        <div className="text-center mb-12">
          <h3 className="text-2xl font-bold text-gray-900 mb-4">Our Team</h3>
          <p className="text-gray-600">Meet the people behind JobSphere</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mb-16">
          {teamMembers.map((member, index) => (
            <div key={index} className="bg-white rounded-xl p-8 shadow-lg text-center">
              <div className="w-32 h-32 bg-gray-200 rounded-full mx-auto mb-6 overflow-hidden">
                <div className="w-full h-full bg-gradient-to-br from-primary-200 to-primary-300 flex items-center justify-center">
                  <span className="text-2xl font-bold text-primary-700">
                    {member.name.split(' ').map(n => n[0]).join('')}
                  </span>
                </div>
              </div>
              <h4 className="text-xl font-semibold text-gray-900 mb-2">{member.name}</h4>
              <p className="text-primary-600 font-medium">{member.role}</p>
            </div>
          ))}
        </div>


      </div>
    </section>
  );
};

export default AboutTeam;