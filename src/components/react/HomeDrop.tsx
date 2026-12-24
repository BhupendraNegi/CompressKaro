import { FileUp } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { suggestTools, type ToolLink } from '../../lib/suggest';
import { formatSize } from '../../lib/files';
import { takeFiles } from '../../lib/handoff';
import { copy } from '../../lib/copy';
import { ToolChoices } from './ToolChoices';

/** Start from the file: drop anything on the homepage, then pick what to do with it. */
export function HomeDrop({ tools }: { tools: ToolLink[] }) {
  const [files, setFiles] = useState<File[]>([]);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // The whole page is the target, so a near miss never opens the file in the tab.
  useEffect(() => {
    void takeFiles();
    const over = (e: DragEvent) => {
      if (!e.dataTransfer?.types.includes('Files')) return;
      e.preventDefault();
      setDragOver(true);
    };
    const leave = (e: DragEvent) => {
      if (!e.relatedTarget) setDragOver(false);
    };
    const drop = (e: DragEvent) => {
      if (!e.dataTransfer?.files.length) return;
      e.preventDefault();
      setDragOver(false);
      setFiles(Array.from(e.dataTransfer.files));
      inputRef.current?.scrollIntoView({ block: 'nearest' });
    };
    window.addEventListener('dragover', over);
    window.addEventListener('dragleave', leave);
    window.addEventListener('drop', drop);
    return () => {
      window.removeEventListener('dragover', over);
      window.removeEventListener('dragleave', leave);
      window.removeEventListener('drop', drop);
    };
  }, []);

  const choices = suggestTools(files, tools);
  const bytes = files.reduce((s, f) => s + f.size, 0);
  const pick = () => inputRef.current?.click();

  return (
    <div
      data-over={dragOver}
      className={`dropzone flex min-h-[240px] flex-col justify-center p-5 text-left md:p-7 ${files.length ? 'border border-solid border-line' : ''}`}
    >
      <input
        ref={inputRef}
        type="file"
        hidden
        multiple
        accept=".pdf,image/*,.txt,.md"
        onChange={(e) => {
          setFiles(Array.from(e.target.files ?? []));
          e.target.value = '';
        }}
      />
      {files.length === 0 ? (
        <div className="flex flex-col items-center text-center">
          <FileUp size={36} strokeWidth={1.6} className="mb-4 text-accent" aria-hidden="true" />
          <p className="t-h2">{copy.homeDropTitle}</p>
          <p className="mt-1 text-mute">{copy.homeDropHint}</p>
          <button type="button" onClick={pick} className="btn btn-primary mt-6">
            {copy.browse}
          </button>
        </div>
      ) : (
        <div aria-live="polite">
          <div className="mb-5 flex items-start justify-between gap-4">
            <p className="min-w-0">
              <span className="block truncate font-semibold">{files.length === 1 ? files[0].name : `${files.length} files`}</span>
              <span className="text-sm text-mute">{formatSize(bytes)}</span>
            </p>
            <button type="button" onClick={pick} className="btn-link flex-none">
              {copy.changeFile}
            </button>
          </div>
          {choices.length ? (
            <>
              <p className="t-h3 mb-3">Kya karna hai?</p>
              <ToolChoices tools={choices} files={files} />
            </>
          ) : (
            <p className="rounded-control border border-alert-line bg-alert p-4">{copy.homeMixed}</p>
          )}
        </div>
      )}
    </div>
  );
}
