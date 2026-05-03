import { useState } from 'react';
import type { EditorSettings } from '../types/editor';
import { exportAsPng } from '../utils/canvasExport';

interface Props {
  processedUrl: string | null;
  settings: EditorSettings;
}

export default function ExportButton({ processedUrl, settings }: Props) {
  const [exporting, setExporting] = useState(false);
  const [exported, setExported] = useState(false);

  const handleExport = async () => {
    if (!processedUrl) return;
    setExporting(true);
    setExported(false);
    try {
      await exportAsPng(processedUrl, settings);
      setExported(true);
      setTimeout(() => setExported(false), 2500);
    } finally {
      setExporting(false);
    }
  };

  return (
    <button
      onClick={handleExport}
      disabled={!processedUrl || exporting}
      className={`w-full py-3.5 px-5 font-semibold rounded-2xl transition-all duration-200
        flex items-center justify-center gap-2.5 text-[15px]
        ${exported
          ? 'bg-green-500 text-white shadow-lg shadow-green-200'
          : 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-200 hover:shadow-xl hover:shadow-indigo-300 hover:-translate-y-0.5'
        }
        disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none disabled:hover:translate-y-0`}
    >
      {exporting ? (
        <>
          <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          Exporting...
        </>
      ) : exported ? (
        <>
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
          </svg>
          Downloaded!
        </>
      ) : (
        <>
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
            />
          </svg>
          Download PNG
        </>
      )}
    </button>
  );
}
