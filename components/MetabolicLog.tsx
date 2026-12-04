
import React, { useState, useEffect } from 'react';
import { analyzeMetabolicIntake } from '../services/geminiService';
import { NutritionalAnalysis, MetabolicHistoryEntry, UserAccount } from '../types';
import { DB } from '../services/storageService';

interface FoodEntry {
  id: string;
  category: string;
  item: string;
  quantity: string;
  unit: string;
  isCustom: boolean;
}

const COMMON_FOODS: Record<string, string[]> = {
  'Staples': ['Roti (Whole Wheat)', 'Rice (White)', 'Rice (Brown)', 'Bread (White)', 'Bread (Multigrain)', 'Quinoa', 'Pasta'],
  'Proteins': ['Chicken Breast', 'Paneer', 'Dal (Lentils)', 'Egg (Whole)', 'Egg White', 'Fish', 'Tofu', 'Greek Yogurt', 'Whey Protein'],
  'Vegetables': ['Mixed Salad', 'Broccoli', 'Spinach', 'Potatoes', 'Cottage Cheese', 'Mixed Veg Curry'],
  'Fats/Dairy': ['Milk', 'Curd', 'Ghee', 'Butter', 'Olive Oil', 'Avocado', 'Nuts']
};

const UNITS = ['Pieces', 'Grams (g)', 'Cups', 'Bowls', 'Spoons', 'ML'];

const MetabolicLog: React.FC = () => {
  const [entries, setEntries] = useState<FoodEntry[]>([
    { id: '1', category: 'Staples', item: 'Roti (Whole Wheat)', quantity: '2', unit: 'Pieces', isCustom: false }
  ]);
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<NutritionalAnalysis | null>(null);
  const [user] = useState<UserAccount | null>(() => JSON.parse(localStorage.getItem('elitefit_auth') || 'null'));
  
  // Initialize history as an empty array and load it via useEffect to handle asynchronous DB call
  const [history, setHistory] = useState<MetabolicHistoryEntry[]>([]);
  const [viewingHistory, setViewingHistory] = useState(false);

  // Load user history asynchronously after component mounts
  useEffect(() => {
    if (user) {
      DB.metabolic.getByUser(user.id).then(setHistory);
    }
  }, [user]);

  const addEntry = () => {
    setEntries([...entries, { 
      id: Date.now().toString(), 
      category: 'Staples', 
      item: '', 
      quantity: '1', 
      unit: 'Pieces', 
      isCustom: false 
    }]);
  };

  const removeEntry = (id: string) => {
    if (entries.length > 1) {
      setEntries(entries.filter((e: FoodEntry) => e.id !== id));
    }
  };

  const updateEntry = (id: string, updates: Partial<FoodEntry>) => {
    setEntries(entries.map((e: FoodEntry) => e.id === id ? { ...e, ...updates } : e));
  };

  const handleCalculate = async () => {
    if (!user) return;
    const consumptionString = entries
      .map((e: FoodEntry) => `${e.quantity} ${e.unit} of ${e.item}`)
      .join(', ');
    
    setLoading(true);
    try {
      const result = await analyzeMetabolicIntake(consumptionString);
      setAnalysis(result);
      const historyEntry: MetabolicHistoryEntry = {
        ...result,
        id: Date.now().toString(),
        userId: user.id,
        timestamp: Date.now()
      };
      DB.metabolic.add(historyEntry);
      setHistory((prev: MetabolicHistoryEntry[]) => [historyEntry, ...prev]);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const openFromHistory = (h: MetabolicHistoryEntry) => {
    setAnalysis(h);
    setViewingHistory(false);
  };

  return (
    <section id="metabolic-log" className="py-24 bg-[#0b1121]">
      <div className="container mx-auto px-6">
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="text-center mb-12">
            <span className="text-elite-neon text-[10px] font-black uppercase tracking-[0.3em] mb-4 block">Bio-Data Laboratory</span>
            <h2 className="text-5xl font-black uppercase tracking-tighter">METABOLIC <span className="text-white">INTAKE LOG</span></h2>
          </div>

          <div className="flex justify-center gap-2 mb-8">
            <button 
              onClick={() => setViewingHistory(false)}
              className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${!viewingHistory ? 'bg-elite-neon text-dark-bg' : 'bg-white/5 text-slate-500 hover:text-white'}`}
            >
              Log New
            </button>
            <button 
              onClick={() => setViewingHistory(true)}
              className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${viewingHistory ? 'bg-elite-neon text-dark-bg' : 'bg-white/5 text-slate-500 hover:text-white'}`}
            >
              History ({history.length})
            </button>
          </div>

          <div className="grid lg:grid-cols-1 gap-12">
            {viewingHistory ? (
              <div className="bg-slate-900/40 border border-white/5 rounded-[3rem] p-10">
                <h3 className="text-xl font-black mb-6 uppercase tracking-widest">Metabolic Archives</h3>
                <div className="grid gap-4 max-h-[600px] overflow-y-auto pr-2 no-scrollbar">
                  {history.length === 0 ? (
                    <p className="text-slate-500 italic text-center py-10">No records found in primary memory.</p>
                  ) : (
                    history.map((h: MetabolicHistoryEntry) => (
                      <div 
                        key={h.id} 
                        onClick={() => openFromHistory(h)}
                        className="p-6 bg-white/5 border border-white/5 rounded-2xl hover:border-elite-neon/40 transition-all cursor-pointer flex justify-between items-center group"
                      >
                        <div>
                          <h4 className="font-bold text-white group-hover:text-elite-neon">Score: {h.healthScore} - {h.foodName}</h4>
                          <p className="text-[10px] text-slate-500 uppercase font-black mt-1">
                            {new Date(h.timestamp).toLocaleString()}
                          </p>
                        </div>
                        <div className="text-right">
                          <div className="text-lg font-black">{h.calories} KCAL</div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            ) : (
              <div className="bg-slate-900/40 border border-white/5 rounded-[3rem] p-8 md:p-12 shadow-2xl relative">
                  <div className="space-y-6">
                    <div className="hidden md:grid grid-cols-12 gap-4 px-6 text-[10px] font-black uppercase text-slate-500 tracking-widest">
                      <div className="col-span-3">Category</div>
                      <div className="col-span-4">Food Item</div>
                      <div className="col-span-2">Qty</div>
                      <div className="col-span-2">Unit</div>
                      <div className="col-span-1"></div>
                    </div>

                    <div className="space-y-4">
                      {entries.map((entry: FoodEntry) => (
                        <div key={entry.id} className="grid grid-cols-1 md:grid-cols-12 gap-4 bg-white/5 p-4 md:p-2 rounded-2xl border border-white/5 items-center hover:border-elite-neon/20 transition-all">
                          <div className="md:col-span-3">
                            <select 
                              className="w-full bg-[#0b1121] border border-white/5 rounded-xl px-4 py-3 text-sm font-bold outline-none focus:border-elite-neon"
                              value={entry.category}
                              onChange={(e) => updateEntry(entry.id, { category: e.target.value, item: COMMON_FOODS[e.target.value]?.[0] || '', isCustom: e.target.value === 'Custom' })}
                            >
                              {Object.keys(COMMON_FOODS).map((cat: string) => <option key={cat} value={cat}>{cat}</option>)}
                              <option value="Custom">Custom</option>
                            </select>
                          </div>
                          <div className="md:col-span-4">
                            {entry.category === 'Custom' ? (
                              <input 
                                type="text"
                                className="w-full bg-[#0b1121] border border-white/10 rounded-xl px-4 py-3 text-sm font-bold outline-none focus:border-elite-neon"
                                value={entry.item}
                                onChange={(e) => updateEntry(entry.id, { item: e.target.value })}
                                placeholder="Food Name"
                              />
                            ) : (
                              <select 
                                className="w-full bg-[#0b1121] border border-white/5 rounded-xl px-4 py-3 text-sm font-bold outline-none focus:border-elite-neon"
                                value={entry.item}
                                onChange={(e) => updateEntry(entry.id, { item: e.target.value })}
                              >
                                {COMMON_FOODS[entry.category]?.map((food: string) => <option key={food} value={food}>{food}</option>)}
                              </select>
                            )}
                          </div>
                          <div className="md:col-span-2">
                            <input 
                              type="number"
                              className="w-full bg-[#0b1121] border border-white/10 rounded-xl px-4 py-3 text-sm font-bold outline-none text-center"
                              value={entry.quantity}
                              onChange={(e) => updateEntry(entry.id, { quantity: e.target.value })}
                            />
                          </div>
                          <div className="md:col-span-2">
                            <select className="w-full bg-[#0b1121] border border-white/5 rounded-xl px-4 py-3 text-sm font-bold outline-none" value={entry.unit} onChange={(e) => updateEntry(entry.id, { unit: e.target.value })}>
                              {UNITS.map((u: string) => <option key={u} value={u}>{u}</option>)}
                            </select>
                          </div>
                          <div className="md:col-span-1 flex justify-center">
                            <button onClick={() => removeEntry(entry.id)} className="text-slate-600 hover:text-red-500 transition-colors">
                              <i className="fas fa-trash-alt"></i>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-col md:flex-row gap-4 pt-6">
                      <button onClick={addEntry} className="flex-1 py-4 border border-dashed border-white/10 rounded-2xl text-[10px] font-black uppercase text-slate-500 hover:text-white transition-all">
                        <i className="fas fa-plus mr-2"></i> Add Item
                      </button>
                      <button 
                        onClick={handleCalculate}
                        disabled={loading}
                        className="flex-1 py-4 bg-elite-neon text-dark-bg font-black rounded-2xl shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all text-xs uppercase tracking-widest disabled:opacity-50"
                      >
                        {loading ? <i className="fas fa-circle-notch animate-spin mr-2"></i> : <i className="fas fa-bolt mr-2"></i>}
                        {loading ? 'Processing...' : 'Analyze Impact'}
                      </button>
                    </div>
                  </div>
              </div>
            )}

            {analysis && !viewingHistory && (
              <div className="animate-fade-in space-y-8 mt-12">
                <div className="grid md:grid-cols-2 gap-8">
                  <div className="bg-slate-900/50 border border-white/5 rounded-[3rem] p-10 flex flex-col items-center justify-center text-center">
                    <div className="text-7xl font-black text-elite-neon mb-2">{analysis.healthScore}</div>
                    <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Nutrient Density</div>
                    <div className="mt-8 text-4xl font-black">{analysis.calories} <span className="text-sm text-slate-500">KCAL</span></div>
                  </div>
                  <div className="bg-slate-900/50 border border-white/5 rounded-[3rem] p-10">
                    <h3 className="text-xs font-black uppercase text-slate-500 tracking-widest mb-6">Micro-Nutrient Breakdown</h3>
                    <div className="space-y-4">
                      {analysis.micros.map((micro: { name: string, benefit: string, amount: string }, i: number) => (
                        <div key={i} className="flex justify-between items-center p-3 bg-white/5 rounded-xl border border-white/5">
                          <div>
                            <span className="text-xs font-bold block">{micro.name}</span>
                            <span className="text-[10px] text-slate-500 italic">{micro.benefit}</span>
                          </div>
                          <span className="text-xs font-black text-elite-neon">{micro.amount}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="bg-elite-neon/5 border border-elite-neon/10 rounded-[2rem] p-8 flex items-center gap-6">
                   <div className="w-16 h-16 rounded-full bg-elite-neon/20 flex items-center justify-center text-elite-neon shrink-0">
                      <i className="fas fa-brain text-2xl"></i>
                   </div>
                   <p className="text-sm text-slate-300 italic">"{analysis.verdict}"</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default MetabolicLog;
