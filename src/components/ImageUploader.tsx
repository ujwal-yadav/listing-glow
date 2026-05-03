import { useCallback, useRef, useState } from 'react';
import { ACCEPTED_IMAGE_TYPES } from '../types/editor';

interface Props {
  originalUrl: string | null;
  onImageSelected: (file: File) => void;
}

export default function ImageUploader({ originalUrl, onImageSelected }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);

  const validateAndSelect = useCallback(
    (file: File) => {
      setError(null);
      if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
        setError('Please upload a PNG, JPG, JPEG, or WEBP image.');
        return;
      }
      setFileName(file.name);
      onImageSelected(file);
    },
    [onImageSelected],
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragActive(false);
      const file = e.dataTransfer.files[0];
      if (file) validateAndSelect(file);
    },
    [validateAndSelect],
  );

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) validateAndSelect(file);
    },
    [validateAndSelect],
  );

  return (
    <div className="flex flex-col items-center gap-3 w-full">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className={`group w-full aspect-[4/3] rounded-2xl border-2 border-dashed cursor-pointer
          flex items-center justify-center overflow-hidden transition-all duration-200
          ${dragActive
            ? 'border-indigo-400 bg-indigo-50/80 scale-[1.01]'
            : originalUrl
              ? 'border-transparent bg-gray-50 hover:bg-gray-100'
              : 'border-gray-200 bg-gray-50/50 hover:border-indigo-300 hover:bg-indigo-50/30'
          }`}
      >
        {originalUrl ? (
          <img
            src={originalUrl}
            alt="Original upload"
            className="max-w-full max-h-full object-contain p-3 transition-transform duration-200 group-hover:scale-[1.02]"
          />
        ) : (
          <div className="text-center px-6 py-8">
            <div className="mx-auto mb-4 w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center">
              <svg
                className="w-7 h-7 text-indigo-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
            </div>
            <p className="text-sm font-semibold text-gray-700">
              Drop your product photo here
            </p>
            <p className="text-xs text-gray-400 mt-1.5">or click to browse</p>
            <p className="text-[11px] text-gray-300 mt-3">PNG, JPG, JPEG, WEBP</p>
          </div>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept=".png,.jpg,.jpeg,.webp"
        onChange={handleChange}
        className="hidden"
      />

      {originalUrl && (
        <div className="flex items-center gap-3">
          {fileName && (
            <span className="text-xs text-gray-400 truncate max-w-[160px]">{fileName}</span>
          )}
          <button
            onClick={(e) => {
              e.stopPropagation();
              inputRef.current?.click();
            }}
            className="text-xs text-indigo-500 hover:text-indigo-600 font-medium px-3 py-1.5 rounded-lg border border-indigo-200 hover:border-indigo-300 hover:bg-indigo-50 transition-all duration-150"
          >
            Change image
          </button>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 text-sm text-red-500 font-medium">
          <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          {error}
        </div>
      )}
    </div>
  );
}
