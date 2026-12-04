
import React from 'react';

const Feature: React.FC<{ icon: string; title: string; desc: string; color: string }> = ({ icon, title, desc, color }) => (
  <div className="group p-10 bg-white/5 backdrop-blur-sm rounded-3xl border border-white/10 hover:border-elite-neon transition-all duration-500 hover:-translate-y-2">
    <div className={`w-20 h-20 rounded-2xl ${color} flex items-center justify-center mb-8 shadow-xl group-hover:scale-110 transition-transform`}>
      <i className={`fas ${icon} text-3xl text-white`}></i>
    </div>
    <h3 className="text-2xl font-bold mb-4 text-white group-hover:text-elite-neon transition-colors">{title}</h3>
    <p className="text-slate-400 leading-relaxed">{desc}</p>
  </div>
);

const About: React.FC = () => {
  return (
    <section id="about" className="py-32 relative overflow-hidden">
      <div className="container mx-auto px-6">
        <div className="text-center mb-20 max-w-3xl mx-auto">
          <h2 className="text-5xl font-black mb-8 leading-tight">
            WHY CHOOSE <span className="gradient-text">ELITEFIT</span>?
          </h2>
          <p className="text-xl text-slate-400">
            We offer more than just a place to workout. We provide a complete ecosystem for your body transformation.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-10">
          <Feature 
            icon="fa-dumbbell" 
            title="Modern Equipment" 
            desc="The latest high-tech machines from hammer strength and life fitness to push your limits safely."
            color="bg-elite-blue"
          />
          <Feature 
            icon="fa-heart-pulse" 
            title="Expert Coaching" 
            desc="Our trainers are world-class athletes and certified specialists focused on your specific journey."
            color="bg-elite-pink"
          />
          <Feature 
            icon="fa-clock" 
            title="24/7 Access" 
            desc="Work out whenever inspiration strikes. Our facilities are open round-the-clock for all pro members."
            color="bg-elite-neon"
          />
        </div>
      </div>
    </section>
  );
};

export default About;
