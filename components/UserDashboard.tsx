
import React, { useState, useEffect } from 'react';
import { MealLogEntry, Notification, UserAccount, WorkoutSuggestion, NutritionPlan, MetabolicHistoryEntry } from '../types';

const UserDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState('Overview');
  const [workoutHistory, setWorkoutHistory] = useState<WorkoutSuggestion[]>([]);
  const [nutritionHistory, setNutritionHistory] = useState<NutritionPlan[]>([]);
  const [metabolicHistory, setMetabolicHistory] = useState<MetabolicHistoryEntry[]>([]);
  const [dailyCals, setDailyCals] = useState(0);
  const [userAccount, setUserAccount] = useState<UserAccount | null>(null);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const loadData = () => {
    // History counts and data
    const workouts = JSON.parse(localStorage.getItem('elitefit_workout_history') || '[]');
    const nutrition = JSON.parse(localStorage.getItem('elitefit_nutrition_history') || '[]');
    const metabolic = JSON.parse(localStorage.getItem('elitefit_metabolic_history') || '[]');
    const meals: MealLogEntry[] = JSON.parse(localStorage.getItem('elitefit_daily_meals') || '[]');
    
    setWorkoutHistory(workouts);
    setNutritionHistory(nutrition);
    setMetabolicHistory(metabolic);
    
    const today = new Date().setHours(0, 0, 0, 0);
    const todayCals = meals
      .filter(m => m.timestamp && m.timestamp >= today)
      .reduce((sum, m) => sum + m.calories, 0);
    setDailyCals(todayCals);

    // Membership & Notifications
    const auth = JSON.parse(localStorage.getItem('elitefit_auth') || 'null');
    if (auth) {
      const users: UserAccount[] = JSON.parse(localStorage.getItem('elitefit_users') || '[]');
      const current = users.find(u => u.email === auth.email || u.id === auth.id);
      if (current) setUserAccount(current);

      const allNotifs: Notification[] = JSON.parse(localStorage.getItem('elitefit_notifications') || '[]');
      const myNotifs = allNotifs.filter(n => n.userId === current?.id || n.userId === auth.id);
      setNotifications(myNotifs);
    }
  };

  useEffect(() => {
    loadData();
    window.addEventListener('storage', loadData);
    return () => window.removeEventListener('storage', loadData);
  }, []);

  const markRead = (id: string) => {
    const all: Notification[] = JSON.parse(localStorage.getItem('elitefit_notifications') || '[]');
    const updated = all.map(n => n.id === id ? { ...n, read: true } : n);
    localStorage.setItem('elitefit_notifications', JSON.stringify(updated));
    loadData();
  };

  const tabs = [
    { label: 'Overview', icon: 'fa-chart-pie' },
    { label: 'Workout History', icon: 'fa-dumbbell' },
    { label: 'Nutrition Logs', icon: 'fa-utensils' },
    { label: 'Notifications', icon: 'fa-bell', badge: notifications.filter(n => !n.read).length },
  ];

  const isExpired = userAccount && userAccount.membershipExpiry < Date.now();
  const isExpiringSoon = userAccount && !isExpired && (userAccount.membershipExpiry < Date.now() + 7 * 24 * 60 * 60 * 1000);

  return (
    <section id="dashboard" className="py-24 bg-[#0b1121]">
      <div className="container mx-auto px-6">
        <div className="flex flex-col lg:flex-row justify-between items-end gap-10 mb-12">
          <div className="w-full lg:w-auto">
            <span className="text-elite-neon text-[10px] font-black uppercase tracking-[0.3em] mb-2 block">Personnel Command</span>
            <h2 className="text-6xl font-black tracking-tighter">MY <span className="gradient-text">DASHBOARD</span></h2>
            
            {userAccount && (
              <div className="mt-8 p-6 bg-white/5 border border-white/5 rounded-3xl flex items-center gap-6">
                 <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-elite-neon to-elite-pink flex items-center justify-center text-xl font-black shadow-lg">
                    {userAccount.name.charAt(0)}
                 </div>
                 <div>
                    <div className="flex items-center gap-2 mb-1">
                       <span className="font-bold text-white text-lg">{userAccount.name}</span>
                       <span className="px-2 py-0.5 bg-elite-neon/10 text-elite-neon text-[9px] font-black rounded uppercase">{userAccount.membershipLevel}</span>
                    </div>
                    <div className="flex items-center gap-4">
                       <div className="text-[10px] font-black uppercase text-slate-500 tracking-widest">
                          Expiry: <span className={isExpired ? 'text-red-500' : isExpiringSoon ? 'text-yellow-500' : 'text-green-500'}>
                            {new Date(userAccount.membershipExpiry).toLocaleDateString()}
                          </span>
                       </div>
                       {isExpired && <span className="text-[9px] font-black text-red-500 uppercase animate-pulse">Account Expired</span>}
                       {isExpiringSoon && <span className="text-[9px] font-black text-yellow-500 uppercase animate-pulse">Renewal Due Soon</span>}
                    </div>
                 </div>
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-4 w-full lg:w-auto">
            <div className="flex-1 lg:flex-none bg-slate-900/50 p-6 rounded-3xl border border-white/5 min-w-[180px] relative overflow-hidden group">
               <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-110 transition-transform"><i className="fas fa-fire text-4xl"></i></div>
               <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-2">Cals Logged</span>
               <div className="text-4xl font-black">{Math.round(dailyCals)}</div>
            </div>
            <div className="flex-1 lg:flex-none bg-slate-900/50 p-6 rounded-3xl border border-white/5 min-w-[180px] relative overflow-hidden group">
               <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-110 transition-transform"><i className="fas fa-dna text-4xl"></i></div>
               <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-2">AI Artifacts</span>
               <div className="text-2xl font-black text-elite-neon uppercase">{workoutHistory.length + nutritionHistory.length + metabolicHistory.length} Total</div>
            </div>
          </div>
        </div>

        <div className="bg-[#111827] rounded-[2.5rem] border border-white/5 p-8">
           <div className="flex gap-2 mb-12 border-b border-white/5 pb-8 overflow-x-auto no-scrollbar">
             {tabs.map((tab, idx) => (
               <button 
                key={idx}
                onClick={() => setActiveTab(tab.label)}
                className={`px-8 py-3 rounded-xl font-bold text-xs uppercase tracking-widest flex items-center gap-3 transition-all whitespace-nowrap relative ${activeTab === tab.label ? 'bg-white text-dark-bg' : 'text-slate-500 hover:text-white'}`}
               >
                 <i className={`fas ${tab.icon} text-sm`}></i>
                 {tab.label}
                 {tab.badge !== undefined && tab.badge > 0 && (
                   <span className="absolute -top-1 -right-1 w-5 h-5 bg-elite-pink text-white rounded-full text-[9px] flex items-center justify-center border-2 border-[#111827] animate-bounce">
                     {tab.badge}
                   </span>
                 )}
               </button>
             ))}
           </div>

           <div className="py-4">
              {activeTab === 'Overview' && (
                <div className="grid md:grid-cols-3 gap-8">
                  <div className="p-8 bg-white/5 rounded-3xl border border-white/5 group hover:border-elite-neon transition-all">
                    <i className="fas fa-dumbbell text-3xl text-elite-neon mb-4 group-hover:scale-110 transition-transform"></i>
                    <div className="text-4xl font-black">{workoutHistory.length}</div>
                    <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-2">Workouts Generated</div>
                    <a href="#ai-planner" className="mt-6 inline-block text-[10px] font-black uppercase text-elite-neon hover:underline tracking-widest">Open Planner →</a>
                  </div>
                  <div className="p-8 bg-white/5 rounded-3xl border border-white/5 group hover:border-elite-pink transition-all">
                    <i className="fas fa-apple-whole text-3xl text-elite-pink mb-4 group-hover:scale-110 transition-transform"></i>
                    <div className="text-4xl font-black">{nutritionHistory.length}</div>
                    <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-2">Nutrition Strategies</div>
                    <a href="#nutrition-coach" className="mt-6 inline-block text-[10px] font-black uppercase text-elite-pink hover:underline tracking-widest">Visit Coach →</a>
                  </div>
                  <div className="p-8 bg-white/5 rounded-3xl border border-white/5 group hover:border-yellow-500 transition-all">
                    <i className="fas fa-microscope text-3xl text-yellow-500 mb-4 group-hover:scale-110 transition-transform"></i>
                    <div className="text-4xl font-black">{metabolicHistory.length}</div>
                    <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-2">Metabolic Logs</div>
                    <a href="#metabolic-log" className="mt-6 inline-block text-[10px] font-black uppercase text-yellow-500 hover:underline tracking-widest">Analyze More →</a>
                  </div>
                </div>
              )}

              {activeTab === 'Workout History' && (
                <div className="grid gap-4 max-h-[600px] overflow-y-auto pr-2 no-scrollbar animate-fade-in">
                  {workoutHistory.length === 0 ? (
                    <div className="text-center py-20 opacity-20">No workout history found.</div>
                  ) : (
                    workoutHistory.map(h => (
                      <div key={h.id} className="p-6 bg-white/5 border border-white/5 rounded-2xl hover:border-elite-neon/40 transition-all flex justify-between items-center group">
                        <div>
                          <h4 className="font-bold text-white group-hover:text-elite-neon">{h.title}</h4>
                          <p className="text-[10px] text-slate-500 uppercase font-black mt-1">
                            {h.meta?.split} • {h.meta?.intensity} • {new Date(h.timestamp || 0).toLocaleDateString()}
                          </p>
                        </div>
                        <a href="#ai-planner" className="text-elite-neon text-[10px] font-black uppercase tracking-widest">View in Planner</a>
                      </div>
                    ))
                  )}
                </div>
              )}

              {activeTab === 'Nutrition Logs' && (
                <div className="grid gap-4 max-h-[600px] overflow-y-auto pr-2 no-scrollbar animate-fade-in">
                  {nutritionHistory.length === 0 ? (
                    <div className="text-center py-20 opacity-20">No nutrition history found.</div>
                  ) : (
                    nutritionHistory.map(h => (
                      <div key={h.id} className="p-6 bg-white/5 border border-white/5 rounded-2xl hover:border-elite-pink/40 transition-all flex justify-between items-center group">
                        <div>
                          <h4 className="font-bold text-white group-hover:text-elite-pink">{h.title}</h4>
                          <p className="text-[10px] text-slate-500 uppercase font-black mt-1">
                            {h.meta?.diet} • {h.meta?.goal} • {new Date(h.timestamp || 0).toLocaleDateString()}
                          </p>
                        </div>
                        <a href="#nutrition-coach" className="text-elite-pink text-[10px] font-black uppercase tracking-widest">View in Coach</a>
                      </div>
                    ))
                  )}
                </div>
              )}

              {activeTab === 'Notifications' && (
                <div className="max-w-4xl mx-auto space-y-4 animate-fade-in">
                  <h3 className="text-xl font-black mb-8 uppercase tracking-widest">Notification Terminal</h3>
                  {notifications.length === 0 ? (
                    <div className="text-center py-20 opacity-20">
                      <i className="fas fa-bell-slash text-6xl mb-6"></i>
                      <p className="text-xl italic">No incoming transmissions.</p>
                    </div>
                  ) : (
                    notifications.map(n => (
                      <div 
                        key={n.id} 
                        onClick={() => !n.read && markRead(n.id)}
                        className={`p-8 rounded-[2rem] border transition-all ${n.read ? 'bg-white/5 border-white/5 opacity-60' : 'bg-slate-900 border-elite-pink/20 scale-[1.02] shadow-xl'}`}
                      >
                        <div className="flex justify-between items-start mb-4">
                           <div className="flex items-center gap-4">
                              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${n.type === 'warning' ? 'bg-yellow-500/20 text-yellow-500' : 'bg-elite-neon/20 text-elite-neon'}`}>
                                 <i className={`fas ${n.type === 'warning' ? 'fa-exclamation-triangle' : 'fa-info-circle'}`}></i>
                              </div>
                              <h4 className="text-lg font-black">{n.title}</h4>
                           </div>
                           <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">{new Date(n.timestamp).toLocaleString()}</span>
                        </div>
                        <p className="text-slate-300 leading-relaxed pl-14 italic">"{n.message}"</p>
                        {!n.read && (
                          <div className="flex justify-end mt-4">
                            <span className="text-[9px] font-black uppercase text-elite-pink tracking-widest animate-pulse flex items-center gap-2">
                              <i className="fas fa-circle text-[4px]"></i> Unread Payload
                            </span>
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              )}
           </div>
        </div>
      </div>
    </section>
  );
};

export default UserDashboard;
