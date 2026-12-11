export type Lang = 'mn' | 'en';
export type Unit = 'g' | 'pcs' | 'cup' | 'ml';

export interface Habit { id: string; name: string; archived?: boolean }
export interface Med { id: string; name: string; dose?: string; archived?: boolean }
export interface FoodItem {
  id: string;
  name: string;      // display name (mn)
  nameEn?: string;
  kcalPer100g: number;
  gramsPerPcs?: number;
  gramsPerCup?: number;
  custom?: boolean;
}
export interface Theme { bg: string; surface: string; text: string; muted: string; accent: string }

export interface Settings {
  habits: Habit[];
  meds: Med[];
  foods: FoodItem[];      // user-added foods only
  exercises: string[];    // exercise name suggestions
  theme: Theme;
  lang: Lang;
  kcalGoal?: number;
}

export interface Exercise { name: string; sets?: number; reps?: number; weightKg?: number; minutes?: number }
export interface FoodLog { id: string; foodId?: string; name: string; amount: number; unit: Unit; grams: number; kcal: number }

export interface DayEntry {
  rating?: number | null;
  journal?: string;
  habits?: Record<string, boolean>;
  health?: { sleepHours?: number; meds?: Record<string, boolean>; note?: string };
  gym?: { minutes?: number; exercises?: Exercise[] };
  food?: FoodLog[];
  work?: { hours?: number; note?: string };
  study?: { hours?: number; subject?: string; note?: string };
}
