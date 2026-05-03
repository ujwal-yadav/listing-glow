import { removeBackground as imglyRemoveBackground } from '@imgly/background-removal';

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to load image'));
    img.src = src;
  });
}

export async function enhanceImage(imageUrl: string): Promise<Blob> {
  const img = await loadImageElement(imageUrl);
  const { width, height } = img;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  ctx.drawImage(img, 0, 0);
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;

  // Auto levels
  const min = [255, 255, 255];
  const max = [0, 0, 0];
  for (let i = 0; i < data.length; i += 4) {
    for (let c = 0; c < 3; c++) {
      if (data[i + c] < min[c]) min[c] = data[i + c];
      if (data[i + c] > max[c]) max[c] = data[i + c];
    }
  }
  for (let i = 0; i < data.length; i += 4) {
    for (let c = 0; c < 3; c++) {
      const range = max[c] - min[c] || 1;
      data[i + c] = Math.round(((data[i + c] - min[c]) / range) * 255);
    }
  }

  // Contrast boost
  const contrast = 1.15;
  for (let i = 0; i < data.length; i += 4) {
    for (let c = 0; c < 3; c++) {
      data[i + c] = Math.max(0, Math.min(255, Math.round((data[i + c] - 128) * contrast + 128)));
    }
  }

  // Saturation boost
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const gray = 0.299 * r + 0.587 * g + 0.114 * b;
    const sat = 1.2;
    data[i] = Math.max(0, Math.min(255, Math.round(gray + sat * (r - gray))));
    data[i + 1] = Math.max(0, Math.min(255, Math.round(gray + sat * (g - gray))));
    data[i + 2] = Math.max(0, Math.min(255, Math.round(gray + sat * (b - gray))));
  }

  ctx.putImageData(imageData, 0, 0);

  // Unsharp mask
  const blurCanvas = document.createElement('canvas');
  blurCanvas.width = width;
  blurCanvas.height = height;
  const blurCtx = blurCanvas.getContext('2d')!;
  blurCtx.filter = 'blur(1.5px)';
  blurCtx.drawImage(canvas, 0, 0);

  const sharpData = ctx.getImageData(0, 0, width, height);
  const blurData = blurCtx.getImageData(0, 0, width, height);
  const amount = 0.6;

  for (let i = 0; i < sharpData.data.length; i += 4) {
    for (let c = 0; c < 3; c++) {
      const diff = sharpData.data[i + c] - blurData.data[i + c];
      sharpData.data[i + c] = Math.max(0, Math.min(255, Math.round(sharpData.data[i + c] + diff * amount)));
    }
  }

  ctx.putImageData(sharpData, 0, 0);

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Failed to export enhanced image'));
    }, 'image/png');
  });
}

export async function removeBackground(imageUrl: string): Promise<Blob> {
  return imglyRemoveBackground(imageUrl, {
    progress: (key, current, total) => {
      console.log(`[bg-removal] ${key}: ${current}/${total}`);
    },
  });
}
