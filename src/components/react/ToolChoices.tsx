import { useState } from 'react';
import type { ToolLink } from '../../lib/suggest';
import { openToolWith } from '../../lib/handoff';
import { base } from '../../lib/paths';

interface Props {
  tools: ToolLink[];
  files: File[];
}

const FIRST = 6;

/** Links that open a tool with these files already loaded. */
export function ToolChoices({ tools, files }: Props) {
  const [showAll, setShowAll] = useState(false);
  const shown = showAll ? tools : tools.slice(0, FIRST);

  return (
    <div>
      <ul className="grid grid-cols-2 gap-2">
        {shown.map((t) => (
          <li key={t.slug}>
            <a
              href={`${base}${t.slug}/`}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey) return;
                e.preventDefault();
                void openToolWith(t.slug, files);
              }}
              className="flex min-h-12 items-center rounded-control border border-line bg-surface px-3.5 py-2 leading-tight font-medium transition-colors hover:border-accent hover:bg-accent-soft"
            >
              {t.name}
            </a>
          </li>
        ))}
      </ul>
      {tools.length > FIRST && !showAll && (
        <button type="button" onClick={() => setShowAll(true)} className="btn-link mt-2">
          Show {tools.length - FIRST} more
        </button>
      )}
    </div>
  );
}
