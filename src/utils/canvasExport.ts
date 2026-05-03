import type { EditorSettings, AspectRatio } from '../types/editor';
import { ASPECT_RATIOS } from '../types/editor';
import { loadImage } from './imageProcessing';

const OUTPUT_BASE = 1200;

function getCanvasSize(aspectRatio: AspectRatio): { width: number; height: number } {
  const { w, h } = ASPECT_RATIOS[aspectRatio];
  if (w >= h) {
    return { width: OUTPUT_BASE, height: Math.round(OUTPUT_BASE * (h / w)) };
  }
  return { width: Math.round(OUTPUT_BASE * (w / h)), height: OUTPUT_BASE };
}

function drawBackground(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  style: EditorSettings['backgroundStyle'],
): void {
  switch (style) {
    case 'white':
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, width, height);
      break;
    case 'light-gray':
      ctx.fillStyle = '#f0f0f0';
      ctx.fillRect(0, 0, width, height);
      break;
    case 'gradient': {
      const grad = ctx.createLinearGradient(0, 0, 0, height);
      grad.addColorStop(0, '#f8f9fa');
      grad.addColorStop(1, '#e9ecef');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
      break;
    }
    case 'warm-beige':
      ctx.fillStyle = '#f5f0e8';
      ctx.fillRect(0, 0, width, height);
      break;
    case 'dark-premium':
      ctx.fillStyle = '#1a1a2e';
      ctx.fillRect(0, 0, width, height);
      break;
  }
}

function drawShadow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  intensity: number,
): void {
  ctx.save();
  ctx.shadowColor = `rgba(0, 0, 0, ${intensity})`;
  ctx.shadowBlur = 40;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 15;
  ctx.fillStyle = 'rgba(0, 0, 0, 0)';
  ctx.fillRect(x, y, w, h);
  ctx.restore();
}

export async function renderToCanvas(
  processedImageUrl: string,
  settings: EditorSettings,
): Promise<HTMLCanvasElement> {
  const img = await loadImage(processedImageUrl);
  const { width: canvasW, height: canvasH } = getCanvasSize(settings.aspectRatio);

  const canvas = document.createElement('canvas');
  canvas.width = canvasW;
  canvas.height = canvasH;
  const ctx = canvas.getContext('2d')!;

  drawBackground(ctx, canvasW, canvasH, settings.backgroundStyle);

  const availableW = canvasW - settings.padding * 2;
  const availableH = canvasH - settings.padding * 2;

  const imgAspect = img.width / img.height;
  let drawW: number, drawH: number;

  if (imgAspect > availableW / availableH) {
    drawW = availableW * settings.productScale;
    drawH = drawW / imgAspect;
  } else {
    drawH = availableH * settings.productScale;
    drawW = drawH * imgAspect;
  }

  const drawX = (canvasW - drawW) / 2;
  const drawY = (canvasH - drawH) / 2;

  if (settings.shadowEnabled) {
    drawShadow(ctx, drawX, drawY, drawW, drawH, settings.shadowIntensity);
  }

  ctx.drawImage(img, drawX, drawY, drawW, drawH);

  return canvas;
}

export async function exportAsPng(
  processedImageUrl: string,
  settings: EditorSettings,
): Promise<void> {
  const canvas = await renderToCanvas(processedImageUrl, settings);

  canvas.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'listing-glow-product-photo.png';
    a.click();
    URL.revokeObjectURL(url);
  }, 'image/png');
}
