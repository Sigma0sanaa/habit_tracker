export type MuscleId =
  | 'chest' | 'back' | 'shoulders' | 'biceps' | 'triceps' | 'forearms'
  | 'legs' | 'glutes' | 'calves' | 'core' | 'cardio' | 'stretch';

/** Built-in exercises by the muscle they mainly train. Each name appears in exactly one group. */
export const EXERCISES: Record<MuscleId, string[]> = {
  chest: [
    'Bench press', 'Incline bench press', 'Decline bench press', 'Dumbbell bench press', 'Incline dumbbell press',
    'Chest press machine', 'Dumbbell fly', 'Cable crossover', 'Pec deck', 'Push-up', 'Incline push-up', 'Chest dip', 'Dumbbell pullover',
  ],
  back: [
    'Deadlift', 'Pull-up', 'Chin-up', 'Assisted pull-up', 'Lat pulldown', 'Close-grip pulldown', 'Barbell row', 'Dumbbell row',
    'Seated cable row', 'T-bar row', 'Machine row', 'Inverted row', 'Straight-arm pulldown', 'Back extension', 'Good morning', 'Superman',
  ],
  shoulders: [
    'Shoulder press', 'Overhead barbell press', 'Arnold press', 'Machine shoulder press', 'Lateral raise', 'Cable lateral raise',
    'Front raise', 'Rear delt fly', 'Reverse pec deck', 'Face pull', 'Upright row', 'Shrug', 'Pike push-up',
  ],
  biceps: [
    'Biceps curl', 'Barbell curl', 'EZ-bar curl', 'Hammer curl', 'Incline dumbbell curl', 'Preacher curl',
    'Concentration curl', 'Cable curl', 'Spider curl',
  ],
  triceps: [
    'Triceps pushdown', 'Rope pushdown', 'Overhead triceps extension', 'Skull crusher', 'Close-grip bench press',
    'Triceps dip', 'Bench dip', 'Triceps kickback', 'Diamond push-up',
  ],
  forearms: ['Wrist curl', 'Reverse wrist curl', 'Reverse curl', "Farmer's walk", 'Dead hang', 'Plate pinch'],
  legs: [
    'Squat', 'Front squat', 'Goblet squat', 'Hack squat', 'Smith machine squat', 'Bodyweight squat', 'Leg press', 'Lunges', 'Walking lunge',
    'Bulgarian split squat', 'Step-up', 'Leg extension', 'Lying leg curl', 'Seated leg curl', 'Romanian deadlift', 'Wall sit',
  ],
  glutes: [
    'Hip thrust', 'Glute bridge', 'Single-leg glute bridge', 'Cable kickback', 'Donkey kick', 'Fire hydrant',
    'Hip abduction machine', 'Hip adduction machine', 'Sumo deadlift', 'Sumo squat', 'Reverse lunge',
  ],
  calves: ['Standing calf raise', 'Seated calf raise', 'Single-leg calf raise', 'Leg press calf raise', 'Tibialis raise'],
  core: [
    'Plank', 'Side plank', 'Crunch', 'Bicycle crunch', 'Cable crunch', 'Sit-up', 'Leg raise', 'Hanging leg raise',
    'Russian twist', 'Mountain climber', 'Dead bug', 'Bird dog', 'Ab wheel rollout', 'V-up',
  ],
  cardio: [
    'Running', 'Treadmill', 'Incline walk', 'Walking', 'Cycling', 'Elliptical', 'Stair climber', 'Rowing machine',
    'Jump rope', 'Swimming', 'Burpee', 'Jumping jacks', 'High knees', 'Box jump', 'Battle ropes', 'HIIT',
  ],
  stretch: [
    'Stretching', 'Yoga', 'Foam rolling', 'Hamstring stretch', 'Quad stretch', 'Hip flexor stretch', 'Calf stretch',
    'Chest stretch', 'Shoulder stretch', 'Cat-cow', "Child's pose", 'Cobra stretch', 'Pigeon pose',
  ],
};

export const MUSCLES = Object.keys(EXERCISES) as MuscleId[];

const builtIn = new Set(MUSCLES.flatMap(m => EXERCISES[m].map(n => n.toLowerCase())));

/** The user's own exercises: saved names that the built-in list does not already have. */
export const customExercises = (saved: string[]) => saved.filter(n => !builtIn.has(n.trim().toLowerCase()));

export interface ExerciseHit { name: string; muscle: MuscleId | 'mine' }

/** Find exercises by name across every muscle group, the user's own first. */
export function searchExercises(q: string, saved: string[]): ExerciseHit[] {
  const s = q.trim().toLowerCase();
  if (!s) return [];
  const all: ExerciseHit[] = [
    ...customExercises(saved).map(name => ({ name, muscle: 'mine' as const })),
    ...MUSCLES.flatMap(muscle => EXERCISES[muscle].map(name => ({ name, muscle }))),
  ];
  return all.filter(e => e.name.toLowerCase().includes(s));
}
