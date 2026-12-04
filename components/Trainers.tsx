
import React from 'react';

const Trainers: React.FC = () => {
  const coaches = [
    { name: 'Mike Johnson', role: 'Strength & Conditioning', img: 'https://images.unsplash.com/photo-1567013127542-490d757e51fe?auto=format&fit=crop&q=80&w=400' },
    { name: 'Sarah Wilson', role: 'Yoga & Flexibility', img: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&q=80&w=400' },
    { name: 'Emily Rodriguez', role: 'Nutrition & Wellness', img: 'https://images.unsplash.com/photo-1594381898411-846e7d193883?auto=format&fit=crop&q=80&w=400' },
  ];

  return (
    <section id="trainers" className="py-32 bg-[#0b1121]">
      <div className="container mx-auto px-6">
        <div className="text-center mb-20">
           <h2 className="text-7xl font-black mb-6 uppercase tracking-tighter">ELITE <span className="text-elite-neon">COACHES</span></h2>
           <p className="text-slate-500 font-medium text-lg">Train with the best. Our certified experts are here to guide you every step of the way.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
           {coaches.map((c, i) => (
             <div key={i} className="bg-slate-900/50 rounded-[2.5rem] border border-white/5 overflow-hidden group h-[600px] relative">
                <img src={c.img} alt={c.name} className="w-full h-full object-cover grayscale brightness-75 group-hover:grayscale-0 group-hover:brightness-100 transition-all duration-700" />
                <div className="absolute inset-0 bg-gradient-to-t from-dark-bg via-transparent to-transparent opacity-90" />
                <div className="absolute bottom-10 left-10 space-y-2">
                   <h3 className="text-3xl font-black text-white">{c.name}</h3>
                   <p className="text-xs font-black uppercase tracking-[0.2em] text-elite-neon">{c.role}</p>
                </div>
             </div>
           ))}
        </div>
      </div>
    </section>
  );
};

export default Trainers;
