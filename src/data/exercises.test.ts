import { describe, expect, it } from 'vitest';
import { EXERCISES, MUSCLES, customExercises, searchExercises } from './exercises';

// The flat list earlier versions saved into every user's settings.
const OLD_DEFAULTS = [
  'Squat', 'Bench press', 'Deadlift', 'Pull-up', 'Push-up', 'Shoulder press',
  'Barbell row', 'Lat pulldown', 'Biceps curl', 'Triceps pushdown', 'Leg press',
  'Lunges', 'Plank', 'Running', 'Treadmill', 'Cycling', 'Jump rope', 'Stretching',
];

describe('exercises', () => {
  it('lists each exercise once', () => {
    const all = MUSCLES.flatMap(m => EXERCISES[m].map(n => n.toLowerCase()));
    expect(new Set(all).size).toBe(all.length);
  });
  it('keeps only the user’s own names out of an old saved list', () => {
    expect(customExercises([...OLD_DEFAULTS, 'Бөх'])).toEqual(['Бөх']);
  });
  it('searches all groups and own exercises', () => {
    expect(searchExercises('hammer', [])).toEqual([{ name: 'Hammer curl', muscle: 'biceps' }]);
    expect(searchExercises('бөх', ['Бөх'])).toEqual([{ name: 'Бөх', muscle: 'mine' }]);
    expect(searchExercises('  ', ['Бөх'])).toEqual([]);
  });
});
