
import { UserAccount, WorkoutSuggestion, NutritionPlan, MetabolicHistoryEntry, Notification, Inquiry, MealLogEntry, ScheduleItem } from '../types';

const API_BASE = 'http://localhost:5000/api';

// Transform MongoDB _id to frontend id
const transform = (data: any): any => {
  if (!data) return data;
  if (Array.isArray(data)) return data.map(item => transform(item));
  if (typeof data === 'object') {
    const { _id, ...rest } = data;
    const newItem = { ...rest, id: _id || rest.id };
    // Recursively handle nested objects if necessary, though usually top-level ID is enough
    return newItem;
  }
  return data;
};

// Fallback "LocalDB" to use if fetch fails
const LocalDB = {
  get: (key: string) => JSON.parse(localStorage.getItem(`elitefit_${key}`) || '[]'),
  save: (key: string, data: any) => localStorage.setItem(`elitefit_${key}`, JSON.stringify(data)),
  add: (key: string, item: any) => {
    const current = LocalDB.get(key);
    const newItem = { ...item, id: item.id || Date.now().toString() };
    LocalDB.save(key, [...current, newItem]);
    return newItem;
  }
};

const fetchAPI = async (endpoint: string, options?: RequestInit) => {
  try {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers: { 'Content-Type': 'application/json', ...options?.headers },
    });
    
    if (!response.ok) {
       const errorText = await response.text();
       throw new Error(`API Error ${response.status}: ${errorText}`);
    }
    
    const data = await response.json();
    return transform(data);
  } catch (err) {
    console.warn(`Backend connection failed for ${endpoint}. Using local fallback.`, err);
    
    const parts = endpoint.split('/').filter(Boolean);
    const key = parts[0]; 
    const id = parts[1];
    
    if (!options || options.method === 'GET') {
      const data = LocalDB.get(key);
      if (id) {
        if (key === 'users') return data.find((u: any) => u.email === id || u.id === id) || null;
        return data.filter((item: any) => item.userId === id);
      }
      return data;
    }
    
    if (options.method === 'POST') {
      const body = JSON.parse(options.body as string);
      if (key === 'users') {
        const users = LocalDB.get('users');
        const existingIndex = users.findIndex((u: any) => u.email === body.email);
        if (existingIndex !== -1) {
          const updatedUsers = [...users];
          updatedUsers[existingIndex] = { ...updatedUsers[existingIndex], ...body };
          LocalDB.save('users', updatedUsers);
          return transform(updatedUsers[existingIndex]);
        }
      }
      return transform(LocalDB.add(key, body));
    }

    if (options.method === 'PATCH') {
      const body = JSON.parse(options.body as string);
      const data = LocalDB.get(key);
      const updated = data.map((item: any) => (item.id === id) ? { ...item, ...body } : item);
      LocalDB.save(key, updated);
      return transform(updated.find((item: any) => item.id === id));
    }

    if (options.method === 'DELETE') {
      if (id) {
        const data = LocalDB.get(key);
        LocalDB.save(key, data.filter((item: any) => item.id !== id));
      }
      return { success: true };
    }

    return options?.method === 'GET' ? [] : {};
  }
};

export const DB = {
  users: {
    getAll: () => fetchAPI('/users'),
    saveUser: (user: Partial<UserAccount>) => fetchAPI('/users', { method: 'POST', body: JSON.stringify(user) }),
    getByEmail: async (email: string) => {
      // Direct call to specific endpoint if backend supported, otherwise filter
      const users: UserAccount[] = await fetchAPI('/users');
      return (users || []).find(u => u.email === email) || null;
    }
  },

  workouts: {
    getAll: () => fetchAPI('/workouts'),
    getByUser: (userId: string) => fetchAPI(`/workouts/${userId}`),
    add: (plan: WorkoutSuggestion) => fetchAPI('/workouts', { method: 'POST', body: JSON.stringify(plan) })
  },

  nutrition: {
    getAll: () => fetchAPI('/nutrition'),
    getByUser: (userId: string) => fetchAPI(`/nutrition/${userId}`),
    add: (plan: NutritionPlan) => fetchAPI('/nutrition', { method: 'POST', body: JSON.stringify(plan) })
  },

  metabolic: {
    getAll: () => fetchAPI('/metabolic'),
    getByUser: (userId: string) => fetchAPI(`/metabolic/${userId}`),
    add: (log: MetabolicHistoryEntry) => fetchAPI('/metabolic', { method: 'POST', body: JSON.stringify(log) })
  },

  meals: {
    getAll: () => fetchAPI('/meals'),
    getByUser: (userId: string) => fetchAPI(`/meals/${userId}`),
    add: (meal: MealLogEntry) => fetchAPI('/meals', { method: 'POST', body: JSON.stringify(meal) }),
    remove: (id: string) => fetchAPI(`/meals/${id}`, { method: 'DELETE' })
  },

  inquiries: {
    getAll: () => fetchAPI('/inquiries'),
    add: (inq: Inquiry) => fetchAPI('/inquiries', { method: 'POST', body: JSON.stringify(inq) }),
    update: (id: string, updates: Partial<Inquiry>) => fetchAPI(`/inquiries/${id}`, { method: 'PATCH', body: JSON.stringify(updates) })
  },

  schedule: {
    get: () => fetchAPI('/schedule'),
    save: (items: ScheduleItem[]) => fetchAPI('/schedule', { method: 'POST', body: JSON.stringify(items) }),
  }
};
