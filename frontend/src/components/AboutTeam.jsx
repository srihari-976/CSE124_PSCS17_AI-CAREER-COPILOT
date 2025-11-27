import React from 'react';
import { Linkedin, Mail, Github, Award } from 'lucide-react';

const AboutTeam = () => {
  const teamMembers = [
    {
      name: "SRIHARI R",
      role: "AI/ML Engineer",
      initials: "SR",
      color: "from-blue-500 to-cyan-500",
      expertise: ["Machine Learning", "Deep Learning", "AI Solutions"],
      email: "mailto:srihari@jobsphere.in",
      linkedin: "#",
      github: "#"
    },
    {
      name: "ADARSHA BV",
      role: "Web Developer",
      initials: "AB",
      color: "from-purple-500 to-pink-500",
      expertise: ["React", "Node.js", "Full Stack"],
      email: "mailto:adarsha@jobsphere.in",
      linkedin: "#",
      github: "#"
    },
    {
      name: "MOHAMMED USMAN HUSSAIN",
      role: "Developer",
      initials: "MUH",
      color: "from-orange-500 to-red-500",
      expertise: ["Backend", "Database", "APIs"],
      email: "mailto:usman@jobsphere.in",
      linkedin: "#",
      github: "#"
    }
  ];

  return (
    <section id="about-team" className="py-20 px-4 bg-gradient-to-b from-white to-gray-50">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-16">
          <div className="inline-block bg-gov-orange/10 border border-gov-orange/20 text-gov-orange px-4 py-2 rounded-full text-sm font-semibold mb-4">
            <Award className="inline mr-2" size={16} />
            Meet the Experts
          </div>
          <h2 className="text-4xl lg:text-5xl font-bold text-gov-blue mb-4">
            Our Team
          </h2>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto">
            Meet the passionate people behind JobSphere, dedicated to empowering job seekers
          </p>
        </div>

        {/* Team Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {teamMembers.map((member, index) => (
            <div
              key={index}
              className="group relative bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden border border-gray-100"
            >
              {/* Gradient Background */}
              <div className={`absolute inset-0 bg-gradient-to-br ${member.color} opacity-0 group-hover:opacity-5 transition-opacity duration-300`} />

              {/* Card Content */}
              <div className="relative p-8">
                {/* Avatar */}
                <div className="mb-6">
                  <div className={`w-24 h-24 mx-auto rounded-full bg-gradient-to-br ${member.color} flex items-center justify-center text-white text-2xl font-bold shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                    {member.initials}
                  </div>
                  {/* Online Indicator */}
                  <div className="relative -mt-6 flex justify-center">
                    <div className="w-4 h-4 bg-green-500 border-4 border-white rounded-full" />
                  </div>
                </div>

                {/* Info */}
                <div className="text-center mb-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-gov-blue transition-colors">
                    {member.name}
                  </h3>
                  <p className={`text-transparent bg-clip-text bg-gradient-to-r ${member.color} font-semibold mb-4`}>
                    {member.role}
                  </p>

                  {/* Expertise Tags */}
                  <div className="flex flex-wrap gap-2 justify-center">
                    {member.expertise.map((skill, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1 bg-gray-100 text-gray-700 text-xs rounded-full border border-gray-200 group-hover:bg-blue-50 group-hover:border-blue-200 transition-colors"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Social Links */}
                <div className="flex justify-center gap-3 pt-6 border-t border-gray-100">
                  <a
                    href={member.email}
                    className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-100 text-gray-600 hover:bg-red-500 hover:text-white transition-all duration-300 hover:scale-110"
                  >
                    <Mail size={18} />
                  </a>
                  <a
                    href={member.linkedin}
                    className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-100 text-gray-600 hover:bg-blue-600 hover:text-white transition-all duration-300 hover:scale-110"
                  >
                    <Linkedin size={18} />
                  </a>
                  <a
                    href={member.github}
                    className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-100 text-gray-600 hover:bg-gray-900 hover:text-white transition-all duration-300 hover:scale-110"
                  >
                    <Github size={18} />
                  </a>
                </div>
              </div>

              {/* Decorative Corner */}
              <div className={`absolute top-0 right-0 w-20 h-20 bg-gradient-to-br ${member.color} opacity-10 rounded-bl-full`} />
            </div>
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="mt-16 text-center">
          <div className="inline-block bg-white rounded-xl shadow-md border border-gray-200 p-8">
            <h3 className="text-2xl font-bold text-gray-900 mb-3">Want to Join Our Mission?</h3>
            <p className="text-gray-600 mb-6 max-w-md">
              We're always looking for talented individuals to help us make government jobs more accessible.
            </p>
            <a
              href="mailto:careers@jobsphere.in"
              className="inline-flex items-center gap-2 bg-gov-blue text-white px-8 py-3 rounded-lg hover:bg-blue-900 transition-colors font-semibold shadow-sm"
            >
              <Mail size={20} />
              Get in Touch
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutTeam;