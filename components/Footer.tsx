
import React from 'react';

interface FooterProps {
  onAdminClick: () => void;
}

const Footer: React.FC<FooterProps> = ({ onAdminClick }) => {
  return (
    <footer className="bg-dark-bg pt-32 pb-16 border-t border-white/5">
      <div className="container mx-auto px-6">
        <div className="grid md:grid-cols-4 gap-20 mb-20">
          <div className="space-y-8">
            <div className="text-3xl font-black"><span className="text-elite-neon">ELITE</span>FIT</div>
            <p className="text-slate-500 font-medium leading-relaxed">
              Transforming lives through fitness, technology, and community. Join the revolution today.
            </p>
          </div>

          <div className="space-y-8">
            <h4 className="text-xl font-black">Quick Links</h4>
            <ul className="space-y-4 text-slate-500 font-bold">
              <li><a href="#home" className="hover:text-white transition-colors">Home</a></li>
              <li><a href="#about" className="hover:text-white transition-colors">About</a></li>
              <li><a href="#services" className="hover:text-white transition-colors">Services</a></li>
              <li><a href="#pricing" className="hover:text-white transition-colors">Pricing</a></li>
            </ul>
          </div>

          <div className="space-y-8">
            <h4 className="text-xl font-black">Connect</h4>
            <div className="flex gap-4">
               {['facebook', 'twitter', 'instagram', 'youtube'].map(social => (
                 <a key={social} href="#" className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 transition-all border border-white/10">
                    <i className={`fab fa-${social}`}></i>
                 </a>
               ))}
            </div>
            <button 
              onClick={onAdminClick}
              className="text-[10px] font-black text-slate-700 hover:text-elite-neon tracking-widest uppercase transition-colors"
            >
              System Authentication Required
            </button>
          </div>

          <div className="space-y-8">
            <h4 className="text-xl font-black">Newsletter</h4>
            <div className="relative">
               <input 
                type="email" placeholder="Your email"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-6 py-4 outline-none focus:border-elite-neon"
               />
               <button className="absolute right-4 top-1/2 -translate-y-1/2 text-elite-neon">
                  <i className="fas fa-paper-plane"></i>
               </button>
            </div>
          </div>
        </div>

        <div className="pt-16 border-t border-white/5 text-center text-slate-700 font-black text-[10px] uppercase tracking-[0.3em]">
           © 2024 EliteFit Gym. All rights reserved. Powered by React & Gemini.
        </div>
      </div>
    </footer>
  );
};

export default Footer;
