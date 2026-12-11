import type { CatId, DayEntry } from '../types';
import type { Dict } from '../i18n';
import { Icon } from './ui';
import { FoodSection, GymSection, HabitsSection, HealthSection, RatingBlock, SleepSection, StudySection, WaterSection, WorkSection } from './sections';

const ICONS: Record<CatId, keyof typeof Icon> = {
  sleep: 'sleep', water: 'water', gym: 'gym', food: 'food', health: 'health', habits: 'habits', work: 'work', study: 'study', mood: 'mood',
};

export const CatIcon = ({ cat }: { cat: CatId }) => Icon[ICONS[cat]];
export const catLabel = (c: CatId, t: Dict) => t[c];

/** The editor for one category, as shown inside the dashboard's side panel. */
export function CatPanel({ cat, day, save }: { cat: CatId; day: DayEntry; save: (p: DayEntry) => void }) {
  const p = { day, save };
  switch (cat) {
    case 'sleep': return <SleepSection {...p} />;
    case 'water': return <WaterSection {...p} />;
    case 'gym': return <GymSection {...p} />;
    case 'food': return <FoodSection {...p} />;
    case 'health': return <HealthSection {...p} withSleep={false} />;
    case 'habits': return <HabitsSection {...p} />;
    case 'work': return <WorkSection {...p} />;
    case 'study': return <StudySection {...p} />;
    case 'mood': return <RatingBlock {...p} />;
  }
}
