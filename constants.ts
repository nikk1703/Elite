
import { NavItem, Trainer, Service, PricingPlan, ScheduleItem } from './types';

export const NAV_ITEMS: NavItem[] = [
  { label: 'Home', href: '#home' },
  { label: 'Schedule', href: '#schedule' },
  { label: 'AI Planner', href: '#ai-planner' },
  { label: 'Nutrition', href: '#nutrition-coach' },
  { label: 'Scanner', href: '#supplement-scanner' },
  { label: 'Metabolic', href: '#metabolic-log' },
  { label: 'BMI', href: '#bmi-calculator' },
];

export const INITIAL_SCHEDULE: ScheduleItem[] = [
  { id: '1', day: 'Monday', time: '07:00 AM', className: 'Morning HIIT', trainer: 'Mike Johnson', intensity: 'High' },
  { id: '2', day: 'Monday', time: '10:00 AM', className: 'Zen Yoga', trainer: 'Sarah Wilson', intensity: 'Low' },
  { id: '3', day: 'Tuesday', time: '05:00 PM', className: 'Power Lifting', trainer: 'Mike Johnson', intensity: 'High' },
  { id: '4', day: 'Wednesday', time: '09:00 AM', className: 'Boxing Basics', trainer: 'David Chen', intensity: 'Medium' },
  { id: '5', day: 'Thursday', time: '06:00 PM', className: 'Core Blast', trainer: 'Sarah Wilson', intensity: 'Medium' },
];

export const SERVICES: Service[] = [
  {
    title: 'Personal Training',
    description: 'One-on-one sessions with expert trainers for personalized attention and faster results.',
    image: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&q=80&w=800',
    icon: 'fa-dumbbell'
  },
  {
    title: 'Group Classes',
    description: 'Dynamic group workouts including yoga, spin, HIIT, and more in our premium studios.',
    image: 'https://images.unsplash.com/photo-1571902251103-d719a71a535e?auto=format&fit=crop&q=80&w=800',
    icon: 'fa-users'
  },
  {
    title: 'Nutrition Planning',
    description: 'Customized meal plans and nutritional guidance to complement your fitness routine.',
    image: 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&q=80&w=800',
    icon: 'fa-apple-whole'
  }
];

export const PRICING_PLANS: PricingPlan[] = [
  {
    name: 'BASIC',
    price: '$49',
    features: ['Access to all equipment', 'Free fitness assessment', 'Locker room access', 'Basic amenities']
  },
  {
    name: 'PRO',
    price: '$79',
    features: ['All Basic features', 'Group classes included', '2 Personal training sessions', 'Premium amenities', '24/7 access'],
    isPopular: true
  },
  {
    name: 'ELITE',
    price: '$129',
    features: ['All Pro features', 'Unlimited personal training', 'Nutrition planning', 'VIP locker', 'Priority booking', 'Guest passes']
  }
];

export const TRAINERS: Trainer[] = [
  {
    name: 'Mike Johnson',
    role: 'Strength & Conditioning',
    image: 'https://images.unsplash.com/photo-1567013127542-490d757e51fe?auto=format&fit=crop&q=80&w=400',
    bio: '10+ years experience in competitive athletics and personal training.',
    socials: { instagram: '#', linkedin: '#' }
  },
  {
    name: 'Sarah Wilson',
    role: 'Yoga & Flexibility',
    image: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&q=80&w=400',
    bio: 'Certified yoga instructor with expertise in holistic wellness practices.',
    socials: { instagram: '#', linkedin: '#' }
  },
  {
    name: 'David Chen',
    role: 'Combat Sports',
    image: 'https://images.unsplash.com/photo-1549476464-37392f71752a?auto=format&fit=crop&q=80&w=400',
    bio: 'Former competitive fighter with expertise in boxing and MMA techniques.',
    socials: { instagram: '#', linkedin: '#' }
  },
  {
    name: 'Emily Rodriguez',
    role: 'Nutrition & Wellness',
    image: 'https://images.unsplash.com/photo-1594381898411-846e7d193883?auto=format&fit=crop&q=80&w=400',
    bio: 'Registered dietitian specializing in sports nutrition and weight management.',
    socials: { instagram: '#', linkedin: '#' }
  }
];
