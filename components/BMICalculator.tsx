
import React, { useState, useMemo } from 'react';

const BMICalculator: React.FC = () => {
  const [height, setHeight] = useState(170);
  const [weight, setWeight] = useState(70);

  const bmi = useMemo(() => {
    const h = height / 100;
    return Math.round((weight / (h * h)) * 10) / 10;
  }, [height, weight]);

  const getStatus = (val: number) => {
    if (val < 18.5) return { label: 'Underweight', color: '#60a5fa', pos: '0%' };
    if (val < 25) return { label: 'Normal', color: '#4ade80', pos: '33%' };
    if (val < 30) return { label: 'Overweight', color: '#facc15', pos: '66%' };
    return { label: 'Obese', color: '#f87171', pos: '100%' };
  };

  const status = getStatus(bmi);

  return (
    <section id="bmi-calculator" className="py-32 bg-[#0b1121]">
      <div className="container mx-auto px-6">
        <div className="max-w-6xl mx-auto bg-slate-900/50 border border-white/5 rounded-[3rem] p-12 md:p-16 flex flex-col md:flex-row gap-16 items-center">
          <div className="flex-1 space-y-10">
            <div>
              <h2 className="text-5xl font-black mb-6">Calculate Your <span className="text-elite-pink">BMI</span></h2>
              <p className="text-slate-500 font-medium">Knowing your Body Mass Index (BMI) is a great starting point for your fitness journey. Use our interactive tool to see where you stand.</p>
            </div>

            <div className="space-y-12">
              <div className="space-y-4">
                 <div className="flex justify-between items-center px-1">
                   <label className="text-sm font-black uppercase tracking-widest text-white">Height</label>
                   <span className="text-lg font-black text-elite-neon">{height} <span className="text-xs text-slate-500">cm</span></span>
                 </div>
                 <input 
                  type="range" min="100" max="250" value={height} onChange={e => setHeight(parseInt(e.target.value))}
                  className="w-full h-1 bg-white/5 rounded-full appearance-none cursor-pointer accent-elite-neon"
                 />
              </div>

              <div className="space-y-4">
                 <div className="flex justify-between items-center px-1">
                   <label className="text-sm font-black uppercase tracking-widest text-white">Weight</label>
                   <span className="text-lg font-black text-elite-pink">{weight} <span className="text-xs text-slate-500">kg</span></span>
                 </div>
                 <input 
                  type="range" min="30" max="200" value={weight} onChange={e => setWeight(parseInt(e.target.value))}
                  className="w-full h-1 bg-white/5 rounded-full appearance-none cursor-pointer accent-elite-pink"
                 />
              </div>
            </div>
          </div>

          <div className="flex-1 w-full max-w-md aspect-square bg-[#0b1121] rounded-[3rem] border border-white/5 p-12 flex flex-col items-center justify-center relative overflow-hidden group">
             {/* Gauge Simulation */}
             <div className="w-full aspect-[2/1] relative overflow-hidden flex items-end justify-center">
                <div className="absolute top-0 w-full h-[200%] border-[24px] border-white/5 rounded-full"></div>
                <div 
                  className="absolute top-0 w-full h-[200%] border-[24px] rounded-full transition-all duration-700"
                  style={{ 
                    borderColor: 'transparent', 
                    borderTopColor: status.color,
                    transform: `rotate(${(bmi / 40) * 180 - 135}deg)`
                  }}
                />
                
                <div className="flex flex-col items-center z-10 mb-[-10px]">
                   <div className="text-[7rem] font-black leading-none tracking-tighter">{bmi}</div>
                   <div className="text-xl font-black uppercase tracking-[0.2em]" style={{ color: status.color }}>{status.label}</div>
                </div>
             </div>

             <div className="w-full grid grid-cols-4 gap-2 mt-16 pt-10 border-t border-white/5">
                {[
                  { l: 'Under 18.5', c: 'text-blue-400' },
                  { l: '18.5 - 24.9', c: 'text-green-400' },
                  { l: '25 - 29.9', c: 'text-yellow-400' },
                  { l: '30+', c: 'text-red-400' }
                ].map((item, i) => (
                  <div key={i} className="text-center">
                    <span className={`text-[8px] font-black uppercase tracking-tighter block whitespace-nowrap ${item.c}`}>{item.l}</span>
                  </div>
                ))}
             </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default BMICalculator;
