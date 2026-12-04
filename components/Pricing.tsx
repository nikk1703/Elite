
import React from 'react';

interface PricingProps {
  onJoinClick: () => void;
}

const Pricing: React.FC<PricingProps> = ({ onJoinClick }) => {
  const plans = [
    { name: 'BASIC', price: '1500', btn: 'Join Facility' },
    { name: 'PRO', price: '2899', btn: 'Join Club', popular: true },
    { name: 'ELITE', price: '4999', btn: 'Join Club' },
  ];

  return (
    <section id="pricing" className="py-32 bg-[#0b1121]">
      <div className="container mx-auto px-6">
        <div className="text-center mb-20">
           <h2 className="text-6xl font-black mb-6 uppercase tracking-tighter">MEMBERSHIP <span className="text-elite-neon">PLANS</span></h2>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-7xl mx-auto items-center">
           {plans.map((p, i) => (
             <div 
               key={i} 
               className={`p-16 rounded-[3rem] border flex flex-col items-center justify-center transition-all duration-500 hover:-translate-y-4 ${p.popular ? 'bg-slate-900/80 border-elite-neon shadow-[0_0_60px_rgba(0,180,216,0.1)] scale-110 z-10' : 'bg-slate-900/30 border-white/5'}`}
             >
                {p.popular && (
                  <div className="mb-10 px-6 py-2 bg-elite-neon rounded-full">
                     <span className="text-[10px] font-black uppercase tracking-widest text-dark-bg">Most Popular</span>
                  </div>
                )}
                
                <h3 className="text-2xl font-black mb-8">{p.name}</h3>
                <div className="text-6xl font-black mb-12 tracking-tighter flex items-end">
                  {p.price}<span className="text-lg font-bold text-slate-500 ml-2">/mo</span>
                </div>

                <button 
                  onClick={onJoinClick}
                  className={`w-full py-5 rounded-2xl font-black text-sm uppercase tracking-[0.2em] transition-all ${p.popular ? 'bg-elite-neon text-dark-bg' : 'bg-white/5 border border-white/10 text-white'}`}
                >
                  {p.btn}
                </button>
             </div>
           ))}
        </div>
      </div>
    </section>
  );
};

export default Pricing;
