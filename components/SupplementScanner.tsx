
import React, { useState, useRef } from 'react';
import { analyzeSupplementLabel, searchSupplementInfo } from '../services/geminiService';
import { SupplementAnalysis } from '../types';

const SupplementScanner: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'scan' | 'search'>('scan');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SupplementAnalysis | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setLoading(true);
    setResult(null);

    const reader = new FileReader();
    reader.onload = async (e) => {
      const base64 = (e.target?.result as string).split(',')[1];
      try {
        const analysis = await analyzeSupplementLabel(base64);
        setResult(analysis);
      } catch (err) {
        console.error("Analysis failed:", err);
      } finally {
        setLoading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setLoading(true);
    setResult(null);
    try {
      const info = await searchSupplementInfo(searchQuery);
      setResult(info);
    } catch (err) {
      console.error("Search failed:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="supplement-scanner" className="py-32 bg-[#0b1121]">
      <div className="container mx-auto px-6 text-center">
        <span className="text-elite-neon text-[10px] font-black uppercase tracking-[0.3em] mb-4 block">AI Science Lab</span>
        <h2 className="text-6xl font-black mb-16 uppercase tracking-tighter">SUPPLEMENT <span className="text-elite-neon">SCANNER</span></h2>

        <div className="max-w-5xl mx-auto bg-slate-900/30 border border-white/5 rounded-[3rem] overflow-hidden shadow-2xl">
          <div className="flex border-b border-white/5">
            <button 
              onClick={() => { setActiveTab('scan'); setResult(null); }}
              className={`flex-1 py-6 text-xs font-black uppercase tracking-widest flex items-center justify-center gap-3 transition-all ${activeTab === 'scan' ? 'bg-white/5 text-elite-neon border-b-2 border-elite-neon' : 'text-slate-500 hover:text-white'}`}
            >
              <i className="fas fa-camera"></i>
              Scan / Upload
            </button>
            <button 
              onClick={() => { setActiveTab('search'); setResult(null); }}
              className={`flex-1 py-6 text-xs font-black uppercase tracking-widest flex items-center justify-center gap-3 transition-all ${activeTab === 'search' ? 'bg-white/5 text-elite-neon border-b-2 border-elite-neon' : 'text-slate-500 hover:text-white'}`}
            >
              <i className="fas fa-database"></i>
              Search Database
            </button>
          </div>

          <div className="p-10 md:p-20">
            {activeTab === 'scan' ? (
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="max-w-md mx-auto aspect-video border-2 border-dashed border-white/5 rounded-[2.5rem] flex flex-col items-center justify-center gap-6 group hover:border-elite-neon/30 hover:bg-white/[0.02] transition-all cursor-pointer relative overflow-hidden"
              >
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  className="hidden" 
                  accept="image/*" 
                  onChange={handleFileUpload}
                />
                {loading ? (
                  <div className="flex flex-col items-center gap-4">
                    <i className="fas fa-circle-notch animate-spin text-4xl text-elite-neon"></i>
                    <p className="text-xs font-black uppercase tracking-widest text-slate-500">Processing Biology...</p>
                  </div>
                ) : (
                  <>
                    <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center text-slate-500 group-hover:text-elite-neon transition-colors">
                      <i className="fas fa-camera text-2xl"></i>
                    </div>
                    <div className="text-center">
                      <h3 className="text-2xl font-black mb-2">Capture Label</h3>
                      <p className="text-sm text-slate-500">Upload a photo of ingredients or barcode.</p>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <form onSubmit={handleSearch} className="max-w-xl mx-auto space-y-6">
                <div className="relative">
                  <input 
                    type="text" 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search e.g. 'Optimum Nutrition Gold Standard Whey'"
                    className="w-full bg-[#0b1121] border border-white/5 rounded-2xl px-10 py-6 text-lg font-bold outline-none focus:border-elite-neon transition-all"
                  />
                  <button 
                    disabled={loading}
                    type="submit" 
                    className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-elite-neon text-dark-bg rounded-xl flex items-center justify-center hover:scale-105 transition-transform"
                  >
                    {loading ? <i className="fas fa-circle-notch animate-spin"></i> : <i className="fas fa-search"></i>}
                  </button>
                </div>
                <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Powered by EliteFit AI Knowledge Base</p>
              </form>
            )}

            {result && (
              <div className="mt-16 text-left animate-fade-in max-w-4xl mx-auto grid md:grid-cols-2 gap-10">
                <div className="space-y-8">
                  <div>
                    <span className="text-xs font-black text-elite-neon uppercase tracking-widest mb-2 block">Product Identity</span>
                    <h3 className="text-3xl font-black">{result.productName}</h3>
                  </div>

                  {result.ingredients.length > 0 && (
                    <div className="p-8 bg-white/5 rounded-3xl border border-white/5">
                      <div className="flex justify-between items-center mb-6">
                        <span className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Ingredients Detected</span>
                        <span className="px-3 py-1 bg-elite-neon/10 text-elite-neon text-[10px] font-black rounded-lg">High Performance</span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {result.ingredients.map((ing, i) => (
                          <span key={i} className="px-4 py-2 bg-white/5 rounded-xl text-xs font-bold text-slate-300 border border-white/5">{ing}</span>
                        ))}
                      </div>
                    </div>
                  )}

                  {result.warnings.length > 0 && (
                    <div className="p-8 bg-red-500/5 rounded-3xl border border-red-500/10">
                      <span className="text-[10px] font-black uppercase text-red-500 tracking-widest mb-4 block">Biological Warnings</span>
                      <ul className="space-y-3">
                        {result.warnings.map((warn, i) => (
                          <li key={i} className="text-xs text-slate-400 flex items-start gap-3">
                            <i className="fas fa-circle-exclamation text-red-500 mt-0.5"></i>
                            {warn}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {result.sources && result.sources.length > 0 && (
                    <div className="p-8 bg-blue-500/5 rounded-3xl border border-blue-500/10">
                      <span className="text-[10px] font-black uppercase text-elite-blue tracking-widest mb-4 block">Information Sources</span>
                      <ul className="space-y-2">
                        {result.sources.map((source, i) => (
                          <li key={i} className="text-xs">
                            <a 
                              href={source.uri} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="text-slate-400 hover:text-elite-blue transition-colors flex items-center gap-2"
                            >
                              <i className="fas fa-external-link-alt text-[10px]"></i>
                              {source.title}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                <div className="space-y-8">
                  <div className="p-10 bg-slate-900/50 rounded-[2.5rem] border border-white/5 flex flex-col items-center justify-center text-center">
                    <div className="relative mb-6">
                      <div className="absolute inset-0 bg-elite-neon/20 blur-2xl rounded-full"></div>
                      <div className="relative text-7xl font-black text-elite-neon">{result.rating}</div>
                    </div>
                    <span className="text-xs font-black uppercase tracking-[0.3em] text-slate-500">Bio-Efficiency Rating</span>
                  </div>

                  <div className="p-8 bg-white/5 rounded-3xl border border-white/10 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:scale-110 transition-transform">
                      <i className="fas fa-brain text-6xl"></i>
                    </div>
                    <span className="text-[10px] font-black uppercase text-white tracking-widest mb-4 block">AI Science Verdict</span>
                    <div className="text-sm text-slate-300 leading-relaxed italic whitespace-pre-wrap">
                      "{result.aiVerdict}"
                    </div>
                  </div>

                  <button 
                    onClick={() => setResult(null)}
                    className="w-full py-5 border border-white/10 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-white hover:bg-white/5 transition-all"
                  >
                    Discard Analysis
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default SupplementScanner;
