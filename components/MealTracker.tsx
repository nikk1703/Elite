
import React, { useState, useEffect } from 'react';
import { analyzeMetabolicIntake } from '../services/geminiService';
import { MealLogEntry, UserAccount } from '../types';
import { DB } from '../services/storageService';

interface Totals {
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  fiber: number;
}

const MealTracker: React.FC = () => {
  const [foodName, setFoodName] = useState('');
  const [weight, setWeight] = useState('');
  const [loading, setLoading] = useState(false);
  const [user] = useState<UserAccount | null>(() => JSON.parse(localStorage.getItem('elitefit_auth') || 'null'));
  const [meals, setMeals] = useState<MealLogEntry[]>([]);

  useEffect(() => {
    if (!user) return;
    const loadMeals = async () => {
      try {
        const userMeals = await DB.meals.getByUser(user.id);
        const today = new Date().setHours(0, 0, 0, 0);
        setMeals(userMeals.filter((m: MealLogEntry) => m.timestamp >= today));
      } catch (err) {
        console.error("Failed to load meals in MealTracker", err);
      }
    };
    loadMeals();
    window.addEventListener('storage', loadMeals);
    // Fixed: Updated cleanup function to correctly use 'loadMeals' reference instead of the non-existent 'loadDailyMeals'
    return () => window.removeEventListener('storage', loadMeals);
  }, [user]);

  const handleLogMeal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!foodName || !weight || !user) return;

    setLoading(true);
    try {
      const input = `${weight}g of ${foodName}`;
      const analysis = await analyzeMetabolicIntake(input);
      
      const newEntry: MealLogEntry = {
        ...analysis,
        id: Date.now().toString(),
        userId: user.id,
        timestamp: Date.now(),
        weightGrams: Number(weight)
      };

      await DB.meals.add(newEntry);
      setFoodName('');
      setWeight('');
      // Manually trigger local load if backend is offline and fallback is used
      const userMeals = await DB.meals.getByUser(user.id);
      const today = new Date().setHours(0, 0, 0, 0);
      setMeals(userMeals.filter((m: MealLogEntry) => m.timestamp >= today));
    } catch (err) {
      console.error("Meal logging failed:", err);
    } finally {
      setLoading(false);
    }
  };

  const removeMeal = async (id: string) => {
    await DB.meals.remove(id);
    if (user) {
      const userMeals = await DB.meals.getByUser(user.id);
      const today = new Date().setHours(0, 0, 0, 0);
      setMeals(userMeals.filter((m: MealLogEntry) => m.timestamp >= today));
    }
  };

  const totals = meals.reduce((acc: Totals, m: MealLogEntry) => ({
    calories: acc.calories + m.calories,
    protein: acc.protein + m.macros.protein,
    carbs: acc.carbs + m.macros.carbs,
    fats: acc.fats + m.macros.fats,
    fiber: acc.fiber + (m.macros.fiber || 0),
  }), { calories: 0, protein: 0, carbs: 0, fats: 0, fiber: 0 });

  return (
    <section id="meal-tracker" className="py-24 bg-[#0b1121]">
      <div className="container mx-auto px-6">
        <div className="text-center mb-16">
          <span className="text-elite-pink text-[10px] font-black uppercase tracking-[0.3em] mb-4 block">Precision Tracking</span>
          <h2 className="text-6xl font-black mb-6 uppercase tracking-tighter">DAILY <span className="text-elite-pink">MEAL LOG</span></h2>
          <p className="text-slate-500 max-w-xl mx-auto">Instant AI biometric calculation for your daily nutrition intake.</p>
        </div>

        <div className="grid lg:grid-cols-12 gap-10 max-w-7xl mx-auto">
          <div className="lg:col-span-4 space-y-8">
            <div className="bg-slate-900/50 border border-white/5 rounded-[3rem] p-10 shadow-2xl">
              <h3 className="text-xl font-black mb-8 uppercase tracking-tighter">QUICK LOG</h3>
              <form onSubmit={handleLogMeal} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest ml-1">Food Name</label>
                  <input type="text" required value={foodName} onChange={e => setFoodName(e.target.value)} placeholder="e.g. Rice, Chicken" className="w-full bg-[#0b1121] border border-white/5 rounded-2xl px-6 py-4 outline-none focus:border-elite-pink font-bold text-sm" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest ml-1">Weight (Grams)</label>
                  <input type="number" required value={weight} onChange={e => setWeight(e.target.value)} placeholder="e.g. 200" className="w-full bg-[#0b1121] border border-white/5 rounded-2xl px-6 py-4 outline-none focus:border-elite-pink font-bold text-sm" />
                </div>
                <button disabled={loading} className="w-full py-5 bg-elite-pink text-white font-black rounded-2xl shadow-xl hover:opacity-90 active:scale-95 transition-all text-xs uppercase tracking-[0.2em] flex items-center justify-center gap-3">
                  {loading ? <i className="fas fa-circle-notch animate-spin"></i> : <i className="fas fa-plus"></i>}
                  {loading ? 'Analyzing...' : 'Add to Database'}
                </button>
              </form>
            </div>

            <div className="bg-gradient-to-br from-elite-pink to-pink-900 p-8 rounded-[2.5rem] shadow-2xl relative overflow-hidden group">
              <h3 className="text-xs font-black uppercase tracking-widest text-white/60 mb-6">Aggregate Totals</h3>
              <div className="text-4xl font-black text-white mb-6">{Math.round(totals.calories)} <span className="text-sm font-normal text-white/40">KCAL</span></div>
              <div className="grid grid-cols-2 gap-4">
                 <div className="bg-white/10 p-3 rounded-xl border border-white/5"><div className="text-xs font-black text-white">{Math.round(totals.protein)}g</div><div className="text-[8px] uppercase text-white/40">Protein</div></div>
                 <div className="bg-white/10 p-3 rounded-xl border border-white/5"><div className="text-xs font-black text-white">{Math.round(totals.carbs)}g</div><div className="text-[8px] uppercase text-white/40">Carbs</div></div>
                 <div className="bg-white/10 p-3 rounded-xl border border-white/5"><div className="text-xs font-black text-white">{Math.round(totals.fats)}g</div><div className="text-[8px] uppercase text-white/40">Fats</div></div>
                 <div className="bg-white/10 p-3 rounded-xl border border-white/5"><div className="text-xs font-black text-white">{Math.round(totals.fiber)}g</div><div className="text-[8px] uppercase text-white/40">Fiber</div></div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-8">
            <div className="bg-slate-900/30 border border-white/5 rounded-[3rem] p-10 min-h-[500px] flex flex-col shadow-2xl">
              <div className="flex justify-between items-center mb-10 pb-6 border-b border-white/5">
                <h3 className="text-xl font-black uppercase tracking-tighter">MEAL HISTORY</h3>
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{new Date().toLocaleDateString()} Activity</span>
              </div>

              {meals.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center opacity-20 text-center"><i className="fas fa-clipboard-list text-7xl mb-6"></i><p>Log a meal to initialize DB records.</p></div>
              ) : (
                <div className="space-y-4 animate-fade-in">
                  {meals.map((meal: MealLogEntry) => (
                    <div key={meal.id} className="bg-white/5 border border-white/5 rounded-3xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:border-elite-pink/40 transition-all group">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-1">
                          <h4 className="text-lg font-black text-white">{meal.foodName}</h4>
                          <span className="px-2 py-0.5 bg-elite-pink/10 text-elite-pink text-[9px] font-black rounded uppercase">{meal.weightGrams}g</span>
                        </div>
                        <div className="flex flex-wrap gap-4 text-[10px] font-black text-slate-500 uppercase tracking-widest mt-2">
                          <span>P: {meal.macros.protein}g</span>
                          <span>C: {meal.macros.carbs}g</span>
                          <span>F: {meal.macros.fats}g</span>
                        </div>
                      </div>
                      <div className="text-right flex items-center gap-6">
                        <div>
                          <div className="text-xl font-black text-white">{meal.calories}</div>
                          <div className="text-[9px] font-black text-slate-600 uppercase">KCAL</div>
                        </div>
                        <button onClick={() => removeMeal(meal.id)} className="text-slate-700 hover:text-red-500 transition-colors p-2"><i className="fas fa-trash-alt"></i></button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default MealTracker;
