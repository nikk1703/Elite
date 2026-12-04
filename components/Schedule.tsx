
import React, { useState } from 'react';
import { ScheduleItem } from '../types';

interface ScheduleProps {
  schedule: ScheduleItem[];
}

const Schedule: React.FC<ScheduleProps> = ({ schedule }) => {
  const [activeDay, setActiveDay] = useState('All');
  const [activeCat, setActiveCat] = useState('All');

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const categories = ['Strength', 'Cardio', 'Yoga', 'HIIT'];

  return (
    <section id="schedule" className="py-32 bg-[#0b1121]">
      <div className="container mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-6xl font-black mb-6">CLASS <span className="gradient-text">SCHEDULE</span></h2>
          <p className="text-slate-500 font-medium">Find your rhythm. Book your spot in our premium group sessions.</p>
        </div>

        <div className="flex flex-col md:flex-row items-center justify-center gap-4 mb-16">
          <div className="flex bg-slate-900/50 p-1.5 rounded-full border border-white/5 overflow-x-auto no-scrollbar">
            <button 
              onClick={() => setActiveDay('All')}
              className={`px-6 py-2.5 rounded-full text-xs font-black uppercase tracking-widest transition-all ${activeDay === 'All' ? 'bg-elite-neon text-dark-bg' : 'text-slate-500'}`}
            >
              All
            </button>
            {days.map(d => (
              <button 
                key={d}
                onClick={() => setActiveDay(d)}
                className={`px-6 py-2.5 rounded-full text-xs font-black uppercase tracking-widest transition-all ${activeDay === d ? 'bg-elite-neon text-dark-bg' : 'text-slate-500'}`}
              >
                {d}
              </button>
            ))}
          </div>

          <div className="flex bg-slate-900/50 p-1.5 rounded-full border border-white/5">
            <button 
              onClick={() => setActiveCat('All')}
              className={`px-6 py-2.5 rounded-full text-xs font-black uppercase tracking-widest transition-all ${activeCat === 'All' ? 'bg-elite-pink text-white' : 'text-slate-500'}`}
            >
              All
            </button>
            {categories.map(c => (
              <button 
                key={c}
                onClick={() => setActiveCat(c)}
                className={`px-6 py-2.5 rounded-full text-xs font-black uppercase tracking-widest transition-all ${activeCat === c ? 'bg-elite-pink text-white' : 'text-slate-500'}`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {schedule.filter(s => activeDay === 'All' || s.day === activeDay).map((item, idx) => (
            <div key={item.id} className="bg-slate-900/50 rounded-[2.5rem] border border-white/5 overflow-hidden group hover:border-elite-neon/50 transition-all duration-500">
              <div className="h-56 relative overflow-hidden">
                <img 
                  src={`https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&q=60&w=800&gym=${idx}`} 
                  alt={item.className}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                />
                <div className="absolute top-4 right-4 bg-dark-bg/80 backdrop-blur-md px-4 py-1.5 rounded-full">
                  <span className="text-[10px] font-black uppercase tracking-widest text-white">{item.intensity}</span>
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-dark-bg to-transparent opacity-80" />
                <div className="absolute bottom-6 left-6">
                   <h3 className="text-2xl font-black mb-1">{item.className}</h3>
                   <p className="text-elite-neon text-sm font-bold">{item.trainer}</p>
                </div>
              </div>
              <div className="p-8 space-y-6">
                <div className="flex items-center justify-between text-slate-400">
                   <div className="flex items-center gap-3">
                     <i className="fas fa-calendar text-elite-pink"></i>
                     <span className="text-xs font-bold uppercase tracking-widest">{item.day}</span>
                   </div>
                   <div className="flex items-center gap-3">
                     <i className="fas fa-clock text-elite-pink"></i>
                     <span className="text-xs font-bold uppercase tracking-widest">{item.time}</span>
                   </div>
                </div>
                <div className="pt-6 border-t border-white/5">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-[10px] font-black text-slate-500 uppercase">5 spots left</span>
                    <span className="text-[10px] font-black text-slate-500 uppercase">15/20</span>
                  </div>
                  <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full bg-elite-neon" style={{width: '75%'}}></div>
                  </div>
                </div>
                <button className="w-full py-4 bg-white/5 border border-white/10 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-elite-neon hover:text-dark-bg transition-all">
                  Book Slot
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Schedule;
