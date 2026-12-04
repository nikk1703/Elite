
import React from 'react';

interface FeatureGuardProps {
  user: { name: string; isAdmin: boolean } | null;
  onLoginClick: () => void;
  children: React.ReactNode;
  featureName: string;
}

const FeatureGuard: React.FC<FeatureGuardProps> = ({ user, onLoginClick, children, featureName }) => {
  if (user) return <>{children}</>;

  return (
    <div className="relative group overflow-hidden rounded-[3rem]">
      {/* Blurred overlay for locked content */}
      <div className="absolute inset-0 bg-[#020617]/80 backdrop-blur-xl z-20 flex flex-col items-center justify-center p-12 text-center transition-all duration-500 group-hover:bg-[#020617]/70">
        <div className="relative mb-8">
          <div className="absolute inset-0 bg-elite-pink/20 blur-2xl rounded-full"></div>
          <div className="relative w-20 h-20 bg-slate-900 border border-white/10 rounded-3xl flex items-center justify-center shadow-2xl">
            <i className="fas fa-fingerprint text-elite-pink text-3xl animate-pulse"></i>
          </div>
        </div>
        
        <h3 className="text-2xl font-black uppercase tracking-tighter mb-4">
          <span className="text-white">ACCESS</span> <span className="text-elite-pink">RESTRICTED</span>
        </h3>
        
        <p className="text-slate-400 text-sm mb-10 max-w-xs font-medium leading-relaxed">
          The <span className="text-white font-bold">{featureName}</span> module requires an active EliteFit digital membership.
        </p>
        
        <button 
          onClick={(e) => {
            e.preventDefault();
            onLoginClick();
          }}
          className="group/btn relative px-10 py-4 overflow-hidden rounded-2xl bg-white transition-all hover:scale-105 active:scale-95 shadow-[0_0_40px_rgba(255,255,255,0.1)]"
        >
          <div className="relative z-10 flex items-center gap-3">
             <span className="text-dark-bg font-black text-[10px] uppercase tracking-[0.2em]">Initialize Authentication</span>
             <i className="fas fa-arrow-right text-dark-bg text-[10px] group-hover/btn:translate-x-1 transition-transform"></i>
          </div>
        </button>
        
        <div className="mt-8 flex gap-4 opacity-30">
           <i className="fas fa-shield-halved text-xs"></i>
           <i className="fas fa-microchip text-xs"></i>
           <i className="fas fa-dna text-xs"></i>
        </div>
      </div>

      {/* Background content (blurred and non-interactive) */}
      <div className="opacity-10 pointer-events-none filter grayscale saturate-0 scale-[0.98]">
        {children}
      </div>
    </div>
  );
};

export default FeatureGuard;
