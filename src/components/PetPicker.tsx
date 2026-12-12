import { useEffect, useRef, useState } from 'react';
import type { Pet } from '../types';
import { useApp } from '../store';
import { PETS, PET_COLORS, backdrop, petOf } from '../lib/pets';
import { PetFace } from './PetFace';

/** Choose the helper animal and its color. */
export function PetPicker() {
  const { settings, saveSettings, t } = useApp();
  const saved = petOf(settings);
  const [pet, setPet] = useState<Pet>(saved);
  const draft = useRef(pet);
  const timer = useRef<number>();

  const flush = () => {
    if (timer.current === undefined) return;
    window.clearTimeout(timer.current);
    timer.current = undefined;
    saveSettings({ pet: draft.current });
  };
  const flushRef = useRef(flush);
  flushRef.current = flush;
  // Follow changes from another device, and don't lose a color picked right before leaving.
  useEffect(() => {
    if (timer.current === undefined) { draft.current = saved; setPet(saved); }
  }, [saved.animal, saved.color]);
  useEffect(() => () => flushRef.current(), []);

  // The color input fires continuously while dragging: preview live, save once it settles.
  const change = (p: Partial<Pet>, delay = 0) => {
    draft.current = { ...draft.current, ...p };
    setPet(draft.current);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => flushRef.current(), delay);
  };
  const custom = !PET_COLORS.some(c => c.hex === pet.color);

  return (
    <>
      <div className="pets">
        {PETS.map(p => (
          <button key={p.id} className="pet" aria-pressed={pet.animal === p.id} onClick={() => change({ animal: p.id })}>
            <span className="pet-disc" style={{ background: backdrop(pet.color) }}>
              <PetFace pet={{ animal: p.id, color: pet.color }} mood={pet.animal === p.id ? 'happy' : 'calm'} />
            </span>
            {p.label[settings.lang]}
          </button>
        ))}
      </div>
      <div className="pet-colors" role="group" aria-label={t.petColor}>
        {PET_COLORS.map(c => (
          <button key={c.hex} className="pet-color" style={{ background: c.hex }} aria-pressed={pet.color === c.hex}
            aria-label={c.name[settings.lang]} title={c.name[settings.lang]} onClick={() => change({ color: c.hex })} />
        ))}
        <label className="pet-color custom" data-on={custom} title={t.ownColor}>
          <input type="color" aria-label={t.ownColor} value={pet.color} onChange={e => change({ color: e.target.value }, 400)} />
        </label>
      </div>
    </>
  );
}
