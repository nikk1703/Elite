
import React, { useState } from 'react';
import { Inquiry } from '../types';
import { DB } from '../services/storageService';

interface JoinModalProps {
  isOpen: boolean;
  onClose: () => void;
  setInquiries: React.Dispatch<React.SetStateAction<Inquiry[]>>;
  setMyInquiryIds: React.Dispatch<React.SetStateAction<string[]>>;
}

const JoinModal: React.FC<JoinModalProps> = ({ isOpen, onClose, setInquiries }) => {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [status, setStatus] = useState<'idle' | 'sending' | 'success'>('idle');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('sending');
    
    const id = Date.now().toString();
    const newInquiry: Inquiry = {
      id,
      userName: formData.name,
      userEmail: formData.email,
      message: formData.message,
      timestamp: Date.now(),
      status: 'pending'
    };

    setTimeout(() => {
      DB.inquiries.add(newInquiry);
      
      const myInquiryIds: string[] = JSON.parse(localStorage.getItem('elitefit_my_inquiries') || '[]');
      localStorage.setItem('elitefit_my_inquiries', JSON.stringify([...myInquiryIds, id]));
      
      setStatus('success');
      setTimeout(() => {
        onClose();
        setStatus('idle');
        setFormData({ name: '', email: '', message: '' });
      }, 2000);
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-6">
      <div className="absolute inset-0 bg-dark-bg/80 backdrop-blur-md" onClick={onClose} />
      <div className="relative w-full max-w-lg bg-slate-900 border border-white/10 rounded-[3rem] shadow-2xl overflow-hidden animate-float">
        <div className="p-8 md:p-12">
          <button onClick={onClose} className="absolute top-8 right-8 text-slate-500 hover:text-white transition-colors">
            <i className="fas fa-times text-xl"></i>
          </button>

          {status === 'success' ? (
            <div className="text-center py-12 animate-fade-in">
              <div className="w-24 h-24 bg-green-500/20 text-green-500 rounded-full flex items-center justify-center mx-auto mb-8 animate-bounce">
                <i className="fas fa-check text-5xl"></i>
              </div>
              <h3 className="text-4xl font-black mb-4 tracking-tighter">REQUEST SENT!</h3>
              <p className="text-slate-400">Our admin team has been notified. You can track your request status in the message center.</p>
            </div>
          ) : (
            <>
              <div className="mb-10">
                <div className="inline-block px-3 py-1 bg-elite-neon/10 text-elite-neon text-[10px] font-black uppercase tracking-widest rounded-lg mb-4">New Admission</div>
                <h3 className="text-4xl font-black mb-2 tracking-tighter">JOIN THE <span className="gradient-text">ELITE</span></h3>
                <p className="text-slate-400">Tell us about your fitness goals and we'll handle the rest.</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">Your Name</label>
                  <input 
                    required
                    type="text" 
                    value={formData.name}
                    onChange={e => setFormData({...formData, name: e.target.value})}
                    className="w-full px-6 py-4 bg-white/5 border border-white/10 rounded-2xl focus:border-elite-neon outline-none transition-all placeholder:text-slate-700"
                    placeholder="E.g. John Doe"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">Email Address</label>
                  <input 
                    required
                    type="email" 
                    value={formData.email}
                    onChange={e => setFormData({...formData, email: e.target.value})}
                    className="w-full px-6 py-4 bg-white/5 border border-white/10 rounded-2xl focus:border-elite-neon outline-none transition-all placeholder:text-slate-700"
                    placeholder="john@example.com"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">Your Message</label>
                  <textarea 
                    required
                    rows={3}
                    value={formData.message}
                    onChange={e => setFormData({...formData, message: e.target.value})}
                    className="w-full px-6 py-4 bg-white/5 border border-white/10 rounded-2xl focus:border-elite-neon outline-none transition-all resize-none placeholder:text-slate-700"
                    placeholder="Why would you like to join our gym?"
                  />
                </div>

                <button 
                  disabled={status === 'sending'}
                  className="w-full py-5 bg-gradient-to-r from-elite-neon to-elite-pink rounded-2xl font-black text-lg shadow-xl hover:scale-[1.02] active:scale-95 transition-all text-white disabled:opacity-50"
                >
                  {status === 'sending' ? (
                    <div className="flex items-center justify-center gap-3">
                      <i className="fas fa-circle-notch animate-spin"></i>
                      <span>TRANSMITTING...</span>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center gap-3">
                      <i className="fas fa-paper-plane"></i>
                      <span>SEND ADMISSION REQUEST</span>
                    </div>
                  )}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default JoinModal;
