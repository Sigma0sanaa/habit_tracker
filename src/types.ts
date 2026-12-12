export type Lang = 'mn' | 'en';
export type Unit = 'g' | 'pcs' | 'cup' | 'ml';

export interface Habit { id: string; name: string; archived?: boolean }
export interface Med { id: string; name: string; dose?: string; archived?: boolean }
export interface FoodItem {
  id: string;
  name: string;      // display name (mn)
  nameEn?: string;
  kcalPer100g: number;
  proteinPer100g?: number; // missing when the user did not enter it
  gramsPerPcs?: number;
  gramsPerCup?: number;
  custom?: boolean;
}
export interface Theme { bg: string; surface: string; text: string; muted: string; accent: string }

/** Things the dashboard can track; the user picks which ones appear in the top bar. */
export type CatId = 'health' | 'sleep' | 'water' | 'gym' | 'food' | 'habits' | 'work' | 'study' | 'mood';

export interface Goals { waterMl: number; sleepH: number; gymMin: number; workH: number; studyH: number }

/** The helper pet: which animal, and its body color as #rrggbb. */
export type AnimalId = 'bunny' | 'mystic' | 'fox' | 'star' | 'dog';
export interface Pet { animal: AnimalId; color: string }

/** What the person agreed to, and when. Ages 16-17 state that a parent or guardian agreed. */
export interface Consent { version: string; at: number; age: '18+' | '16-17' }

export interface Settings {
  habits: Habit[];
  meds: Med[];
  foods: FoodItem[];      // user-added foods only
  exercises: string[];    // user-added names; may also hold old defaults (see customExercises)
  theme: Theme;
  lang: Lang;
  kcalGoal?: number;
  dashboard?: CatId[];    // categories shown on the home screen, in order
  goals?: Goals;
  buddy?: boolean;        // show the helper pet on the home screen (default on)
  pet?: Pet;
  consent?: Consent;      // missing until the privacy policy is accepted
  reminderHours?: number; // phone reminder after this many hours without an entry
}

export interface Exercise { name: string; sets?: number; reps?: number; weightKg?: number; minutes?: number }
export interface FoodLog { id: string; foodId?: string; name: string; amount: number; unit: Unit; grams: number; kcal: number; protein?: number; at?: string }
export interface WaterLog { at: string; ml: number } // at = "HH:MM"

export interface DayEntry {
  rating?: number | null;
  journal?: string;
  habits?: Record<string, boolean>;
  health?: { sleepHours?: number; meds?: Record<string, boolean>; note?: string };
  gym?: { minutes?: number; exercises?: Exercise[] };
  food?: FoodLog[];
  water?: { ml?: number; log?: WaterLog[] };
  work?: { hours?: number; note?: string };
  study?: { hours?: number; subject?: string; note?: string };
}
