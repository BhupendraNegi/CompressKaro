import { formatSize } from '../../lib/files';

/** Before and after sizes, with a bar drawn to scale. */
export function ShrinkBars({ before, after }: { before: number; after: number }) {
  const percent = Math.round((after / before) * 100);
  return (
    <div className="mt-6">
      <p className="flex flex-wrap items-baseline justify-between gap-x-4">
        <span>
          <span className="text-mute">{formatSize(before)} to </span>
          <span className="t-h2">{formatSize(after)}</span>
        </span>
        <span className="font-semibold text-success">{100 - percent}% smaller</span>
      </p>
      <div className="mt-2 h-2 rounded-full bg-surface2" aria-hidden="true">
        <div className="h-full rounded-full bg-success" style={{ width: `${Math.max(1, percent)}%`, animation: 'ck-shrink 0.6s ease-out backwards' }} />
      </div>
    </div>
  );
}
