
import React, { useState, useEffect } from 'react';
import { ScheduleItem, Inquiry, UserAccount, WorkoutSuggestion, NutritionPlan, MealLogEntry, MetabolicHistoryEntry } from '../types';
import { DB } from '../services/storageService';

interface AdminDashboardProps {
  schedule: ScheduleItem[];
  setSchedule: React.Dispatch<React.SetStateAction<ScheduleItem[]>>;
  inquiries: Inquiry[];
  setInquiries: React.Dispatch<React.SetStateAction<Inquiry[]>>;
  onExit: () => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ schedule, setSchedule, inquiries, setInquiries, onExit }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'classes' | 'members' | 'messages'>('overview');
  const [replyText, setReplyText] = useState<Record<string, string>>({});
  const [selectedUser, setSelectedUser] = useState<UserAccount | null>(null);
  const [userArtifacts, setUserArtifacts] = useState<{
    workouts: WorkoutSuggestion[];
    nutrition: NutritionPlan[];
    meals: MealLogEntry[];
    metabolic: MetabolicHistoryEntry[];
  }>({ workouts: [], nutrition: [], meals: [], metabolic: [] });
  
  // Load users asynchronously
  const [users, setUsers] = useState<UserAccount[]>([]);
  // Added global stats state to hold aggregate counts
  const [globalStats, setGlobalStats] = useState({ workouts: 0, nutrition: 0, meals: 0, metabolic: 0 });

  useEffect(() => {
    DB.users.getAll().then(setUsers);
    
    // Fetch global totals for overview tab
    const fetchGlobalStats = async () => {
      try {
        const [w, n, m, me] = await Promise.all([
          DB.workouts.getAll(),
          DB.nutrition.getAll(),
          DB.meals.getAll(),
          DB.metabolic.getAll()
        ]);
        setGlobalStats({
          workouts: w.length,
          nutrition: n.length,
          meals: m.length,
          metabolic: me.length
        });
      } catch (e) {
        console.error("Failed to load global stats", e);
      }
    };
    fetchGlobalStats();
  }, []);

  const unreadMessages = inquiries.filter((i: Inquiry) => i.status === 'pending').length;

  // Use an async function within useEffect to load user-specific artifacts
  useEffect(() => {
    if (selectedUser) {
      const fetchUserData = async () => {
        try {
          const [workouts, nutrition, meals, metabolic] = await Promise.all([
            DB.workouts.getByUser(selectedUser.id),
            DB.nutrition.getByUser(selectedUser.id),
            DB.meals.getByUser(selectedUser.id),
            DB.metabolic.getByUser(selectedUser.id),
          ]);
          setUserArtifacts({ workouts, nutrition, meals, metabolic });
        } catch (e) {
          console.error("Failed to fetch user dossier artifacts", e);
        }
      };
      fetchUserData();
    }
  }, [selectedUser]);

  const handleReply = (id: string) => {
    const text = replyText[id];
    if (!text) return;
    const newInquiries = inquiries.map((inq: Inquiry) => 
      inq.id === id ? { ...inq, reply: text, status: 'replied' as const } : inq
    );
    setInquiries(newInquiries);
    // Use individual update instead of non-existent saveAll
    DB.inquiries.update(id, { reply: text, status: 'replied' });
    setReplyText((prev: Record<string, string>) => ({ ...prev, [id]: '' }));
  };

  return (
    <div className="min-h-screen bg-[#0b1121] text-white flex flex-col">
      <header className="bg-[#111827] border-b border-white/5 px-8 py-4 flex items-center justify-between">
        <div className="text-2xl font-black flex items-center gap-2">
          <span className="text-elite-neon">ELITE</span>FIT <span className="text-[10px] bg-slate-800 px-2 py-1 rounded text-slate-400">ADMIN CONTROL</span>
        </div>
        <button onClick={onExit} className="text-slate-500 hover:text-white p-2 flex items-center gap-2 font-bold text-xs uppercase tracking-widest transition-colors">
          Terminate Session <i className="fas fa-sign-out-alt"></i>
        </button>
      </header>

      <main className="flex-1 p-8 xl:p-12">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
            <div>
              <h1 className="text-4xl font-black mb-2 tracking-tighter uppercase">Global <span className="text-elite-pink">Command</span></h1>
              <p className="text-slate-500 font-medium">Database Synchronized • {users.length} Active Nodes</p>
            </div>
            <div className="bg-[#111827] p-1.5 rounded-xl border border-white/5 flex gap-1 overflow-x-auto no-scrollbar">
              {(['overview', 'classes', 'members', 'messages'] as const).map((tab) => (
                <button key={tab} onClick={() => setActiveTab(tab)} className={`px-6 py-2 rounded-lg text-xs font-black uppercase tracking-widest transition-all ${activeTab === tab ? 'bg-elite-neon text-dark-bg' : 'text-slate-500 hover:text-white'}`}>
                  {tab} {tab === 'messages' && unreadMessages > 0 && `(${unreadMessages})`}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-[#111827]/50 rounded-[3rem] border border-white/5 p-10 min-h-[600px] shadow-2xl backdrop-blur-md">
            {activeTab === 'members' && (
              <div className="animate-fade-in">
                <div className="mb-8 flex justify-between items-center border-b border-white/5 pb-6">
                  <h3 className="text-xl font-bold uppercase tracking-widest">Active Member Registry</h3>
                  <div className="text-[10px] font-black text-slate-600 uppercase">Real-time DB Connection</div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-white/5">
                        <th className="py-6 text-[10px] font-black uppercase text-slate-600 tracking-widest">Identity</th>
                        <th className="py-6 text-[10px] font-black uppercase text-slate-600 tracking-widest">Tier</th>
                        <th className="py-6 text-[10px] font-black uppercase text-slate-600 tracking-widest">Membership</th>
                        <th className="py-6 text-[10px] font-black uppercase text-slate-600 tracking-widest text-right">Database Inspection</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {users.length === 0 ? (
                        <tr><td colSpan={4} className="py-20 text-center text-slate-600">No members found in primary records.</td></tr>
                      ) : (
                        users.map((u: UserAccount) => (
                          <tr key={u.id} onClick={() => setSelectedUser(u)} className="group hover:bg-white/[0.03] transition-all cursor-pointer">
                            <td className="py-6">
                              <div className="font-bold text-white group-hover:text-elite-neon transition-colors">{u.name}</div>
                              <div className="text-[10px] text-slate-500">{u.email}</div>
                            </td>
                            <td className="py-6">
                              <span className="px-2 py-0.5 border border-white/10 text-[9px] font-black rounded uppercase text-elite-neon">{u.membershipLevel}</span>
                            </td>
                            <td className="py-6">
                              <div className="flex items-center gap-2">
                                <span className={`w-1.5 h-1.5 rounded-full ${u.membershipExpiry < Date.now() ? 'bg-red-500 animate-pulse' : 'bg-green-500'}`}></span>
                                <span className="text-[10px] font-black uppercase text-slate-400">{u.membershipExpiry < Date.now() ? 'Expired' : 'Active'}</span>
                              </div>
                            </td>
                            <td className="py-6 text-right">
                              <button className="px-4 py-2 rounded-xl bg-white/5 text-[10px] font-black uppercase text-slate-500 group-hover:bg-elite-neon group-hover:text-dark-bg transition-all">
                                Open Dossier <i className="fas fa-search-plus ml-2"></i>
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'overview' && (
               <div className="grid md:grid-cols-4 gap-8 animate-fade-in">
                  <div className="p-8 bg-white/5 border border-white/5 rounded-3xl text-center flex flex-col items-center justify-center">
                    <div className="text-6xl font-black text-elite-neon mb-2">{users.length}</div>
                    <div className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Nodes</div>
                  </div>
                  <div className="p-8 bg-white/5 border border-white/5 rounded-3xl text-center flex flex-col items-center justify-center">
                    {/* Replaced async direct calls with pre-fetched globalStats */}
                    <div className="text-6xl font-black text-elite-pink mb-2">{globalStats.workouts}</div>
                    <div className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Plans</div>
                  </div>
                  <div className="p-8 bg-white/5 border border-white/5 rounded-3xl text-center flex flex-col items-center justify-center">
                    {/* Replaced async direct calls with pre-fetched globalStats */}
                    <div className="text-6xl font-black text-yellow-500 mb-2">{globalStats.meals}</div>
                    <div className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Meals</div>
                  </div>
                  <div className="p-8 bg-white/5 border border-white/5 rounded-3xl text-center flex flex-col items-center justify-center">
                    {/* Replaced async direct calls with pre-fetched globalStats */}
                    <div className="text-6xl font-black text-blue-500 mb-2">{globalStats.metabolic}</div>
                    <div className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Analyses</div>
                  </div>
               </div>
            )}

            {activeTab === 'messages' && (
              <div className="space-y-6 animate-fade-in">
                {inquiries.length === 0 ? <p className="text-center py-20 text-slate-600">No incoming transmissions.</p> : 
                  [...inquiries].reverse().map((inq: Inquiry) => (
                  <div key={inq.id} className={`p-8 rounded-[2.5rem] border ${inq.status === 'replied' ? 'bg-slate-900/40 border-white/5' : 'bg-slate-900 border-elite-neon/20'}`}>
                    <div className="flex justify-between mb-4">
                       <div>
                         <h4 className="font-bold">{inq.userName}</h4>
                         <p className="text-xs text-elite-neon">{inq.userEmail}</p>
                       </div>
                       <span className="text-[10px] font-black text-slate-600 uppercase">{new Date(inq.timestamp).toLocaleDateString()}</span>
                    </div>
                    <p className="text-sm italic text-slate-400 mb-6">"{inq.message}"</p>
                    {inq.reply ? (
                      <div className="p-4 bg-white/5 rounded-2xl border border-white/5 text-xs text-slate-300">
                        <span className="text-elite-neon font-black block mb-1 uppercase">Response:</span> {inq.reply}
                      </div>
                    ) : (
                      <div className="flex gap-4">
                        <input value={replyText[inq.id] || ''} onChange={e => setReplyText((prev: Record<string, string>) => ({...prev, [inq.id]: e.target.value}))} placeholder="Type resolution..." className="flex-1 bg-black/20 border border-white/5 rounded-xl px-4 py-2 text-xs" />
                        <button onClick={() => handleReply(inq.id)} className="bg-elite-neon text-dark-bg px-6 py-2 rounded-xl text-[10px] font-black uppercase">Execute</button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      {selectedUser && (
        <div className="fixed inset-0 z-[200] flex items-center justify-end p-6 md:p-12">
          <div className="absolute inset-0 bg-dark-bg/90 backdrop-blur-2xl" onClick={() => setSelectedUser(null)} />
          <div className="relative w-full max-w-4xl h-full bg-slate-900 border border-white/10 rounded-[4rem] shadow-2xl flex flex-col overflow-hidden animate-slide-in">
            <div className="p-12 border-b border-white/5 flex justify-between items-start bg-slate-900/50">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-xs font-black text-elite-neon uppercase tracking-widest">Subject ID: {selectedUser.id}</span>
                  <span className="px-2 py-0.5 bg-elite-pink text-white text-[9px] font-black rounded uppercase">Deep Inspection Mode</span>
                </div>
                <h3 className="text-5xl font-black tracking-tighter">{selectedUser.name}</h3>
                <p className="text-slate-500 font-medium text-lg mt-1">{selectedUser.email}</p>
              </div>
              <button onClick={() => setSelectedUser(null)} className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center hover:bg-white/10 hover:rotate-90 transition-all text-xl">
                <i className="fas fa-times"></i>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-12 space-y-16 no-scrollbar">
              <div className="grid grid-cols-4 gap-6">
                <div className="p-6 bg-white/5 rounded-3xl border border-white/5 text-center group hover:border-elite-neon transition-all">
                  <div className="text-3xl font-black text-elite-neon group-hover:scale-110 transition-transform">{userArtifacts.workouts.length}</div>
                  <div className="text-[9px] font-black uppercase text-slate-500 mt-1">Workout Files</div>
                </div>
                <div className="p-6 bg-white/5 rounded-3xl border border-white/5 text-center group hover:border-elite-pink transition-all">
                  <div className="text-3xl font-black text-elite-pink group-hover:scale-110 transition-transform">{userArtifacts.nutrition.length}</div>
                  <div className="text-[9px] font-black uppercase text-slate-500 mt-1">Diet Strategies</div>
                </div>
                <div className="p-6 bg-white/5 rounded-3xl border border-white/5 text-center group hover:border-yellow-500 transition-all">
                  <div className="text-3xl font-black text-yellow-500 group-hover:scale-110 transition-transform">{userArtifacts.meals.length}</div>
                  <div className="text-[9px] font-black uppercase text-slate-500 mt-1">Meal Records</div>
                </div>
                <div className="p-6 bg-white/5 rounded-3xl border border-white/5 text-center group hover:border-blue-500 transition-all">
                  <div className="text-3xl font-black text-blue-500 group-hover:scale-110 transition-transform">{userArtifacts.metabolic.length}</div>
                  <div className="text-[9px] font-black uppercase text-slate-500 mt-1">Bio Logs</div>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-black uppercase tracking-[0.3em] text-elite-neon mb-8 flex items-center gap-3">
                  <span className="w-8 h-px bg-elite-neon"></span>
                  <i className="fas fa-dumbbell"></i> Generated Training Protocols
                </h4>
                <div className="grid md:grid-cols-2 gap-4">
                  {userArtifacts.workouts.length === 0 ? <p className="text-sm text-slate-600 italic px-4">No training records found in DB.</p> : 
                    userArtifacts.workouts.map((w: WorkoutSuggestion) => (
                      <div key={w.id} className="p-6 bg-white/5 border border-white/5 rounded-3xl hover:bg-white/[0.08] transition-all">
                        <div className="text-xs font-black text-elite-neon mb-1 uppercase">{w.meta?.split || 'Custom'}</div>
                        <div className="font-bold text-white text-lg leading-tight mb-2">{w.title}</div>
                        <div className="text-[9px] text-slate-500 uppercase font-black">{new Date(w.timestamp || 0).toLocaleString()}</div>
                      </div>
                    ))}
                </div>
              </div>

              <div>
                <h4 className="text-xs font-black uppercase tracking-[0.3em] text-elite-pink mb-8 flex items-center gap-3">
                  <span className="w-8 h-px bg-elite-pink"></span>
                  <i className="fas fa-utensils"></i> AI Nutrition Strategies
                </h4>
                <div className="space-y-4">
                  {userArtifacts.nutrition.length === 0 ? <p className="text-sm text-slate-600 italic px-4">No nutrition strategy documents found.</p> : 
                    userArtifacts.nutrition.map((n: NutritionPlan) => (
                      <div key={n.id} className="p-6 bg-white/5 border border-white/5 rounded-3xl flex justify-between items-center">
                        <div>
                          <div className="font-bold text-white text-lg">{n.title}</div>
                          <div className="text-[10px] text-slate-500 uppercase font-black mt-1">{n.meta?.diet} • {n.meta?.calories} kcal Target</div>
                        </div>
                        <div className="text-right">
                          <div className="text-[10px] text-slate-500 font-bold uppercase">{new Date(n.timestamp || 0).toLocaleDateString()}</div>
                        </div>
                      </div>
                    ))}
                </div>
              </div>

              <div>
                <h4 className="text-xs font-black uppercase tracking-[0.3em] text-yellow-500 mb-8 flex items-center gap-3">
                  <span className="w-8 h-px bg-yellow-500"></span>
                  <i className="fas fa-microscope"></i> Metabolic Intake Timeline
                </h4>
                <div className="space-y-4">
                  {userArtifacts.metabolic.length === 0 ? <p className="text-sm text-slate-600 italic px-4">No biometric logs available.</p> : 
                    userArtifacts.metabolic.map((m: MetabolicHistoryEntry) => (
                      <div key={m.id} className="p-6 bg-white/5 border border-white/5 rounded-3xl flex items-center justify-between">
                         <div>
                            <div className="font-bold text-white">{m.foodName}</div>
                            <div className="text-[9px] text-slate-500 uppercase mt-1">{new Date(m.timestamp).toLocaleString()}</div>
                         </div>
                         <div className="text-center">
                            <div className="text-xl font-black text-yellow-500">{m.healthScore}</div>
                            <div className="text-[8px] font-black uppercase text-slate-600">Health Score</div>
                         </div>
                         <div className="text-right">
                            <div className="text-sm font-black">{m.calories} KCAL</div>
                            <div className="text-[9px] font-black uppercase text-slate-600">P:{m.macros.protein} C:{m.macros.carbs} F:{m.macros.fats}</div>
                         </div>
                      </div>
                    ))}
                </div>
              </div>
            </div>

            <div className="p-12 bg-black/40 backdrop-blur-xl flex gap-6">
               <button className="flex-1 py-5 bg-elite-neon text-dark-bg rounded-2xl font-black text-xs uppercase tracking-widest hover:scale-[1.02] transition-all shadow-xl shadow-elite-neon/10">Export Member Audit</button>
               <button onClick={() => setSelectedUser(null)} className="flex-1 py-5 bg-white/5 border border-white/10 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-white/10 transition-all">Close Dossier</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
