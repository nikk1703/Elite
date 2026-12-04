
import React, { useState } from 'react';

interface NavbarProps {
  scrolled: boolean;
  onJoinClick: () => void;
  onStatusClick: () => void;
  hasNotifications?: boolean;
  username?: string;
  onLogout?: () => void;
  onLoginClick?: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ scrolled, onJoinClick, onStatusClick, hasNotifications, username, onLogout, onLoginClick }) => {
  const [isOpen, setIsOpen] = useState(false);

  const navLinks = [
    { label: 'Schedule', href: '#schedule' },
    { label: 'Trainers', href: '#trainers' },
    { label: 'Pricing', href: '#pricing' },
    { label: 'Planner', href: '#ai-planner' },
    { label: 'Nutrition', href: '#nutrition-coach' },
    { label: 'Supplements', href: '#supplement-scanner' },
  ];

  return (
    <nav className={`fixed w-full z-50 transition-all duration-500 ${scrolled ? 'bg-dark-bg/95 backdrop-blur-md shadow-2xl border-b border-white/10' : 'bg-transparent'}`}>
      <div className="container mx-auto px-6 py-5">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-12">
            <div className="text-3xl font-black cursor-pointer flex items-center gap-2" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
              <span className="text-elite-neon">ELITE</span><span className="text-white">FIT</span>
            </div>
            
            <div className="hidden lg:flex items-center gap-1">
              <span className="text-[10px] font-black uppercase text-slate-500 tracking-[0.2em] mr-4 border-r border-white/10 pr-4">Gym Floor</span>
              {navLinks.map((item) => (
                <a 
                  key={item.label} 
                  href={item.href} 
                  className="px-4 py-2 text-xs font-bold text-slate-400 hover:text-white transition-all uppercase tracking-widest"
                >
                  {item.label}
                </a>
              ))}
              <span className="text-elite-pink text-[10px] font-black uppercase tracking-widest ml-4 bg-elite-pink/10 px-2 py-0.5 rounded">AI Lab</span>
            </div>
          </div>
          
          <div className="hidden md:flex items-center gap-6">
            <button 
              onClick={() => {
                const dash = document.getElementById('dashboard');
                if (dash) {
                  dash.scrollIntoView({behavior: 'smooth'});
                } else if (onLoginClick) {
                  onLoginClick();
                }
              }}
              className="px-6 py-2.5 bg-slate-800/80 border border-white/10 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-slate-700 transition-all"
            >
              My Dashboard
            </button>
            <div className="h-6 w-px bg-white/10" />
            <div className="flex items-center gap-3">
               {username ? (
                 <>
                   <span className="text-xs font-bold text-slate-500">{username}</span>
                   {onLogout && (
                     <button onClick={onLogout} className="text-slate-500 hover:text-white transition-colors" title="Logout">
                       <i className="fas fa-sign-out-alt"></i>
                     </button>
                   )}
                 </>
               ) : (
                 <button 
                  onClick={onLoginClick}
                  className="text-xs font-black uppercase tracking-widest text-elite-neon hover:text-white transition-all flex items-center gap-2"
                 >
                   <i className="fas fa-user-circle"></i>
                   Login
                 </button>
               )}
            </div>
          </div>

          <div className="md:hidden">
            <button onClick={() => setIsOpen(!isOpen)} className="text-white">
              <i className={`fas ${isOpen ? 'fa-times' : 'fa-bars'} text-xl`}></i>
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        <div className={`md:hidden absolute top-full left-0 w-full bg-dark-bg transition-all duration-300 overflow-hidden ${isOpen ? 'max-h-screen py-8 border-b border-white/10' : 'max-h-0'}`}>
          <div className="flex flex-col items-center gap-6">
            {navLinks.map((item) => (
              <a key={item.label} href={item.href} onClick={() => setIsOpen(false)} className="text-white font-bold uppercase tracking-widest text-sm">
                {item.label}
              </a>
            ))}
            <button onClick={() => setIsOpen(false)} className="bg-elite-neon text-dark-bg px-8 py-3 rounded-full font-black uppercase text-xs">
              My Dashboard
            </button>
            {username ? (
              <button onClick={onLogout} className="text-red-500 font-black uppercase tracking-widest text-xs">Logout</button>
            ) : (
              <button onClick={onLoginClick} className="text-elite-neon font-black uppercase tracking-widest text-xs">Member Login</button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
