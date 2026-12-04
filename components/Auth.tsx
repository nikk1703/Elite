
import React, { useState } from 'react';
import { UserAccount } from '../types';
import { DB } from '../services/storageService';

interface AuthProps {
  onLogin: (user: UserAccount) => void;
}

const Auth: React.FC<AuthProps> = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isAdminMode) {
        if (formData.email === 'admin@elitefit.com' && formData.password === 'admin123') {
          onLogin({ id: 'admin-01', name: 'System Admin', email: 'admin@elitefit.com', isAdmin: true, membershipLevel: 'Elite', membershipExpiry: Date.now() + 999999999 });
          return;
        } else {
          setError('Invalid Admin Credentials');
          return;
        }
      }

      if (isLogin) {
        const user = await DB.users.getByEmail(formData.email);
        if (user && formData.password.length >= 6) {
          onLogin(user);
        } else {
          setError('Invalid credentials.');
        }
      } else {
        if (formData.name && formData.email && formData.password.length >= 6) {
          const newUser = await DB.users.saveUser({
            name: formData.name,
            email: formData.email,
            isAdmin: false,
            membershipLevel: 'Pro',
            membershipExpiry: Date.now() + (30 * 24 * 60 * 60 * 1000)
          });
          onLogin(newUser);
        } else {
          setError('Invalid form data.');
        }
      }
    } catch (err) {
      setError('Connection failed. Is the server running?');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#020617] flex items-center justify-center p-6 relative overflow-hidden">
      <div className="w-full max-w-lg bg-slate-900/40 backdrop-blur-2xl border border-white/5 rounded-[3rem] p-10 md:p-16 shadow-2xl relative z-10">
        <div className="text-center mb-12">
          <div className="text-4xl font-black mb-4"><span className="text-elite-neon">ELITE</span>FIT</div>
          <h2 className="text-2xl font-black uppercase text-white">{isAdminMode ? 'Admin Portal' : isLogin ? 'Member Login' : 'Create Account'}</h2>
        </div>

        {error && <div className="mb-8 p-4 bg-red-500/10 border border-red-500/20 text-red-500 text-xs font-black rounded-xl text-center">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-6">
          {!isLogin && !isAdminMode && (
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase text-slate-500">Full Name</label>
              <input required type="text" className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 outline-none focus:border-elite-neon" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
            </div>
          )}
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase text-slate-500">Email</label>
            <input required type="email" className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 outline-none focus:border-elite-neon" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase text-slate-500">Password</label>
            <input required type="password" placeholder="••••••••" className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 outline-none focus:border-elite-neon" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} />
          </div>
          <button disabled={loading} className="w-full py-5 bg-gradient-to-r from-elite-neon to-elite-pink text-white font-black rounded-2xl shadow-xl hover:scale-[1.02] active:scale-95 transition-all text-sm uppercase">
            {loading ? 'Authenticating...' : (isAdminMode ? 'Authorize Access' : isLogin ? 'Login Now' : 'Join the Revolution')}
          </button>
        </form>

        <div className="mt-12 pt-8 border-t border-white/5 flex flex-col items-center gap-4">
          {!isAdminMode && <button onClick={() => setIsLogin(!isLogin)} className="text-xs font-black text-slate-500 hover:text-white uppercase">{isLogin ? "Don't have an account? Sign Up" : "Already a member? Login"}</button>}
          <button onClick={() => { setIsAdminMode(!isAdminMode); setIsLogin(true); setError(''); }} className="text-[10px] font-black uppercase tracking-[0.2em] px-4 py-2 rounded-lg border border-white/5 text-slate-700 hover:text-slate-500">
            {isAdminMode ? 'Switch to Member Login' : 'Admin Terminal Access'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Auth;
