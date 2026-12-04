
import React, { useState, useEffect } from 'react';
import { generateWorkoutPlan } from '../services/geminiService';
import { WorkoutSuggestion } from '../types';
import { DB } from '../services/storageService';

const FitnessAssistant: React.FC = () => {
  const [goal, setGoal] = useState('');
  const [splitType, setSplitType] = useState('Full Body');
  const [intensity, setIntensity] = useState('Intermediate');
  const [duration, setDuration] = useState('45');
  const [loading, setLoading] = useState(false);
  const [plan, setPlan] = useState<WorkoutSuggestion | null>(null);
  
  const [user] = useState(() => JSON.parse(localStorage.getItem('elitefit_auth') || 'null'));
  // Initialize history as an empty array and load it via useEffect to avoid using async in state initializer
  const [history, setHistory] = useState<WorkoutSuggestion[]>([]);
  const [viewingHistory, setViewingHistory] = useState(false);

  // Load history asynchronously after component mount
  useEffect(() => {
    if (user) {
      DB.workouts.getByUser(user.id).then(setHistory);
    }
  }, [user]);

  const workoutSplits = [
    'Full Body', 'Upper Body', 'Lower Body', 'Push (Chest/Shoulders/Tri)', 
    'Pull (Back/Bi)', 'Legs', 'Bro Split (Single Muscle)', '4-Day Upper/Lower Split',
    'Push/Pull/Legs (PPL)', 'Athlete Performance', 'Home Workout (No Equipment)'
  ];

  const intensities = ['Beginner', 'Intermediate', 'Advanced', 'Elite'];
  const durations = ['30', '45', '60', '90'];

  const handleGenerate = async () => {
    if (!goal || !user) return;
    setLoading(true);
    try {
      const data = await generateWorkoutPlan(goal, intensity, splitType, duration, intensity);
      const planWithMeta: WorkoutSuggestion = {
        ...data,
        id: Date.now().toString(),
        userId: user.id,
        timestamp: Date.now(),
        meta: { goal, split: splitType, intensity, duration }
      };
      setPlan(planWithMeta);
      DB.workouts.add(planWithMeta);
      setHistory(prev => [planWithMeta, ...prev]);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const openFromHistory = (hPlan: WorkoutSuggestion) => {
    setPlan(hPlan);
    setViewingHistory(false);
  };

  return (
    <section id="ai-planner" className="py-24 bg-[#0b1121]">
      <div className="container mx-auto px-6 text-center">
        <h2 className="text-6xl font-black mb-12 uppercase tracking-tighter">AI WORKOUT <span className="text-elite-neon">PLANNER</span></h2>
        
        <div className="flex justify-center gap-2 mb-16">
          <button 
            onClick={() => setViewingHistory(false)}
            className={`px-8 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${!viewingHistory ? 'bg-elite-neon text-dark-bg shadow-lg shadow-elite-neon/20' : 'bg-white/5 text-slate-500 hover:text-white'}`}
          >
            {plan ? 'Current Plan' : 'Generate Plan'}
          </button>
          <button 
            onClick={() => setViewingHistory(true)}
            className={`px-8 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${viewingHistory ? 'bg-elite-neon text-dark-bg' : 'bg-white/5 text-slate-500 hover:text-white'}`}
          >
            History ({history.length})
          </button>
        </div>

        <div className="max-w-4xl mx-auto bg-slate-900/50 border border-white/5 rounded-[3rem] p-12 min-h-[400px] flex flex-col items-center justify-center relative overflow-hidden">
           {viewingHistory ? (
             <div className="w-full text-left space-y-6">
                <h3 className="text-xl font-black mb-6 uppercase">Workout Archives</h3>
                {history.length === 0 ? (
                  <p className="text-slate-500 italic text-center py-10">No previous plans found.</p>
                ) : (
                  <div className="grid gap-4 max-h-[600px] overflow-y-auto pr-2 no-scrollbar">
                    {history.map(h => (
                      <div 
                        key={h.id} 
                        onClick={() => openFromHistory(h)}
                        className="p-6 bg-white/5 border border-white/5 rounded-2xl hover:border-elite-neon/40 transition-all cursor-pointer group"
                      >
                        <div className="flex justify-between items-center">
                          <div>
                            <h4 className="font-bold text-white group-hover:text-elite-neon">{h.title}</h4>
                            <p className="text-[10px] text-slate-500 uppercase font-black mt-1">
                              {h.meta?.split} • {h.meta?.intensity} • {new Date(h.timestamp || 0).toLocaleDateString()}
                            </p>
                          </div>
                          <i className="fas fa-chevron-right text-slate-700 group-hover:text-elite-neon transition-colors"></i>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
             </div>
           ) : !plan ? (
             <div className="w-full space-y-8">
                <div className="space-y-4">
                  <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest block text-left ml-2">Primary Objective</label>
                  <input 
                    type="text" value={goal} onChange={e => setGoal(e.target.value)}
                    placeholder="E.g. Build Strength, Fat Loss, Endurance"
                    className="w-full bg-[#0b1121] border border-white/10 rounded-3xl px-10 py-6 text-xl font-bold outline-none focus:border-elite-neon text-center transition-all"
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest block text-left ml-2">Training Split</label>
                    <select 
                      value={splitType} 
                      onChange={e => setSplitType(e.target.value)}
                      className="w-full bg-[#0b1121] border border-white/10 rounded-2xl px-6 py-4 text-sm font-bold outline-none focus:border-elite-neon appearance-none cursor-pointer"
                    >
                      {workoutSplits.map(split => (
                        <option key={split} value={split}>{split}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-4">
                    <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest block text-left ml-2">Duration (Mins)</label>
                    <div className="flex bg-[#0b1121] border border-white/10 rounded-2xl p-1 overflow-hidden">
                      {durations.map(d => (
                        <button 
                          key={d}
                          onClick={() => setDuration(d)}
                          className={`flex-1 py-3 text-xs font-black transition-all ${duration === d ? 'bg-elite-neon text-dark-bg rounded-xl' : 'text-slate-500 hover:text-white'}`}
                        >
                          {d}m
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest block text-left ml-2">Intensity Level</label>
                  <div className="flex bg-[#0b1121] border border-white/10 rounded-2xl p-1 overflow-hidden">
                    {intensities.map(i => (
                      <button 
                        key={i}
                        onClick={() => setIntensity(i)}
                        className={`flex-1 py-3 text-[10px] font-black uppercase tracking-widest transition-all ${intensity === i ? 'bg-elite-pink text-white rounded-xl' : 'text-slate-500 hover:text-white'}`}
                      >
                        {i}
                      </button>
                    ))}
                  </div>
                </div>

                <button 
                  onClick={handleGenerate}
                  disabled={loading || !goal}
                  className="px-16 py-6 bg-elite-neon text-dark-bg rounded-2xl font-black text-lg shadow-xl hover:scale-105 active:scale-95 transition-all disabled:opacity-50 mt-6"
                >
                  {loading ? 'CALCULATING PROTOCOL...' : 'GENERATE TRAINING PLAN'}
                </button>
             </div>
           ) : (
             <div className="w-full text-left space-y-10 animate-fade-in">
                <div className="flex justify-between items-center border-b border-white/5 pb-6">
                  <div>
                    <h3 className="text-3xl font-black">{plan.title}</h3>
                    <p className="text-elite-neon text-xs font-bold uppercase tracking-widest mt-1">
                      {plan.meta?.split || splitType} • {plan.meta?.intensity || intensity} • {plan.meta?.duration || duration}m
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => setPlan(null)} className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center text-slate-500 hover:text-white" title="New Plan"><i className="fas fa-plus"></i></button>
                    <button onClick={() => setViewingHistory(true)} className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center text-slate-500 hover:text-white" title="Back to History"><i className="fas fa-list"></i></button>
                  </div>
                </div>
                <div className="grid gap-4">
                  {plan.exercises.map((ex, idx) => (
                    <div key={idx} className="p-6 bg-white/5 rounded-2xl border border-white/5 flex justify-between items-center group hover:border-elite-neon/30 transition-all">
                       <div className="max-w-[70%]">
                          <h4 className="text-lg font-bold">{ex.name}</h4>
                          <p className="text-xs text-slate-500 mt-1">{ex.notes}</p>
                       </div>
                       <div className="text-right">
                          <div className="text-lg font-black text-elite-neon">{ex.sets}x{ex.reps}</div>
                          <div className="text-[9px] font-bold text-slate-600 uppercase tracking-tighter">Volume Target</div>
                       </div>
                    </div>
                  ))}
                </div>
                <div className="p-6 bg-slate-900 rounded-2xl border border-white/5">
                   <h5 className="text-[10px] font-black uppercase tracking-widest text-elite-neon mb-4">Coach Notes</h5>
                   <ul className="space-y-2">
                      {plan.tips.map((tip, i) => (
                        <li key={i} className="text-xs text-slate-400 flex items-start gap-3">
                           <i className="fas fa-bolt text-elite-neon mt-0.5"></i>
                           {tip}
                        </li>
                      ))}
                   </ul>
                </div>
             </div>
           )}
        </div>
      </div>
    </section>
  );
};

export default FitnessAssistant;
