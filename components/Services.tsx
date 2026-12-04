
import React from 'react';

const Services: React.FC = () => {
  const services = [
    {
      title: 'Personal Training',
      desc: 'One-on-one sessions with expert trainers for personalized attention and faster results.',
      img: 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?auto=format&fit=crop&q=80&w=800'
    },
    {
      title: 'Group Classes',
      desc: 'Dynamic group workouts including yoga, spin, HIIT, and more in our premium studios.',
      img: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&q=80&w=800'
    },
    {
      title: 'Nutrition Planning',
      desc: 'Customized meal plans and nutritional guidance to complement your fitness routine.',
      img: 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&q=80&w=800'
    }
  ];

  return (
    <section id="services" className="py-32 bg-[#0b1121]">
      <div className="container mx-auto px-6">
        <div className="text-center mb-20">
           <h2 className="text-7xl font-black mb-6 uppercase tracking-tighter">OUR <span className="gradient-text">SERVICES</span></h2>
           <p className="text-slate-500 font-medium text-lg">Comprehensive fitness programs tailored to your specific needs.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
           {services.map((s, i) => (
             <div key={i} className="bg-slate-900/50 rounded-[2.5rem] border border-white/5 overflow-hidden group">
                <div className="h-72 overflow-hidden relative">
                   <img src={s.img} alt={s.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                   <div className="absolute inset-0 bg-gradient-to-t from-dark-bg to-transparent opacity-60" />
                </div>
                <div className="p-10 space-y-6">
                   <h3 className="text-3xl font-black tracking-tight">{s.title}</h3>
                   <p className="text-slate-500 font-medium leading-relaxed">{s.desc}</p>
                </div>
             </div>
           ))}
        </div>
      </div>
    </section>
  );
};

export default Services;
