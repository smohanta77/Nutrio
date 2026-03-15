import { UserProfile } from '../types';

export function calculateTDEE(profile: UserProfile): number {
  // Mifflin-St Jeor Equation
  let bmr = 10 * profile.weight + 6.25 * profile.height - 5 * profile.age;
  bmr += profile.gender === 'male' ? 5 : -161;

  const activityMultipliers = {
    sedentary: 1.2,
    light: 1.375,
    moderate: 1.55,
    active: 1.725,
    very_active: 1.9,
  };

  const tdee = bmr * activityMultipliers[profile.activityLevel];

  if (profile.goal === 'extreme_lose') return Math.round(tdee - 1000);
  if (profile.goal === 'lose') return Math.round(tdee - 500);
  if (profile.goal === 'gain') return Math.round(tdee + 500);
  return Math.round(tdee);
}

export function calculateProteinGoal(profile: UserProfile): number {
  let multiplier = 0.8; // base sedentary

  switch (profile.activityLevel) {
    case 'light': multiplier = 1.2; break;
    case 'moderate': multiplier = 1.5; break;
    case 'active': multiplier = 1.8; break;
    case 'very_active': multiplier = 2.0; break;
    default: multiplier = 0.8;
  }

  if (profile.goal === 'lose' || profile.goal === 'extreme_lose') {
    multiplier += 0.2; // Extra protein to preserve muscle mass during deficit
  } else if (profile.goal === 'gain') {
    multiplier += 0.2; // Extra protein for muscle building
  }

  // Cap multiplier at reasonable limits (e.g., 2.5g/kg)
  multiplier = Math.min(multiplier, 2.5);

  return Math.round(profile.weight * multiplier);
}

export function getTodayDateString(): string {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
