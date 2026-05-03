import type { EditorSettings, BackgroundStyle, AspectRatio } from '../types/editor';
import { BACKGROUND_STYLES, ASPECT_RATIOS } from '../types/editor';

interface Props {
  settings: EditorSettings;
  onChange: (settings: EditorSettings) => void;
  disabled: boolean;
}

const BG_COLORS: Record<BackgroundStyle, string> = {
  'white': '#ffffff',
  'light-gray': '#f0f0f0',
  'gradient': 'linear-gradient(135deg, #f8f9fa, #e9ecef)',
  'warm-beige': '#f5f0e8',
  'dark-premium': '#1a1a2e',
};

export default function EditorControls({ settings, onChange, disabled }: Props) {
  const update = <K extends keyof EditorSettings>(key: K, value: EditorSettings[K]) => {
    onChange({ ...settings, [key]: value });
  };

  return (
    <div className={`space-y-5 transition-opacity duration-200 ${disabled ? 'opacity-40 pointer-events-none' : ''}`}>
      <Section title="Background">
        <div className="flex flex-wrap gap-2">
          {BACKGROUND_STYLES.map(({ value, label }) => (
            <button
              key={value}
              onClick={() => update('backgroundStyle', value as BackgroundStyle)}
              className={`flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-xl border transition-all duration-150
                ${settings.backgroundStyle === value
                  ? 'border-indigo-400 bg-indigo-50 text-indigo-700 shadow-sm shadow-indigo-100'
                  : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300 hover:shadow-sm'
                }`}
            >
              <span
                className="w-4 h-4 rounded-full border border-gray-200 flex-shrink-0"
                style={{ background: BG_COLORS[value as BackgroundStyle] }}
              />
              {label}
            </button>
          ))}
        </div>
      </Section>

      <div className="border-t border-gray-100" />

      <Section title="Aspect Ratio">
        <div className="flex gap-2">
          {(Object.keys(ASPECT_RATIOS) as AspectRatio[]).map((ratio) => {
            const { w, h } = ASPECT_RATIOS[ratio];
            return (
              <button
                key={ratio}
                onClick={() => update('aspectRatio', ratio)}
                className={`flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-xl border transition-all duration-150
                  ${settings.aspectRatio === ratio
                    ? 'border-indigo-400 bg-indigo-50 text-indigo-700 shadow-sm shadow-indigo-100'
                    : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300 hover:shadow-sm'
                  }`}
              >
                <span
                  className={`border border-current rounded-sm opacity-50 ${w >= h ? 'w-4 h-3' : 'w-3 h-4'}`}
                  style={{ aspectRatio: `${w}/${h}` }}
                />
                {ASPECT_RATIOS[ratio].label}
              </button>
            );
          })}
        </div>
      </Section>

      <div className="border-t border-gray-100" />

      <Section title="Product Size" badge={`${Math.round(settings.productScale * 100)}%`}>
        <input
          type="range"
          min={0.2}
          max={1}
          step={0.05}
          value={settings.productScale}
          onChange={(e) => update('productScale', parseFloat(e.target.value))}
          className="w-full"
        />
      </Section>

      <Section title="Padding" badge={`${settings.padding}px`}>
        <input
          type="range"
          min={0}
          max={120}
          step={5}
          value={settings.padding}
          onChange={(e) => update('padding', parseInt(e.target.value))}
          className="w-full"
        />
      </Section>

      <div className="border-t border-gray-100" />

      <Section title="Shadow">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Drop shadow</span>
            <div
              onClick={() => update('shadowEnabled', !settings.shadowEnabled)}
              className={`toggle-switch ${settings.shadowEnabled ? 'active' : ''}`}
              role="switch"
              aria-checked={settings.shadowEnabled}
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  update('shadowEnabled', !settings.shadowEnabled);
                }
              }}
            />
          </div>
          {settings.shadowEnabled && (
            <div className="pt-1">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-gray-400">Intensity</span>
                <span className="text-xs font-medium text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
                  {Math.round(settings.shadowIntensity * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0.05}
                max={0.8}
                step={0.05}
                value={settings.shadowIntensity}
                onChange={(e) => update('shadowIntensity', parseFloat(e.target.value))}
                className="w-full"
              />
            </div>
          )}
        </div>
      </Section>
    </div>
  );
}

function Section({ title, badge, children }: { title: string; badge?: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-2.5">
        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
          {title}
        </h3>
        {badge && (
          <span className="text-xs font-medium text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">
            {badge}
          </span>
        )}
      </div>
      {children}
    </div>
  );
}
