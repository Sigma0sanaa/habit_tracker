import type { AnimalId, Lang, Pet } from '../types';

/** Shared by the app and the reminder script, so keep this file free of runtime imports. */
export interface PetInfo { id: AnimalId; name: Record<Lang, string>; label: Record<Lang, string>; sound: Record<Lang, string>; emoji: string }

export const PETS: PetInfo[] = [
  { id: 'bunny', name: { mn: 'Туулай', en: 'Bunny' }, label: { mn: 'Туулай', en: 'Bunny' }, sound: { mn: 'Хоп хоп', en: 'Hop hop' }, emoji: '🐰' },
  { id: 'mystic', name: { mn: 'Муур', en: 'Cat' }, label: { mn: 'Гурван нүдтэй муур', en: 'Three-eyed cat' }, sound: { mn: 'Мяу', en: 'Meow' }, emoji: '🐱' },
  { id: 'fox', name: { mn: 'Үнэг', en: 'Fox' }, label: { mn: 'Үнэг', en: 'Fox' }, sound: { mn: 'Яп яп', en: 'Yip yip' }, emoji: '🦊' },
  { id: 'star', name: { mn: 'Муур', en: 'Cat' }, label: { mn: 'Одтой муур', en: 'Star cat' }, sound: { mn: 'Мяу', en: 'Meow' }, emoji: '🐱' },
  { id: 'dog', name: { mn: 'Нохой', en: 'Dog' }, label: { mn: 'Нохой', en: 'Dog' }, sound: { mn: 'Хав хав', en: 'Woof woof' }, emoji: '🐶' },
];

export const PET_COLORS: { hex: string; name: Record<Lang, string> }[] = [
  { hex: '#ffffff', name: { mn: 'Цагаан', en: 'White' } },
  { hex: '#151515', name: { mn: 'Хар', en: 'Black' } },
  { hex: '#f7a1c4', name: { mn: 'Ягаан', en: 'Pink' } },
  { hex: '#8e8e99', name: { mn: 'Саарал', en: 'Gray' } },
  { hex: '#f08a3c', name: { mn: 'Улбар шар', en: 'Orange' } },
];

export const DEFAULT_PET: Pet = { animal: 'mystic', color: '#151515' };

/** The stored pet with anything missing or unknown replaced by the default. */
export function petOf(s: { pet?: Partial<Pet> }): Pet {
  const { animal, color } = s.pet ?? {};
  return {
    animal: PETS.some(p => p.id === animal) ? animal! : DEFAULT_PET.animal,
    color: /^#[0-9a-f]{6}$/i.test(color ?? '') ? color! : DEFAULT_PET.color,
  };
}

export const petInfo = (id: AnimalId): PetInfo => PETS.find(p => p.id === id) ?? PETS[1];

/** WCAG relative luminance, 0 (black) to 1 (white). */
export function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map(i => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** What sits behind the pet and shows through its eyes: dark for light pets, cream for dark ones. */
export const backdrop = (hex: string) => (luminance(hex) > 0.2 ? '#26262d' : '#f4efe4');
