/**
 * Shrinks a phone photo in the browser before the upload: 4–12 MB → ~0.4 MB,
 * which matters on mobile data. Redrawing it also drops the EXIF data (GPS).
 */

import { REVIEW_LIMITS } from './types';

export async function shrinkPhoto(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  try {
    const scale  = Math.min(1, REVIEW_LIMITS.photoSide / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width  = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('canvas');
    ctx.fillStyle = '#fff'; // transparent PNG → white, not black
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.82));
    if (!blob || blob.size > REVIEW_LIMITS.photoBytes) throw new Error('size');
    return blob;
  } finally {
    bitmap.close();
  }
}
