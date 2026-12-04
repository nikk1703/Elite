
import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Services from './components/Services';
import Schedule from './components/Schedule';
import Trainers from './components/Trainers';
import Pricing from './components/Pricing';
import FitnessAssistant from './components/FitnessAssistant';
import NutritionCoach from './components/NutritionCoach';
import SupplementScanner from './components/SupplementScanner';
import MetabolicLog from './components/MetabolicLog';
import MealTracker from './components/MealTracker';
import BMICalculator from './components/BMICalculator';
import UserDashboard from './components/UserDashboard';
import Contact from './components/Contact';
import Footer from './components/Footer';
import AdminDashboard from './components/AdminDashboard';
import JoinModal from './components/JoinModal';
import InquiryStatus from './components/InquiryStatus';
import Auth from './components/Auth';
import FeatureGuard from './components/FeatureGuard';
import { INITIAL_SCHEDULE } from './constants';
import { ScheduleItem, Inquiry, UserAccount } from './types';
import { DB } from './services/storageService';

const App: React.FC = () => {
  const [scrolled, setScrolled] = useState(false);
  const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);
  const [isStatusOpen, setIsStatusOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  
  const [user, setUser] = useState<UserAccount | null>(() => {
    const saved = localStorage.getItem('elitefit_auth');
    return saved ? JSON.parse(saved) : null;
  });

  const [schedule, setSchedule] = useState<ScheduleItem[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);

  const loadAllData = async () => {
    try {
      const [dbSchedule, dbInquiries] = await Promise.all([
        DB.schedule.get(),
        DB.inquiries.getAll()
      ]);
      setSchedule(dbSchedule.length > 0 ? dbSchedule : INITIAL_SCHEDULE);
      setInquiries(dbInquiries);
    } catch (err) {
      console.error("Failed to fetch initial data", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (user) {
      localStorage.setItem('elitefit_auth', JSON.stringify(user));
    } else {
      localStorage.removeItem('elitefit_auth');
    }
  }, [user]);

  if (loading) {
    return <div className="min-h-screen bg-dark-bg flex items-center justify-center">
      <i className="fas fa-circle-notch animate-spin text-4xl text-elite-neon"></i>
    </div>;
  }

  const handleLogout = () => setUser(null);

  if (isAuthOpen && !user) {
    return (
      <div className="relative">
        <button onClick={() => setIsAuthOpen(false)} className="absolute top-10 left-10 z-[120] text-slate-500 hover:text-white flex items-center gap-2 font-black uppercase tracking-widest text-xs p-4">
          <i className="fas fa-arrow-left"></i> Back to Home
        </button>
        <Auth onLogin={(u: UserAccount) => { setUser(u); setIsAuthOpen(false); }} />
      </div>
    );
  }

  if (user?.isAdmin) {
    return (
      <div className="min-h-screen bg-[#0b1121] text-white font-sans selection:bg-elite-neon">
        <AdminDashboard schedule={schedule} setSchedule={setSchedule} inquiries={inquiries} setInquiries={setInquiries} onExit={handleLogout} />
      </div>
    );
  }

  const myInquiryIds: string[] = JSON.parse(localStorage.getItem('elitefit_my_inquiries') || '[]');
  const myInquiries = inquiries.filter((inq: Inquiry) => myInquiryIds.includes(inq.id) || (user && inq.userEmail === user.email));
  const unreadReplies = myInquiries.some((inq: Inquiry) => inq.status === 'replied' && !inq.reply?.includes('[seen]'));

  return (
    <div className="min-h-screen bg-[#0b1121] font-sans relative">
      <Navbar scrolled={scrolled} onJoinClick={() => setIsJoinModalOpen(true)} onStatusClick={() => setIsStatusOpen(true)} hasNotifications={unreadReplies} username={user?.name} onLogout={handleLogout} onLoginClick={() => setIsAuthOpen(true)} />
      
      <main>
        <Hero onJoinClick={() => setIsJoinModalOpen(true)} />
        {user ? <UserDashboard /> : (
          <div className="py-24 text-center bg-[#0b1121] border-y border-white/5">
            <h2 className="text-3xl font-black mb-4 uppercase">Member Access Required</h2>
            <button onClick={() => setIsAuthOpen(true)} className="px-10 py-4 bg-elite-neon text-dark-bg font-black rounded-2xl uppercase tracking-widest text-xs hover:scale-105 transition-all">
              Login to Dashboard
            </button>
          </div>
        )}
        <Services />
        <Schedule schedule={schedule} />
        <Trainers />
        <Pricing onJoinClick={() => setIsJoinModalOpen(true)} />

        <div id="ai-lab" className="pt-32 pb-10 text-center">
           <h2 className="text-6xl font-black mb-6 uppercase">THE AI <span className="gradient-text">LAB</span></h2>
           <p className="text-slate-500 max-w-2xl mx-auto px-6">Access restricted generative models for advanced physiological optimization.</p>
        </div>

        <div className="container mx-auto px-6 space-y-20 pb-32">
          <FeatureGuard user={user} onLoginClick={() => setIsAuthOpen(true)} featureName="AI Workout Planner"><FitnessAssistant /></FeatureGuard>
          <FeatureGuard user={user} onLoginClick={() => setIsAuthOpen(true)} featureName="Biometric Analysis"><BMICalculator /></FeatureGuard>
          <FeatureGuard user={user} onLoginClick={() => setIsAuthOpen(true)} featureName="AI Nutrition Coach"><NutritionCoach /></FeatureGuard>
          <FeatureGuard user={user} onLoginClick={() => setIsAuthOpen(true)} featureName="Daily Meal Tracking"><MealTracker /></FeatureGuard>
          <FeatureGuard user={user} onLoginClick={() => setIsAuthOpen(true)} featureName="Metabolic Logging"><MetabolicLog /></FeatureGuard>
          <FeatureGuard user={user} onLoginClick={() => setIsAuthOpen(true)} featureName="Supplement Scanning"><SupplementScanner /></FeatureGuard>
        </div>
        <Contact />
      </main>
      <Footer onAdminClick={() => setIsAuthOpen(true)} />
      <JoinModal isOpen={isJoinModalOpen} onClose={() => setIsJoinModalOpen(false)} setInquiries={setInquiries} setMyInquiryIds={() => {}} />
      <InquiryStatus isOpen={isStatusOpen} onClose={() => setIsStatusOpen(false)} inquiries={myInquiries} />
      
      <button onClick={() => setIsStatusOpen(true)} className="fixed bottom-10 right-10 z-[70] w-14 h-14 bg-gradient-to-tr from-elite-neon to-elite-pink rounded-full shadow-2xl flex items-center justify-center hover:scale-110 transition-transform group">
        <i className="fas fa-comment-dots text-white text-xl"></i>
        {unreadReplies && <span className="absolute -top-1 -right-1 w-4 h-4 bg-white rounded-full border-2 border-elite-pink flex items-center justify-center"><span className="w-1.5 h-1.5 bg-elite-pink rounded-full animate-ping"></span></span>}
      </button>
    </div>
  );
};

export default App;
