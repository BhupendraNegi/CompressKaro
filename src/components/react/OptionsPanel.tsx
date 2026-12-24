import type { OptionValues, ToolOption } from '../../tools/types';

interface Props {
  options: ToolOption[];
  values: OptionValues;
  onChange: (key: string, value: string | number) => void;
}

/** Renders a tool's options schema: slider / number / text / choice pills. */
export function OptionsPanel({ options, values, onChange }: Props) {
  return (
    <div className="card p-5">
      <p className="t-h3 mb-4">Options</p>
      <div className="flex flex-col gap-[18px]">
        {options.map((opt) => (
          <div key={opt.key} className="flex flex-col gap-2">
            <div className="flex items-baseline justify-between gap-2.5">
              <label htmlFor={`opt-${opt.key}`} className="font-medium">
                {opt.label}
              </label>
              {opt.type === 'slider' && (
                <span className="font-semibold text-accent">
                  {opt.labels ? opt.labels[Number(values[opt.key]) - opt.min] : `${values[opt.key]}${opt.unit ?? ''}`}
                </span>
              )}
            </div>

            {opt.type === 'slider' && (
              <input
                id={`opt-${opt.key}`}
                type="range"
                min={opt.min}
                max={opt.max}
                step={opt.step}
                value={Number(values[opt.key])}
                onChange={(e) => onChange(opt.key, Number(e.target.value))}
                className="w-full cursor-pointer accent-accent"
              />
            )}

            {opt.type === 'number' && (
              <div className="flex items-center gap-2">
                <input
                  id={`opt-${opt.key}`}
                  type="number"
                  value={values[opt.key] ?? ''}
                  placeholder={opt.placeholder}
                  onChange={(e) => onChange(opt.key, e.target.value === '' ? '' : Number(e.target.value))}
                  className="field max-w-[200px] flex-1"
                />
                {opt.unit && <span className="text-mute">{opt.unit}</span>}
              </div>
            )}

            {opt.type === 'textarea' && (
              <textarea
                id={`opt-${opt.key}`}
                value={String(values[opt.key] ?? '')}
                placeholder={opt.placeholder}
                rows={opt.rows ?? 10}
                onChange={(e) => onChange(opt.key, e.target.value)}
                className="field resize-y leading-relaxed"
              />
            )}

            {opt.type === 'text' && (
              <input
                id={`opt-${opt.key}`}
                type={opt.inputType ?? 'text'}
                value={String(values[opt.key] ?? '')}
                placeholder={opt.placeholder}
                onChange={(e) => onChange(opt.key, e.target.value)}
                className="field"
              />
            )}

            {opt.type === 'choice' && (
              <div role="radiogroup" aria-label={opt.label} className="flex flex-wrap gap-2">
                {opt.choices.map((c) => {
                  const active = values[opt.key] === c;
                  return (
                    <button
                      key={c}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => onChange(opt.key, c)}
                      className={`min-h-11 cursor-pointer rounded-control border px-4 font-medium transition-colors ${
                        active ? 'border-accent bg-accent text-accent-ink' : 'border-line-strong bg-surface hover:bg-surface2'
                      }`}
                    >
                      {c}
                    </button>
                  );
                })}
              </div>
            )}

            {opt.hint && <p className="text-sm text-mute">{opt.hint}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}
