
export interface NavItem {
  label: string;
  href: string;
}

export interface Trainer {
  name: string;
  role: string;
  image: string;
  bio: string;
  socials: {
    instagram?: string;
    linkedin?: string;
  };
}

export interface Service {
  title: string;
  description: string;
  image: string;
  icon: string;
}

export interface PricingPlan {
  name: string;
  price: string;
  features: string[];
  isPopular?: boolean;
}

export interface WorkoutSuggestion {
  id?: string;
  userId?: string;
  timestamp?: number;
  title: string;
  exercises: {
    name: string;
    sets: string;
    reps: string;
    notes?: string;
  }[];
  tips: string[];
  meta?: {
    goal: string;
    split: string;
    intensity: string;
    duration: string;
  };
}

export interface NutritionPlan {
  id?: string;
  userId?: string;
  timestamp?: number;
  title: string;
  meals: {
    name: string;
    time: string;
    ingredients: string[];
    macros: { protein: string; carbs: string; fats: string; calories: string };
  }[];
  advice: string[];
  meta?: {
    goal: string;
    diet: string;
    calories: string;
    mealStyle: string;
  };
}

// Added NutritionGoals to fix import error in NutritionCoach.tsx
export interface NutritionGoals {
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  fiber: number;
}

export interface NutritionalAnalysis {
  foodName: string;
  calories: number;
  macros: {
    protein: number;
    carbs: number;
    fats: number;
    fiber: number;
  };
  micros: {
    name: string;
    amount: string;
    benefit: string;
  }[];
  healthScore: number;
  verdict: string;
}

export interface MetabolicHistoryEntry extends NutritionalAnalysis {
  id: string;
  userId?: string;
  timestamp: number;
}

export interface MealLogEntry extends NutritionalAnalysis {
  id: string;
  userId?: string;
  timestamp: number;
  weightGrams: number;
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  isAdmin: boolean;
  membershipLevel: 'Basic' | 'Pro' | 'Elite';
  membershipExpiry: number; // timestamp
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  timestamp: number;
  read: boolean;
  type: 'membership' | 'system' | 'warning';
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface SupplementAnalysis {
  productName: string;
  ingredients: string[];
  warnings: string[];
  rating: string;
  aiVerdict: string;
  sources?: GroundingSource[];
}

export interface ScheduleItem {
  id: string;
  day: string;
  time: string;
  className: string;
  trainer: string;
  intensity: 'Low' | 'Medium' | 'High';
}

export interface Inquiry {
  id: string;
  userName: string;
  userEmail: string;
  message: string;
  timestamp: number;
  status: 'pending' | 'replied';
  reply?: string;
}
