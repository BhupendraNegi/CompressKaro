import { formatSize } from '../../lib/files';

/** Before and after, drawn to scale. The new size is set squeezed, like the file. */
export function ShrinkBars({ before, after }: { before: number; after: number }) {
  const percent = Math.round((after / before) * 100);
  return (
    <div className="mt-6">
      <p className="m-0 flex flex-wrap items-baseline gap-x-4 leading-none font-extrabold">
        <span className="wide text-[clamp(28px,4.5vw,44px)] text-mute line-through decoration-2">{formatSize(before)}</span>
        <span className="tight text-[clamp(56px,9vw,88px)] text-accent">{formatSize(after)}</span>
      </p>
      <div className="mt-3 h-4 rounded-sheet bg-surface2" aria-hidden="true">
        <div className="h-full rounded-sheet bg-accent" style={{ width: `${Math.max(1, percent)}%`, animation: 'ck-shrink 0.9s cubic-bezier(0.7, 0, 0.2, 1) 0.15s backwards' }} />
      </div>
      <p className="mt-2 mb-0 text-lg font-semibold">{100 - percent}% smaller</p>
    </div>
  );
}
