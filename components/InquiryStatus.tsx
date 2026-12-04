
import React from 'react';
import { Inquiry } from '../types';

interface InquiryStatusProps {
  isOpen: boolean;
  onClose: () => void;
  inquiries: Inquiry[];
}

const InquiryStatus: React.FC<InquiryStatusProps> = ({ isOpen, onClose, inquiries }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-end p-6 md:p-12">
      <div className="absolute inset-0 bg-dark-bg/60 backdrop-blur-sm" onClick={onClose} />
      
      <div className="relative w-full max-w-md h-full max-h-[80vh] bg-slate-900 border border-white/10 rounded-[3rem] shadow-2xl flex flex-col overflow-hidden animate-slide-in">
        <div className="p-8 border-b border-white/5 flex justify-between items-center">
          <div>
            <h3 className="text-2xl font-black text-white">MY REQUESTS</h3>
            <p className="text-xs font-bold text-elite-neon uppercase tracking-widest mt-1">Admission Status</p>
          </div>
          <button onClick={onClose} className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors">
            <i className="fas fa-times"></i>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-8 space-y-6">
          {inquiries.length === 0 ? (
            <div className="text-center py-20">
              <i className="fas fa-paper-plane text-4xl text-slate-700 mb-4"></i>
              <p className="text-slate-500 font-bold uppercase tracking-tighter">No sent requests</p>
            </div>
          ) : (
            [...inquiries].reverse().map(inq => (
              <div key={inq.id} className="p-6 bg-white/5 rounded-3xl border border-white/5 space-y-4">
                <div className="flex justify-between items-start">
                  <span className="text-[10px] font-black text-slate-500 uppercase">{new Date(inq.timestamp).toLocaleDateString()}</span>
                  <span className={`px-2 py-1 rounded-md text-[9px] font-black uppercase ${inq.status === 'replied' ? 'bg-green-500 text-white' : 'bg-elite-neon text-white animate-pulse'}`}>
                    {inq.status}
                  </span>
                </div>
                
                <p className="text-slate-300 text-sm italic">"{inq.message}"</p>

                {inq.reply && (
                  <div className="p-4 bg-elite-neon/10 rounded-2xl border border-elite-neon/20 animate-fade-in">
                    <p className="text-[10px] font-black text-elite-neon uppercase mb-2 flex items-center gap-2">
                      <i className="fas fa-robot"></i>
                      Admin Response
                    </p>
                    <p className="text-white text-sm leading-relaxed">{inq.reply}</p>
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        <div className="p-8 bg-slate-950/50 text-center">
          <p className="text-xs text-slate-500 font-medium">Responses are typically sent within 24 hours.</p>
        </div>
      </div>
    </div>
  );
};

export default InquiryStatus;
