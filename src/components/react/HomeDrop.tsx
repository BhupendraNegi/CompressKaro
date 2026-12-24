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
      className={`flex min-h-[300px] flex-col justify-center rounded-sheet border-2 border-dashed bg-surface p-6 text-ink lg:min-h-[360px] ${
        dragOver ? 'border-accent bg-accent-soft' : 'border-ink'
      }`}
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
        <div className="text-center">
          <p className="m-0 text-[34px] leading-none font-extrabold transition-[font-stretch] duration-300" style={{ fontStretch: dragOver ? '75%' : '100%' }}>
            {copy.homeDropTitle}
          </p>
          <p className="mt-2 mb-0 text-lg text-mute">{copy.homeDropHint}</p>
          <button type="button" onClick={pick} className="mt-6 h-14 cursor-pointer rounded-press border-none bg-accent px-8 text-lg font-bold text-accent-ink hover:underline hover:underline-offset-4">
            {copy.browse}
          </button>
        </div>
      ) : (
        <div aria-live="polite">
          <div className="mb-5 flex items-start justify-between gap-4">
            <p className="m-0 min-w-0 leading-snug">
              <span className="block truncate text-xl font-bold">{files.length === 1 ? files[0].name : `${files.length} files`}</span>
              <span className="text-mute">{formatSize(bytes)}</span>
            </p>
            <button type="button" onClick={pick} className="flex-none cursor-pointer border-none bg-transparent p-0 py-0.5 font-semibold text-accent underline underline-offset-4">
              {copy.changeFile}
            </button>
          </div>
          {choices.length ? (
            <>
              <p className="mt-0 mb-2 text-lg font-semibold">Kya karna hai?</p>
              <ToolChoices tools={choices} files={files} />
            </>
          ) : (
            <p className="m-0 rounded-sheet bg-alert p-4">{copy.homeMixed}</p>
          )}
        </div>
      )}
    </div>
  );
}
