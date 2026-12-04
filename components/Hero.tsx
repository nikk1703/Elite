
import React from 'react';

interface HeroProps {
  onJoinClick: () => void;
}

const Hero: React.FC<HeroProps> = ({ onJoinClick }) => {
  return (
    <section id="home" className="relative min-h-screen flex items-center justify-center overflow-hidden">
      <div className="absolute inset-0 z-0">
        <img 
          src="https://images.unsplash.com/photo-1540497077202-7c8a3999166f?auto=format&fit=crop&q=80&w=1920" 
          alt="Gym background" 
          className="w-full h-full object-cover brightness-[0.25]"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-dark-bg/20 via-transparent to-dark-bg" />
      </div>

      <div className="container mx-auto px-6 relative z-10 text-center">
        <h1 className="text-7xl md:text-[9rem] font-black mb-8 leading-none tracking-tighter flex flex-col items-center">
          <span className="text-white">TRANSFORM</span> 
          <span className="gradient-text animate-glow">YOUR BODY</span>
        </h1>
        
        <p className="text-xl md:text-2xl mb-12 max-w-3xl mx-auto text-slate-300 font-medium tracking-tight">
          Unlock your true potential with elite training, state-of-the-art facilities, and AI-powered guidance.
        </p>

        <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
          <a 
            href="#ai-lab"
            className="group px-10 py-5 bg-elite-blue rounded-full font-black text-lg flex items-center gap-3 shadow-[0_0_40px_rgba(37,99,235,0.3)] hover:scale-105 transition-all"
          >
            <i className="fas fa-robot"></i>
            Try AI Planner
          </a>
          
          <button 
            onClick={onJoinClick}
            className="px-10 py-5 bg-white/5 border border-white/20 backdrop-blur-md rounded-full font-black text-lg hover:bg-white/10 transition-all"
          >
            View Memberships
          </button>
        </div>
      </div>

      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 animate-bounce-slow opacity-40">
        <i className="fas fa-chevron-down text-white text-xl"></i>
      </div>
    </section>
  );
};

export default Hero;
