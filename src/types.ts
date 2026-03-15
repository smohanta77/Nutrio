export interface UserProfile {
  name: string;
  age: number;
  weight: number; // kg
  height: number; // cm
  gender: 'male' | 'female';
  activityLevel: 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
  goal: 'lose' | 'extreme_lose' | 'maintain' | 'gain';
  proteinGoal: number; // grams
}

export interface FoodEntry {
  id: string;
  date: string; // YYYY-MM-DD
  foodName: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  timestamp: number;
  category?: string;
}
