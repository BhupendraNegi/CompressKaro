import { useState } from 'react';
import type { ToolLink } from '../../lib/suggest';
import { openToolWith } from '../../lib/handoff';
import { base } from '../../lib/paths';

interface Props {
  tools: ToolLink[];
  files: File[];
}

const FIRST = 6;

/** Coloured slips that open a tool with these files already loaded. */
export function ToolChoices({ tools, files }: Props) {
  const [showAll, setShowAll] = useState(false);
  const shown = showAll ? tools : tools.slice(0, FIRST);

  return (
    <div>
      <ul className="m-0 grid list-none grid-cols-2 gap-2 p-0">
        {shown.map((t) => (
          <li key={t.slug} data-sheet={t.category}>
            <a
              href={`${base}${t.slug}/`}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey) return;
                e.preventDefault();
                void openToolWith(t.slug, files);
              }}
              className="flex min-h-12 items-center rounded-sheet bg-(--sheet) px-3.5 py-2 text-[17px] leading-tight font-semibold text-ink no-underline hover:bg-ink hover:text-bg"
            >
              {t.name}
            </a>
          </li>
        ))}
      </ul>
      {tools.length > FIRST && !showAll && (
        <button type="button" onClick={() => setShowAll(true)} className="mt-3 cursor-pointer border-none bg-transparent p-0 py-1 font-semibold text-accent underline underline-offset-4">
          Show {tools.length - FIRST} more
        </button>
      )}
    </div>
  );
}
