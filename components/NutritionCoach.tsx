
import React, { useState, useEffect } from 'react';
import { generateNutritionPlan } from '../services/geminiService';
import { NutritionPlan, NutritionGoals, MealLogEntry, UserAccount } from '../types';
import { DB } from '../services/storageService';

interface Totals {
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  fiber: number;
}

const NutritionCoach: React.FC = () => {
  const [goal, setGoal] = useState('Build Muscle');
  const [calories, setCalories] = useState('2500');
  const [diet, setDiet] = useState('Standard Balanced');
  const [restrictions, setRestrictions] = useState('');
  const [budgetType, setBudgetType] = useState('Mid-Level (Standard)');
  const [customBudget, setCustomBudget] = useState('');
  const [loading, setLoading] = useState(false);
  const [plan, setPlan] = useState<NutritionPlan | null>(null);
  
  const [user] = useState<UserAccount | null>(() => JSON.parse(localStorage.getItem('elitefit_auth') || 'null'));
  const [history, setHistory] = useState<NutritionPlan[]>([]);
  const [viewingHistory, setViewingHistory] = useState(false);
  
  const [goals] = useState<NutritionGoals>(() => {
    const saved = localStorage.getItem('elitefit_nutrition_goals');
    return saved ? JSON.parse(saved) : { calories: 2500, protein: 180, carbs: 250, fats: 70, fiber: 30 };
  });

  const [dailyTotals, setDailyTotals] = useState<Totals>({ calories: 0, protein: 0, carbs: 0, fats: 0, fiber: 0 });

  useEffect(() => {
    if (!user) return;
    
    DB.nutrition.getByUser(user.id).then(setHistory);

    const loadDailyMeals = async () => {
      try {
        const userMeals = await DB.meals.getByUser(user.id);
        const today = new Date().setHours(0, 0, 0, 0);
        const todayMeals = userMeals.filter((m: MealLogEntry) => m.timestamp >= today);
        const totals = todayMeals.reduce((acc: Totals, m: MealLogEntry) => ({
          calories: acc.calories + m.calories,
          protein: acc.protein + m.macros.protein,
          carbs: acc.carbs + m.macros.carbs,
          fats: acc.fats + m.macros.fats,
          fiber: acc.fiber + (m.macros.fiber || 0),
        }), { calories: 0, protein: 0, carbs: 0, fats: 0, fiber: 0 });
        setDailyTotals(totals);
      } catch (err) {
        console.error("Failed to load daily meals in NutritionCoach", err);
      }
    };
    loadDailyMeals();
    window.addEventListener('storage', loadDailyMeals);
    return () => window.removeEventListener('storage', loadDailyMeals);
  }, [user]);

  const handleGenerate = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const budgetValue = budgetType === 'Enter Custom' ? `${customBudget} per day` : budgetType;
      const data = await generateNutritionPlan(goal, diet, calories, restrictions, budgetValue);
      const planWithMeta: NutritionPlan = {
        ...data,
        id: Date.now().toString(),
        userId: user.id,
        timestamp: Date.now(),
        meta: { goal, diet, calories, mealStyle: budgetValue }
      };
      setPlan(planWithMeta);
      await DB.nutrition.add(planWithMeta);
      setHistory((prev: NutritionPlan[]) => [planWithMeta, ...prev]);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const dietProtocols = [
    'Standard Balanced', 
    'Keto Diet (Ultra Low Carb)', 
    'Low Carb High Protein Diet', 
    'High Protein Diet', 
    'Fat Loss Diet', 
    'Maintenance Diet',
    'Vegan Performance',
    'Paleo Protocol'
  ];

  const budgetTiers = [
    'Budget Friendly (Economical)', 
    'Mid-Level (Standard)', 
    'High-End (Premium)', 
    'Luxury (Gourmet)', 
    'Enter Custom'
  ];

  const ProgressBar = ({ label, current, target, color }: { label: string, current: number, target: number, color: string }) => {
    const percent = Math.min((current / target) * 100, 100);
    return (
      <div className="space-y-2">
        <div className="flex justify-between items-end px-1">
          <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">{label}</span>
          <span className="text-xs font-black text-white">{Math.round(current)}<span className="text-slate-600"> / {target}g</span></span>
        </div>
        <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
          <div className={`h-full ${color} transition-all duration-1000`} style={{ width: `${percent}%` }}></div>
        </div>
      </div>
    );
  };

  return (
    <section id="nutrition-coach" className="py-32 bg-[#0b1121]">
      <div className="container mx-auto px-6">
        <div className="text-center mb-16">
           <h2 className="text-6xl font-black mb-6 uppercase tracking-tighter">AI NUTRITION <span className="text-elite-pink">COACH</span></h2>
           <p className="text-slate-500 max-w-2xl mx-auto">Generate precision meal strategies based on your biological needs and financial constraints.</p>
        </div>

        <div className="grid lg:grid-cols-12 gap-10 max-w-7xl mx-auto">
          <div className="lg:col-span-5 space-y-8">
            <div className="bg-slate-900/50 border border-white/5 rounded-[3rem] p-10 shadow-2xl relative overflow-hidden">
              <h3 className="text-2xl font-black mb-10 uppercase tracking-tighter">DAILY <span className="text-elite-pink">PROGRESS</span></h3>
              <div className="space-y-6">
                <div className="mb-10 text-center">
                  <div className="text-6xl font-black text-white">{Math.round(dailyTotals.calories)}</div>
                  <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">Calories Logged / {goals.calories} Target</div>
                </div>
                <div className="grid gap-6">
                  <ProgressBar label="Protein" current={dailyTotals.protein} target={goals.protein} color="bg-blue-500" />
                  <ProgressBar label="Carbs" current={dailyTotals.carbs} target={goals.carbs} color="bg-green-500" />
                  <ProgressBar label="Fats" current={dailyTotals.fats} target={goals.fats} color="bg-yellow-500" />
                </div>
              </div>
            </div>

            <div className="bg-slate-900/30 border border-white/5 rounded-[3rem] p-10">
              <h3 className="text-xl font-black mb-8 uppercase tracking-tighter">AI STRATEGY GENERATOR</h3>
              <div className="space-y-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest ml-1">Diet Protocol</label>
                    <select value={diet} onChange={e => setDiet(e.target.value)} className="w-full bg-[#0b1121] border border-white/5 rounded-xl px-4 py-4 text-xs font-bold outline-none text-white focus:border-elite-pink">
                      {dietProtocols.map((proto: string) => <option key={proto} value={proto}>{proto}</option>)}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest ml-1">Budget Configuration</label>
                    <select value={budgetType} onChange={e => setBudgetType(e.target.value)} className="w-full bg-[#0b1121] border border-white/5 rounded-xl px-4 py-4 text-xs font-bold outline-none text-white focus:border-elite-pink">
                      {budgetTiers.map((tier: string) => <option key={tier} value={tier}>{tier}</option>)}
                    </select>
                  </div>
                  {budgetType === 'Enter Custom' && (
                    <div className="space-y-2 animate-fade-in">
                      <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest ml-1">Specific Budget Amount (e.g. $15)</label>
                      <input 
                        type="text"
                        value={customBudget}
                        onChange={e => setCustomBudget(e.target.value)}
                        placeholder="E.g. $20 / 1500 INR"
                        className="w-full bg-[#0b1121] border border-white/10 rounded-xl px-4 py-4 text-xs font-bold outline-none text-white focus:border-elite-pink"
                      />
                    </div>
                  )}
                </div>

                <button disabled={loading} onClick={handleGenerate} className="w-full py-5 bg-gradient-to-r from-elite-pink to-pink-900 text-white font-black rounded-2xl shadow-xl hover:scale-[1.02] active:scale-95 transition-all text-[11px] uppercase tracking-[0.2em]">
                  {loading ? 'SYNTHESIZING PROTOCOL...' : 'GENERATE PERFORMANCE PLAN'}
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 bg-slate-900/30 border border-white/5 rounded-[3rem] p-10 min-h-[600px] flex flex-col">
            <div className="flex justify-end gap-2 mb-10">
               <button onClick={() => setViewingHistory(false)} className={`px-6 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${!viewingHistory ? 'bg-elite-pink text-white' : 'bg-white/5 text-slate-500'}`}>Current Plan</button>
               <button onClick={() => setViewingHistory(true)} className={`px-6 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${viewingHistory ? 'bg-elite-pink text-white' : 'bg-white/5 text-slate-500'}`}>History ({history.length})</button>
            </div>

            <div className="flex-1 flex flex-col">
              {viewingHistory ? (
                <div className="space-y-4 max-h-[700px] overflow-y-auto pr-2 no-scrollbar">
                  {history.map((h: NutritionPlan) => (
                    <div key={h.id} onClick={() => { setPlan(h); setViewingHistory(false); }} className="p-6 bg-white/5 border border-white/5 rounded-2xl hover:border-elite-pink/40 transition-all cursor-pointer group flex justify-between items-center">
                      <div>
                        <h4 className="font-bold text-white group-hover:text-elite-pink">{h.title}</h4>
                        <p className="text-[10px] text-slate-500 uppercase font-black">{h.meta?.diet} • {h.meta?.calories} kcal</p>
                      </div>
                      <i className="fas fa-chevron-right text-slate-700"></i>
                    </div>
                  ))}
                </div>
              ) : !plan ? (
                <div className="flex-1 flex flex-col items-center justify-center opacity-20"><i className="fas fa-utensils text-7xl mb-6"></i><p>Define protocols to begin.</p></div>
              ) : (
                <div className="animate-fade-in space-y-8">
                  <div className="border-b border-white/5 pb-4">
                    <h4 className="text-2xl font-black">{plan.title}</h4>
                    <p className="text-xs text-elite-pink font-bold uppercase tracking-widest">{plan.meta?.diet} • {plan.meta?.mealStyle}</p>
                  </div>
                  <div className="grid gap-4">
                     {plan.meals.map((meal, idx) => (
                       <div key={idx} className="bg-white/5 p-6 rounded-2xl border border-white/5">
                          <div className="flex justify-between items-start mb-2"><span className="text-[10px] font-black uppercase text-elite-pink">{meal.time}</span><span className="text-[10px] font-black text-slate-500 uppercase">{meal.macros.calories} KCAL</span></div>
                          <h5 className="text-lg font-bold">{meal.name}</h5>
                          <p className="text-xs text-slate-400 italic mt-1">{meal.ingredients.join(', ')}</p>
                       </div>
                     ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default NutritionCoach;
