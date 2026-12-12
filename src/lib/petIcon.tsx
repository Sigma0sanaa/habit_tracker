import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import type { Pet } from '../types';
import { PetFace } from '../components/PetFace';
import { backdrop } from './pets';

const SIZE = 192;

/**
 * Draw the current pet as a PNG and leave it in Cache Storage, where
 * public/push-sw.js picks it up for the notification icon.
 */
export async function cachePetIcon(pet: Pet): Promise<void> {
  if (!('caches' in window)) return;
  const host = document.createElement('div');
  const root = createRoot(host);
  flushSync(() => root.render(<PetFace pet={pet} mood="worried" />));
  const svg = host.querySelector('svg')!;
  svg.setAttribute('width', String(SIZE));
  svg.setAttribute('height', String(SIZE));
  const img = new Image();
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.outerHTML);
  root.unmount();
  await img.decode();

  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = SIZE;
  const g = canvas.getContext('2d')!;
  g.fillStyle = backdrop(pet.color);
  g.beginPath();
  g.arc(SIZE / 2, SIZE / 2, SIZE / 2, 0, Math.PI * 2);
  g.fill();
  g.drawImage(img, 14, 14, SIZE - 28, SIZE - 28);
  const png = await new Promise<Blob | null>(r => canvas.toBlob(r, 'image/png'));
  if (png) await (await caches.open('pet')).put('pet-icon', new Response(png, { headers: { 'Content-Type': 'image/png' } }));
}
