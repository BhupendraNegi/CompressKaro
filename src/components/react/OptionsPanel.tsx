import type { OptionValues, ToolOption } from '../../tools/types';

interface Props {
  options: ToolOption[];
  values: OptionValues;
  onChange: (key: string, value: string | number) => void;
}

/** Renders a tool's options schema: slider / number / text / choice pills. */
export function OptionsPanel({ options, values, onChange }: Props) {
  return (
    <div className="rounded-sheet border border-line bg-surface p-5">
      <p className="mb-4 text-xl leading-tight font-bold">Options</p>
      <div className="flex flex-col gap-[18px]">
        {options.map((opt) => (
          <div key={opt.key} className="flex flex-col gap-2">
            <div className="flex items-baseline justify-between gap-2.5">
              <label htmlFor={`opt-${opt.key}`} className="text-base font-semibold">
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
                  className="max-w-[200px] flex-1 rounded-sheet border border-line bg-bg px-3.5 py-[11px] text-lg text-ink focus:border-accent"
                />
                {opt.unit && <span className="text-base text-mute">{opt.unit}</span>}
              </div>
            )}

            {opt.type === 'textarea' && (
              <textarea
                id={`opt-${opt.key}`}
                value={String(values[opt.key] ?? '')}
                placeholder={opt.placeholder}
                rows={opt.rows ?? 10}
                onChange={(e) => onChange(opt.key, e.target.value)}
                className="w-full resize-y rounded-sheet border border-line bg-bg px-3.5 py-[11px] text-base leading-relaxed text-ink focus:border-accent"
              />
            )}

            {opt.type === 'text' && (
              <input
                id={`opt-${opt.key}`}
                type={opt.inputType ?? 'text'}
                value={String(values[opt.key] ?? '')}
                placeholder={opt.placeholder}
                onChange={(e) => onChange(opt.key, e.target.value)}
                className="w-full rounded-sheet border border-line bg-bg px-3.5 py-[11px] text-lg text-ink focus:border-accent"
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
                      className={`min-h-[38px] cursor-pointer rounded-press border px-4 py-[9px] text-base font-medium transition ${
                        active ? 'border-accent bg-accent text-accent-ink' : 'border-line bg-surface text-ink hover:border-accent'
                      }`}
                    >
                      {c}
                    </button>
                  );
                })}
              </div>
            )}

            {opt.hint && <p className="m-0 text-base text-mute">{opt.hint}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}
