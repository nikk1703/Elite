
import React, { useState } from 'react';

const Contact: React.FC = () => {
  return (
    <section id="contact" className="py-32 bg-[#0b1121]">
      <div className="container mx-auto px-6 text-center">
        <h2 className="text-5xl font-black mb-16 uppercase tracking-tighter">REACH THE <span className="text-elite-neon">ELITEFIT TEAM</span></h2>
        
        <div className="max-w-4xl mx-auto bg-slate-900/50 border border-white/5 rounded-[3rem] p-12 md:p-16">
           <form className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                 <input 
                  type="text" placeholder="Full Name"
                  className="w-full bg-[#0b1121] border border-white/5 rounded-2xl px-8 py-5 outline-none focus:border-elite-neon font-bold"
                 />
                 <input 
                  type="email" placeholder="Email Address"
                  className="w-full bg-[#0b1121] border border-white/5 rounded-2xl px-8 py-5 outline-none focus:border-elite-neon font-bold"
                 />
              </div>
              <textarea 
                rows={6} placeholder="Describe your objective..."
                className="w-full bg-[#0b1121] border border-white/5 rounded-2xl px-8 py-5 outline-none focus:border-elite-neon font-bold resize-none"
              />
              <button className="w-full py-6 bg-white text-dark-bg font-black rounded-2xl shadow-xl hover:bg-slate-200 transition-all text-sm uppercase tracking-[0.2em]">
                 Send Inquiry
              </button>
           </form>
        </div>
      </div>
    </section>
  );
};

export default Contact;
