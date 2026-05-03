import { enhanceImage, removeBackground } from './gemini';

export async function removeImageBackground(imageUrl: string): Promise<Blob> {
  return removeBackground(imageUrl);
}

export async function upscaleImage(imageUrl: string): Promise<Blob> {
  return enhanceImage(imageUrl);
}

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to load image'));
    img.src = src;
  });
}

export function createObjectURL(blob: Blob): string {
  return URL.createObjectURL(blob);
}

export function revokeObjectURL(url: string): void {
  URL.revokeObjectURL(url);
}
