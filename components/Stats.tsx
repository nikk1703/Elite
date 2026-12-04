
import React, { useEffect, useState, useRef } from 'react';

const StatCard: React.FC<{ target: number; label: string; suffix?: string }> = ({ target, label, suffix = '' }) => {
  const [count, setCount] = useState(0);
  const elementRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setIsVisible(true);
    }, { threshold: 0.5 });

    if (elementRef.current) observer.observe(elementRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isVisible) return;
    let start = 0;
    const duration = 2000;
    const increment = target / (duration / 16);
    
    const timer = setInterval(() => {
      start += increment;
      if (start >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 16);

    return () => clearInterval(timer);
  }, [isVisible, target]);

  return (
    <div ref={elementRef} className="neon-border p-8 text-center group">
      <div className="text-5xl font-black gradient-text mb-2 tracking-tighter">
        {count}{suffix}
      </div>
      <p className="text-slate-400 font-bold uppercase tracking-widest text-sm group-hover:text-elite-neon transition-colors">
        {label}
      </p>
    </div>
  );
};

const Stats: React.FC = () => {
  return (
    <section className="py-24 bg-gradient-to-r from-blue-900/30 via-slate-900 to-pink-900/30">
      <div className="container mx-auto px-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
          <StatCard target={2500} label="Active Members" suffix="+" />
          <StatCard target={25} label="Expert Trainers" />
          <StatCard target={50} label="Weekly Classes" suffix="+" />
          <StatCard target={98} label="Success Rate" suffix="%" />
        </div>
      </div>
    </section>
  );
};

export default Stats;
