import { useEffect, useRef } from 'react';
import type { EditorSettings } from '../types/editor';
import { renderToCanvas } from '../utils/canvasExport';

interface Props {
  processedUrl: string | null;
  enhancedUrl: string | null;
  settings: EditorSettings;
  isProcessing: boolean;
}

export default function PreviewPanel({ processedUrl, enhancedUrl, settings, isProcessing }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!processedUrl || !canvasRef.current) return;

    let cancelled = false;
    renderToCanvas(processedUrl, settings).then((offscreen) => {
      if (cancelled || !canvasRef.current) return;
      const ctx = canvasRef.current.getContext('2d')!;
      canvasRef.current.width = offscreen.width;
      canvasRef.current.height = offscreen.height;
      ctx.drawImage(offscreen, 0, 0);
    });

    return () => {
      cancelled = true;
    };
  }, [processedUrl, settings]);

  if (isProcessing) {
    return (
      <div className="w-full aspect-square rounded-2xl bg-gradient-to-br from-gray-50 to-gray-100 border border-gray-200/60 flex flex-col items-center justify-center gap-4 shadow-sm">
        <div className="relative">
          <div className="w-12 h-12 border-[3px] border-indigo-100 border-t-indigo-500 rounded-full animate-spin" />
          <div className="absolute inset-0 w-12 h-12 border-[3px] border-transparent border-b-purple-300 rounded-full animate-spin" style={{ animationDirection: 'reverse', animationDuration: '1.5s' }} />
        </div>
        <div className="text-center">
          <p className="text-sm font-semibold text-gray-700">Removing background...</p>
          <p className="text-xs text-gray-400 mt-1">This may take a moment on the first run</p>
        </div>
      </div>
    );
  }

  if (processedUrl) {
    return (
      <div className="w-full rounded-2xl border border-gray-200/60 overflow-hidden shadow-sm">
        <canvas
          ref={canvasRef}
          className="w-full h-auto animate-[fadeIn_0.3s_ease-in]"
        />
      </div>
    );
  }

  if (enhancedUrl) {
    return (
      <div className="w-full rounded-2xl border border-gray-200/60 overflow-hidden shadow-sm checkerboard">
        <div className="relative">
          <img
            src={enhancedUrl}
            alt="Enhanced preview"
            className="w-full h-auto animate-[fadeIn_0.3s_ease-in]"
          />
          <span className="absolute top-3 right-3 px-2.5 py-1 bg-green-500/90 backdrop-blur-sm text-white text-[11px] font-semibold rounded-full shadow-sm flex items-center gap-1">
            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
            Enhanced
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full aspect-square rounded-2xl bg-gradient-to-br from-gray-50 to-gray-100/50 border border-gray-200/60 flex items-center justify-center shadow-sm">
      <div className="text-center px-6">
        <div className="mx-auto mb-4 w-16 h-16 rounded-2xl bg-gradient-to-br from-gray-100 to-gray-200/50 flex items-center justify-center">
          <svg
            className="w-8 h-8 text-gray-300"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
            />
          </svg>
        </div>
        <p className="text-sm font-medium text-gray-400">
          Your preview will appear here
        </p>
        <p className="text-xs text-gray-300 mt-1">
          Upload a photo and process it to get started
        </p>
      </div>
    </div>
  );
}
