import type { ReactNode } from 'react';
import type { AnimalId, Pet } from '../types';
import type { Mood } from '../lib/buddy';
import { backdrop } from '../lib/pets';

/**
 * Silhouette pets on a 122×122 grid. `ink` is the body color; `cut` is the
 * backdrop color, so eyes and noses read as holes. Everything left-sided is
 * mirrored around x = 61. Colors are attributes, not CSS, because the same
 * markup is also rasterized for the notification icon.
 */
interface Art {
  ear: string;
  pivot: [number, number];
  droop: number;                       // ear rotation when worried, degrees
  head: ReactNode;
  eye: [number, number];               // left eye center, used by the happy and worried faces
  calm: (cut: string, ink: string) => ReactNode;   // left eye while calm (mirrored)
  mark?: (cut: string, ink: string) => ReactNode;  // features shown in every mood
  nose: (cut: string) => ReactNode;
  oneEyed?: boolean;                   // the left eye is replaced by `mark`
}

const ART: Record<AnimalId, Art> = {
  bunny: {
    ear: 'M27 74C20 46 24 8 41 8c15 0 19 28 18 50Z', pivot: [42, 62], droop: -24,
    head: <path d="M23 70C24 52 44 46 61 46s37 6 38 24c1 22-16 40-38 40S22 92 23 70Z" />,
    eye: [43, 78],
    calm: (cut, ink) => (
      <>
        <path d="M30 69 49 69 56 85Q44 83 35 91 37 79 30 69Z" fill={cut} stroke={cut} strokeWidth="3" strokeLinejoin="round" />
        <circle cx="45" cy="73" r="9" fill={ink} />
      </>
    ),
    nose: cut => <path d="M61 92c.8 3 1.8 4 4.5 4.8-2.7.8-3.7 1.8-4.5 4.8-.8-3-1.8-4-4.5-4.8 2.7-.8 3.7-1.8 4.5-4.800Z" fill={cut} />,
  },
  mystic: {
    ear: 'M25 70 14 25c-1-5 3-8 7-7l35 13Z', pivot: [26, 50], droop: -13,
    head: <path d="M61 28c18 0 32 10 38 25l12-2-6 15h11C107 90 86 106 61 106S15 90 6 66h11l-6-15 12 2c6-15 20-25 38-25Z" />,
    eye: [40, 78],
    calm: cut => <path d="M29 68c8-4 22 4 23 15 0 5-5 6-10 5-9-1-16-7-16-14 0-3 1-5 3-6Z" fill={cut} />,
    mark: cut => <ellipse cx="61" cy="55" rx="7" ry="12.5" fill={cut} />,
    nose: cut => <path d="M56.5 93h9c-2 1.5-3.5 3.5-4.5 6-1-2.5-2.5-4.5-4.5-6Z" fill={cut} />,
  },
  fox: {
    ear: 'M20 68C14 48 14 28 18 13c1-3 4-4 6-2 14 10 25 22 32 36Z', pivot: [34, 54], droop: -24,
    head: <path d="M61 40c18 0 30 8 37 22l15 7-9 5 5 9-14 2c-8 10-22 24-34 27-12-3-26-17-34-27l-14-2 5-9-9-5 15-7c7-14 19-22 37-22Z" />,
    eye: [42, 70],
    calm: (cut, ink) => (
      <>
        <path d="M29 64c9-2 19 2 24 12-9 3-20 0-24-12Z" fill={cut} />
        <ellipse cx="43" cy="70.5" rx="2.6" ry="4.6" fill={ink} />
      </>
    ),
    mark: cut => (
      <>
        <path d="M31 85c9 1 18 4 24 11-3 4-5 6-8 8-6-5-12-12-16-19Z" fill={cut} />
        <path d="M91 85c-9 1-18 4-24 11 3 4 5 6 8 8 6-5 12-12 16-19Z" fill={cut} />
      </>
    ),
    nose: cut => <path d="M57 101c2-1.5 6-1.5 8 0 0 2.5-2 4.5-4 5.5-2-1-4-3-4-5.500Z" fill={cut} />,
  },
  star: {
    ear: 'M24 72C18 54 14 36 14 21c0-4 3-6 7-4 13 6 25 13 35 24Z', pivot: [34, 54], droop: -22,
    head: (
      <>
        <path d="M61 34c18 0 30 8 37 22 0 8 2 16 3 25-9 16-25 26-40 26S30 97 21 81c1-9 3-17 3-25 7-14 19-22 37-22Z" />
      </>
    ),
    eye: [42, 72],
    calm: (cut, ink) => (
      <>
        <path d="M30 76c2-9 10-14 22-12 1 10-2 18-9 22-7 0-12-4-13-10Z" fill={cut} transform="matrix(-1 0 0 1 84 0)" />
        <path d="M42 63c4 5 4 11 0 17-3-6-3-12 0-17Z" fill={ink} />
      </>
    ),
    mark: cut => <path d="m43 56 3.6 11.2 11.8-.1-9.6 6.9 3.7 11.2-9.5-7-9.5 7 3.7-11.2-9.6-6.9 11.8.1Z" fill={cut} transform="rotate(-8 43 72)" />,
    nose: cut => <path d="M56 92c3-1 7-1 10 0-1 3-3 5-5 5s-4-2-5-5Z" fill={cut} />,
    oneEyed: true,
  },
  dog: {
    ear: 'M42 34C24 26 8 38 8 62c0 14 5 26 13 26 10 0 13-14 15-28Z', pivot: [36, 42], droop: -8,
    head: <path d="M61 28c24 0 36 16 36 38 0 26-14 42-36 42S25 92 25 66c0-22 12-38 36-38Z" />,
    eye: [45, 64],
    calm: (cut, ink) => (
      <>
        <circle cx="45" cy="64" r="8" fill={cut} />
        <circle cx="47" cy="63" r="4.2" fill={ink} />
      </>
    ),
    mark: cut => <path d="M61 34c3 6 4 12 3 17-1 3-5 3-6 0-1-5 0-11 3-17Z" fill={cut} />,
    nose: cut => (
      <>
        <path d="M52 80c4-3 14-3 18 0 1 5-4 9-9 9s-10-4-9-9Z" fill={cut} />
        <path d="M61 89v5m0 0c-2 4-8 4-10 0m10 0c2 4 8 4 10 0" fill="none" stroke={cut} strokeWidth="2.6" strokeLinecap="round" />
      </>
    ),
  },
};

const mirror = 'matrix(-1 0 0 1 122 0)';
const Both = ({ children }: { children: ReactNode }) => <>{children}<g transform={mirror}>{children}</g></>;

export function PetFace({ pet, mood = 'calm' }: { pet: Pet; mood?: Mood }) {
  const a = ART[pet.animal];
  const ink = pet.color;
  const cut = backdrop(ink);
  const [ex, ey] = a.eye;

  const eye = mood === 'happy'
    ? <path d={`M${ex - 9} ${ey + 3}q9-12 18 0`} fill="none" stroke={cut} strokeWidth="4" strokeLinecap="round" />
    : mood === 'worried'
      ? (
        <>
          <ellipse cx={ex} cy={ey + 2} rx="7.5" ry="8.5" fill={cut} />
          <circle cx={ex + 1.5} cy={ey} r="4" fill={ink} />
          <path d={`M${ex - 9} ${ey - 9}l14-6`} stroke={cut} strokeWidth="3.2" strokeLinecap="round" />
        </>
      )
      : a.calm(cut, ink);
  const ear = <g transform={mood === 'worried' ? `rotate(${a.droop} ${a.pivot[0]} ${a.pivot[1]})` : undefined}><path d={a.ear} /></g>;

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 122 122" className={`petface ${mood}`} aria-hidden>
      <g fill={ink} transform={mood === 'happy' ? 'rotate(-7 61 70)' : undefined}>
        <g className="ears"><Both>{ear}</Both></g>
        {a.head}
        {pet.animal === 'star' && (
          <g fill="none" stroke={ink} strokeWidth="2.4" strokeLinecap="round">
            <Both><path d="M24 86c-7-2-13-1-18 2M27 91c-6 0-11 2-15 6" /></Both>
            <path d="M92 94c8 0 13 4 12 9-1 4-7 4-7 0 0-2 2-3 4-2" />
          </g>
        )}
        {a.mark?.(cut, ink)}
        {a.oneEyed ? <g transform={mirror}>{eye}</g> : <Both>{eye}</Both>}
        {a.nose(cut)}
        {mood === 'worried' && <path d={`M${122 - ex + 9} ${ey + 11}c0 3.5-1.8 5.5-3.6 5.500s-3.6-2-3.6-5.5 3.6-7 3.6-7 3.6 3.5 3.6 7Z`} fill="#6db9f2" />}
      </g>
      {mood === 'happy' && (
        <g fill="#f5c84c" className="sparkles">
          <path d="M108 20l2.4 6.600L117 29l-6.6 2.400L108 38l-2.4-6.600L99 29l6.6-2.400Z" />
          <path d="M12 98l1.6 4.400L18 104l-4.4 1.600L12 110l-1.6-4.400L6 104l4.4-1.600Z" />
        </g>
      )}
    </svg>
  );
}
