import { useState, useCallback, useRef, useEffect } from 'react';
import ImageUploader from './components/ImageUploader';
import PreviewPanel from './components/PreviewPanel';
import EditorControls from './components/EditorControls';
import ExportButton from './components/ExportButton';
import { removeImageBackground, upscaleImage, createObjectURL, revokeObjectURL } from './utils/imageProcessing';
import { DEFAULT_SETTINGS } from './types/editor';
import type { EditorSettings } from './types/editor';

function App() {
  const [settings, setSettings] = useState<EditorSettings>(DEFAULT_SETTINGS);
  const [originalUrl, setOriginalUrl] = useState<string | null>(null);
  const [enhancedUrl, setEnhancedUrl] = useState<string | null>(null);
  const [processedUrl, setProcessedUrl] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [enhanceError, setEnhanceError] = useState<string | null>(null);
  const [bgError, setBgError] = useState<string | null>(null);
  const currentFileRef = useRef<File | null>(null);

  const originalUrlRef = useRef<string | null>(null);
  const enhancedUrlRef = useRef<string | null>(null);
  const processedUrlRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (originalUrlRef.current) revokeObjectURL(originalUrlRef.current);
      if (enhancedUrlRef.current) revokeObjectURL(enhancedUrlRef.current);
      if (processedUrlRef.current) revokeObjectURL(processedUrlRef.current);
    };
  }, []);

  const handleImageSelected = useCallback((file: File) => {
    if (originalUrlRef.current) revokeObjectURL(originalUrlRef.current);
    if (enhancedUrlRef.current) revokeObjectURL(enhancedUrlRef.current);
    if (processedUrlRef.current) revokeObjectURL(processedUrlRef.current);

    const url = createObjectURL(file);
    originalUrlRef.current = url;
    enhancedUrlRef.current = null;
    processedUrlRef.current = null;

    setOriginalUrl(url);
    setEnhancedUrl(null);
    setProcessedUrl(null);
    setBgError(null);
    setEnhanceError(null);
    currentFileRef.current = file;
  }, []);

  const handleEnhanceImage = useCallback(async () => {
    if (!originalUrl) return;
    setIsEnhancing(true);
    setEnhanceError(null);

    try {
      const blob = await upscaleImage(originalUrl);
      if (enhancedUrlRef.current) revokeObjectURL(enhancedUrlRef.current);
      const url = createObjectURL(blob);
      enhancedUrlRef.current = url;
      setEnhancedUrl(url);
    } catch (err) {
      console.error('[enhance]', err);
      const msg = err instanceof Error ? err.message : 'Enhancement failed. Please try again or skip this step.';
      setEnhanceError(msg);
    } finally {
      setIsEnhancing(false);
    }
  }, [originalUrl]);

  const handleRemoveBackground = useCallback(async () => {
    const inputUrl = enhancedUrl ?? originalUrl;
    if (!inputUrl) return;
    setIsProcessing(true);
    setBgError(null);

    try {
      const blob = await removeImageBackground(inputUrl);
      if (processedUrlRef.current) revokeObjectURL(processedUrlRef.current);
      const url = createObjectURL(blob);
      processedUrlRef.current = url;
      setProcessedUrl(url);
    } catch (err) {
      console.error('[bg-removal]', err);
      setBgError('Background removal failed. Please try again or use a different image.');
    } finally {
      setIsProcessing(false);
    }
  }, [originalUrl, enhancedUrl]);

  const currentStep = processedUrl ? 3 : enhancedUrl ? 2 : originalUrl ? 1 : 0;

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="bg-gradient-to-r from-gray-900 via-gray-900 to-indigo-950 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
            </svg>
          </div>
          <div>
            <h1 className="text-lg font-bold text-white tracking-tight">Listing Glow</h1>
            <p className="text-[11px] text-gray-400 hidden sm:block">Product Photo Studio</p>
          </div>
        </div>
      </header>

      {/* Hero */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 pb-6">
        <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">
          Turn rough photos into{' '}
          <span className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
            listing-ready
          </span>{' '}
          images
        </h2>
        <p className="text-sm text-gray-500 mt-2 max-w-lg">
          Enhance quality, remove backgrounds, and place products on professional studio backdrops — all in your browser.
        </p>
      </div>

      {/* Step Indicators */}
      {originalUrl && (
        <div className="max-w-6xl mx-auto px-4 sm:px-6 pb-6">
          <div className="flex items-center gap-2 text-xs">
            <StepBadge n={1} label="Upload" active={currentStep >= 1} done={currentStep > 1} />
            <StepArrow />
            <StepBadge n={2} label="Enhance" active={currentStep >= 2} done={currentStep > 2} />
            <StepArrow />
            <StepBadge n={3} label="Remove BG" active={currentStep >= 3} done={false} />
          </div>
        </div>
      )}

      <main className="max-w-6xl mx-auto px-4 sm:px-6 pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Panel */}
          <div className="bg-white rounded-2xl border border-gray-200/60 shadow-sm p-5 sm:p-6 space-y-5">
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-2">
              <span className="w-5 h-5 rounded-md bg-gray-100 flex items-center justify-center text-[10px] font-bold text-gray-500">1</span>
              Upload Photo
            </h3>
            <ImageUploader originalUrl={originalUrl} onImageSelected={handleImageSelected} />

            {originalUrl && !processedUrl && !isProcessing && (
              <>
                {/* Enhance */}
                <div className="border-t border-gray-100 pt-5">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-2">
                      <span className="w-5 h-5 rounded-md bg-gray-100 flex items-center justify-center text-[10px] font-bold text-gray-500">2</span>
                      Enhance Quality
                      <span className="text-gray-300 font-normal normal-case text-[11px]">optional</span>
                    </h3>
                    {enhancedUrl && (
                      <span className="text-[11px] text-green-600 font-semibold flex items-center gap-1 bg-green-50 px-2 py-0.5 rounded-full">
                        <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                        Done
                      </span>
                    )}
                  </div>

                  <button
                    onClick={handleEnhanceImage}
                    disabled={isEnhancing}
                    className="w-full py-2.5 px-4 bg-white text-sm font-semibold rounded-xl border border-indigo-200
                      text-indigo-600 hover:bg-indigo-50 hover:border-indigo-300 disabled:opacity-50 disabled:cursor-not-allowed
                      transition-all duration-150 flex items-center justify-center gap-2"
                  >
                    {isEnhancing ? (
                      <>
                        <div className="w-4 h-4 border-2 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
                        Enhancing...
                      </>
                    ) : enhancedUrl ? (
                      <>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                        Re-enhance
                      </>
                    ) : (
                      <>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                        </svg>
                        Enhance Image
                      </>
                    )}
                  </button>

                  {!enhancedUrl && !isEnhancing && (
                    <p className="text-[11px] text-gray-400 mt-2">
                      Auto levels, sharpening, and color correction.
                    </p>
                  )}
                </div>

                {enhanceError && (
                  <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-sm text-amber-700 flex items-start gap-2">
                    <svg className="w-4 h-4 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                    <div>
                      <p>{enhanceError}</p>
                      <button onClick={handleEnhanceImage} className="mt-1 text-amber-800 font-semibold underline hover:no-underline text-xs">
                        Retry
                      </button>
                    </div>
                  </div>
                )}

                {/* Remove Background */}
                <div className="border-t border-gray-100 pt-5">
                  <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-2 mb-3">
                    <span className="w-5 h-5 rounded-md bg-gray-100 flex items-center justify-center text-[10px] font-bold text-gray-500">3</span>
                    Remove Background
                  </h3>
                  <button
                    onClick={handleRemoveBackground}
                    disabled={isEnhancing}
                    className="w-full py-3 px-4 bg-gradient-to-r from-gray-900 to-gray-800 text-white font-semibold rounded-xl
                      hover:from-gray-800 hover:to-gray-700 disabled:opacity-50 disabled:cursor-not-allowed
                      transition-all duration-150 flex items-center justify-center gap-2 shadow-sm hover:shadow-md"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                    </svg>
                    Remove Background{enhancedUrl ? ' (Enhanced)' : ''}
                  </button>
                  <p className="text-[11px] text-gray-400 mt-2">
                    AI-powered, runs in your browser. First run downloads the model (~40 MB).
                  </p>
                </div>
              </>
            )}

            {bgError && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600 flex items-start gap-2">
                <svg className="w-4 h-4 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                <div>
                  <p>{bgError}</p>
                  <button onClick={handleRemoveBackground} className="mt-1 text-red-700 font-semibold underline hover:no-underline text-xs">
                    Retry
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right Panel */}
          <div className="bg-white rounded-2xl border border-gray-200/60 shadow-sm p-5 sm:p-6 space-y-5">
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
              Preview
            </h3>
            <PreviewPanel
              processedUrl={processedUrl}
              enhancedUrl={enhancedUrl}
              settings={settings}
              isProcessing={isProcessing}
            />

            <div className="border-t border-gray-100 pt-5">
              <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">
                Controls
              </h3>
              <EditorControls
                settings={settings}
                onChange={setSettings}
                disabled={!processedUrl}
              />
            </div>

            <div className="border-t border-gray-100 pt-5">
              <ExportButton processedUrl={processedUrl} settings={settings} />
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-gray-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-[11px] text-gray-400 flex items-center gap-1.5">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
            All processing happens in your browser. No images are uploaded.
          </p>
          <p className="text-[11px] text-gray-300">Listing Glow</p>
        </div>
      </footer>
    </div>
  );
}

function StepBadge({ n, label, active, done }: { n: number; label: string; active: boolean; done: boolean }) {
  return (
    <span className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full font-medium transition-all duration-200
      ${done ? 'bg-green-50 text-green-600' : active ? 'bg-indigo-50 text-indigo-600' : 'bg-gray-50 text-gray-400'}`}>
      {done ? (
        <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
        </svg>
      ) : (
        <span className="text-[10px]">{n}</span>
      )}
      {label}
    </span>
  );
}

function StepArrow() {
  return (
    <svg className="w-3 h-3 text-gray-300 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
    </svg>
  );
}

export default App;
