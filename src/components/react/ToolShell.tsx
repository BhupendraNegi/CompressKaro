import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import type { OptionValues, ToolConfig, ToolOutput } from '../../tools/types';
import { runTool } from '../../lib/workers/client';
import { friendlyError } from '../../lib/errors';
import { SOFT_SIZE_LIMIT, formatSize, matchesAccept } from '../../lib/files';
import { acceptHint, copy } from '../../lib/copy';
import { FileList } from './FileList';
import { OptionsPanel } from './OptionsPanel';
import { takeFiles } from '../../lib/handoff';
import { suggestTools, type ToolLink } from '../../lib/suggest';
import { ShrinkBars } from './ShrinkBars';
import { ToolChoices } from './ToolChoices';
import { toolPanels } from './toolPanels';

type Phase = 'empty' | 'ready' | 'processing' | 'done' | 'error';

interface Props {
  config: ToolConfig;
  /** Every live tool, for the "do more with this file" links */
  tools: ToolLink[];
}

const defaultOptions = (config: ToolConfig): OptionValues => {
  const values: OptionValues = {};
  for (const opt of config.options) {
    if (opt.type === 'slider') values[opt.key] = opt.def;
    else if (opt.type === 'choice') values[opt.key] = opt.def ?? opt.choices[0];
    else values[opt.key] = opt.def ?? '';
  }
  return values;
};

/**
 * The single tool island (docs/Architecture.md §3, Rule 3): dropzone → files +
 * options → worker-driven progress → download. Every tool renders through it.
 */
export function ToolShell({ config, tools }: Props) {
  const [phase, setPhase] = useState<Phase>('empty');
  const [files, setFiles] = useState<File[]>([]);
  const [values, setValues] = useState<OptionValues>(() => defaultOptions(config));
  const [progress, setProgress] = useState(0);
  const [outputs, setOutputs] = useState<ToolOutput[]>([]);
  const [error, setError] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const [notice, setNotice] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const inputBytes = useMemo(() => files.reduce((s, f) => s + f.size, 0), [files]);
  const outputBytes = useMemo(() => outputs.reduce((s, o) => s + o.blob.size, 0), [outputs]);

  const addFiles = (incoming: File[]) => {
    if (!incoming.length) return;
    const accepted = incoming.filter((f) => matchesAccept(f, config.accept));
    const rejected = incoming.filter((f) => !matchesAccept(f, config.accept));
    const huge = accepted.find((f) => f.size > SOFT_SIZE_LIMIT);
    setNotice(
      rejected.length
        ? `“${rejected[0].name}” isn’t supported here — this tool takes ${acceptHint(config.accept)}.`
        : huge
          ? `“${huge.name}” is ${formatSize(huge.size)}. Files this large are processed in your device’s memory and may be slow.`
          : '',
    );
    if (!accepted.length) return;
    let next = config.multi ? [...files, ...accepted] : accepted.slice(-1);
    const cap = config.maxFiles ?? 25;
    if (next.length > cap) next = next.slice(0, cap);
    setFiles(next);
    setPhase('ready');
  };

  // Files dropped on the homepage, or handed on from another tool's result.
  useEffect(() => {
    void takeFiles().then(addFiles);
  }, []);

  const openPicker = () => inputRef.current?.click();

  const start = async () => {
    setPhase('processing');
    setProgress(0);
    try {
      const result = await runTool(config.slug, files, values, setProgress);
      setOutputs(result);
      setPhase('done');
    } catch (err) {
      setError(friendlyError(err instanceof Error ? err.message : String(err)));
      setPhase('error');
    }
  };

  const download = (output: ToolOutput) => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(output.blob);
    a.download = output.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };

  const reset = () => {
    setFiles([]);
    setOutputs([]);
    setProgress(0);
    setError('');
    setValues(defaultOptions(config));
    setPhase('empty');
  };

  const outputFiles = useMemo(() => outputs.map((o) => new File([o.blob], o.name, { type: o.blob.type })), [outputs]);
  const nextTools = suggestTools(outputFiles, tools.filter((t) => t.slug !== config.slug));

  // Only compress tools promise a smaller file, so only they own up when it isn't.
  const compresses = config.verb === 'Compress';
  const shrunk = outputBytes < inputBytes;
  const notSmaller = compresses && !shrunk;

  const Panel = files[0] && toolPanels[config.slug];
  // Options sit beside the file, unless there are none or they include long-form text.
  const beside = files.length > 0 && config.options.length > 0 && !config.options.some((o) => o.type === 'textarea');

  const primary = 'cursor-pointer rounded-press border-none bg-accent font-bold text-accent-ink hover:underline hover:underline-offset-4';
  const secondary = 'h-14 cursor-pointer rounded-press border-2 border-ink bg-transparent px-6 text-lg font-semibold text-ink hover:bg-ink hover:text-bg';
  const sheet = 'rounded-sheet border border-line bg-surface';
  const focusHeading = (el: HTMLElement | null) => el?.focus();

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        hidden
        multiple={config.multi}
        accept={config.accept}
        onChange={(e) => {
          addFiles(Array.from(e.target.files ?? []));
          e.target.value = '';
        }}
      />

      {notice && (
        <p role="status" className="mt-0 mb-3 rounded-sheet border border-ink bg-alert px-4 py-3 text-ink">
          {notice}
        </p>
      )}

      {phase === 'empty' && (
        <div
          role="button"
          tabIndex={0}
          aria-label={`${config.multi ? copy.dropTitleMulti : copy.dropTitleSingle}, or press Enter to choose`}
          onClick={openPicker}
          onKeyDown={(e) => e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), openPicker())}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            addFiles(Array.from(e.dataTransfer.files ?? []));
          }}
          className={`flex min-h-[320px] cursor-pointer flex-col items-center justify-center rounded-sheet border-2 border-dashed px-6 py-12 text-center ${
            dragOver ? 'border-accent bg-accent-soft' : 'border-ink bg-surface'
          }`}
        >
          <p className="m-0 text-[clamp(30px,5vw,46px)] leading-none font-extrabold transition-[font-stretch] duration-300" style={{ fontStretch: dragOver ? '75%' : '110%' }}>
            {config.multi ? copy.dropTitleMulti : copy.dropTitleSingle}
          </p>
          <p className="mt-3 mb-0 text-lg text-mute">
            Takes {acceptHint(config.accept)}
            {config.multi && `, up to ${config.maxFiles ?? 25} at once`}
          </p>
          <span className={`mt-7 inline-flex h-14 items-center px-8 text-lg ${primary}`}>{config.multi ? copy.browse : copy.browseSingle}</span>
          {config.optionalFile && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setPhase('ready');
              }}
              className="mt-5 cursor-pointer border-none bg-transparent p-1 font-semibold text-accent underline underline-offset-4"
            >
              {copy.skipFile}
            </button>
          )}
        </div>
      )}

      {phase === 'ready' && (
        <div className={`grid items-start gap-4 ${beside ? 'lg:grid-cols-[minmax(0,1fr)_360px]' : ''}`}>
          {files.length > 0 && (
            <div className="flex min-w-0 flex-col gap-4">
              <FileList
                files={files}
                multi={config.multi}
                onReorder={setFiles}
                onRemove={(i) => {
                  const next = files.filter((_, idx) => idx !== i);
                  setFiles(next);
                  if (!next.length) setPhase('empty');
                }}
                onAddMore={openPicker}
              />
              {Panel && (
                <Suspense fallback={<p className={`m-0 p-5 text-mute ${sheet}`}>Loading previews…</p>}>
                  <Panel.component
                    file={files[0]}
                    values={values}
                    onChange={(key: string, value: string | number) => setValues((prev) => ({ ...prev, [key]: value }))}
                    {...Panel.props}
                  />
                </Suspense>
              )}
            </div>
          )}
          {/* Stacked, the wrapper dissolves so the action can stick to the bottom of the screen on phones. */}
          <div className={`contents ${beside ? 'lg:sticky lg:top-4 lg:flex lg:flex-col lg:gap-4' : ''}`}>
            {config.options.length > 0 && (
              <OptionsPanel options={config.options} values={values} onChange={(k, v) => setValues({ ...values, [k]: v })} />
            )}
            <div className="sticky bottom-0 z-10 -mx-5 bg-bg px-5 py-3 lg:static lg:m-0 lg:bg-transparent lg:p-0">
              <button type="button" onClick={start} className={`h-16 w-full text-[22px] ${primary}`}>
                {config.verb} {copy.actionSuffix}
              </button>
            </div>
          </div>
        </div>
      )}

      {phase === 'processing' && (
        <div className={`flex min-h-[320px] flex-col justify-center px-6 py-12 md:px-12 ${sheet}`} aria-live="polite">
          {/* The words squeeze as the work gets done: 125% wide at the start, 75% at the end. */}
          <p className="m-0 text-[clamp(40px,8.5vw,96px)] leading-none font-extrabold whitespace-nowrap transition-[font-stretch] duration-300" style={{ fontStretch: `${125 - progress / 2}%` }}>
            {copy.processing}
          </p>
          <div className="mt-7 h-4 overflow-hidden rounded-sheet bg-surface2">
            <div
              role="progressbar"
              aria-label="Progress"
              aria-valuenow={progress}
              aria-valuemin={0}
              aria-valuemax={100}
              className="h-full bg-accent transition-[width] duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="mt-3 mb-0 flex justify-between gap-4">
            <span className="text-mute">{copy.processingNote}</span>
            <span className="font-bold tabular-nums">{progress}%</span>
          </p>
        </div>
      )}

      {phase === 'done' && (
        <div className={`grid gap-x-12 gap-y-10 px-6 py-9 md:px-10 lg:grid-cols-[minmax(0,1fr)_360px] ${sheet}`}>
          <div className="min-w-0">
            <h2 ref={focusHeading} tabIndex={-1} className="m-0 text-[clamp(38px,6vw,64px)] leading-[0.95] font-extrabold outline-none">
              {notSmaller ? copy.notSmaller : copy.done}
            </h2>
            <p className="mt-2 mb-0 text-lg text-mute">
              {notSmaller ? copy.notSmallerNote : outputs.length > 1 ? copy.doneNoteMulti(outputs.length) : copy.doneNoteSingle}
            </p>

            {compresses && shrunk && <ShrinkBars before={inputBytes} after={outputBytes} />}

            <ul className="m-0 mt-6 flex list-none flex-col border-t border-line p-0">
              {outputs.map((o) => (
                <li key={o.name} className="flex items-baseline justify-between gap-4 border-b border-line py-2.5">
                  <span className="min-w-0 font-semibold break-words">{o.name}</span>
                  <span className="flex-none text-mute">{formatSize(o.blob.size)}</span>
                </li>
              ))}
            </ul>

            <div className="mt-7 flex flex-wrap gap-3">
              <button type="button" onClick={() => outputs.forEach(download)} className={`max-sm:w-full ${notSmaller ? secondary : `h-14 px-9 text-lg ${primary}`}`}>
                {notSmaller ? copy.downloadAnyway : outputs.length > 1 ? copy.downloadAll : copy.download}
              </button>
              {config.options.length > 0 && (
                <button type="button" onClick={() => setPhase('ready')} className={`whitespace-nowrap max-sm:flex-1 max-sm:px-1 ${secondary}`}>
                  {copy.changeSettings}
                </button>
              )}
              <button type="button" onClick={reset} className={`whitespace-nowrap max-sm:flex-1 max-sm:px-1 ${secondary}`}>
                {copy.startOver}
              </button>
            </div>
            <p className="mt-5 mb-0 text-mute">{copy.privacyFootnote}</p>
          </div>

          {!notSmaller && nextTools.length > 0 && (
            <div>
              <h3 className="mt-0 mb-3 text-[22px] leading-tight font-bold">{copy.nextTitle}</h3>
              <ToolChoices tools={nextTools} files={outputFiles} />
            </div>
          )}
        </div>
      )}

      {phase === 'error' && (
        <div className={`px-6 py-10 md:px-10 ${sheet}`} role="alert">
          <h2 ref={focusHeading} tabIndex={-1} className="m-0 text-[clamp(32px,5vw,48px)] leading-none font-extrabold outline-none">
            {copy.errorTitle}
          </h2>
          <p className="mt-3 mb-0 max-w-[60ch] text-lg">{error}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <button type="button" onClick={() => setPhase('ready')} className={`h-14 px-9 text-lg ${primary}`}>
              {copy.tryAgain}
            </button>
            <button type="button" onClick={reset} className={secondary}>
              {copy.startOver}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
