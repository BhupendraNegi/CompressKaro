import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { CircleCheck, FileUp } from 'lucide-react';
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
        <p role="status" className="mb-3 rounded-control border border-alert-line bg-alert px-4 py-3">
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
          data-over={dragOver}
          className="dropzone flex min-h-[300px] cursor-pointer flex-col items-center justify-center px-6 py-10 text-center"
        >
          <FileUp size={36} strokeWidth={1.6} className="mb-4 text-accent" aria-hidden="true" />
          <p className="t-h2">{config.multi ? copy.dropTitleMulti : copy.dropTitleSingle}</p>
          <p className="mt-1 text-mute">
            Takes {acceptHint(config.accept)}
            {config.multi && `, up to ${config.maxFiles ?? 25} at once`}
          </p>
          <span className="btn btn-primary mt-6">{config.multi ? copy.browse : copy.browseSingle}</span>
          {config.optionalFile && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setPhase('ready');
              }}
              className="btn-link mt-4"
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
                <Suspense fallback={<p className="card p-5 text-mute">Loading previews…</p>}>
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
              <button type="button" onClick={start} className={`btn btn-primary w-full ${beside ? '' : 'lg:mx-auto lg:flex lg:w-[320px]'}`}>
                {config.verb} {copy.actionSuffix}
              </button>
            </div>
          </div>
        </div>
      )}

      {phase === 'processing' && (
        <div className="card flex min-h-[300px] flex-col justify-center px-6 py-10" aria-live="polite">
          <div className="mx-auto w-full max-w-[520px]">
            <div className="flex items-baseline justify-between gap-4">
              <p className="t-h2">{copy.processing}</p>
              <span className="font-semibold tabular-nums">{progress}%</span>
            </div>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-surface2">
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
            <p className="mt-4 text-mute">{copy.processingNote}</p>
          </div>
        </div>
      )}

      {phase === 'done' && (
        <div className="card grid gap-x-12 gap-y-10 p-5 md:p-8 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="min-w-0">
            <h2 ref={focusHeading} tabIndex={-1} className="t-h2 flex items-center gap-2.5 outline-none">
              {!notSmaller && <CircleCheck size={26} strokeWidth={2} className="flex-none text-success" aria-hidden="true" />}
              {notSmaller ? copy.notSmaller : copy.done}
            </h2>
            <p className="mt-1 text-mute">
              {notSmaller ? copy.notSmallerNote : outputs.length > 1 ? copy.doneNoteMulti(outputs.length) : copy.doneNoteSingle}
            </p>

            {compresses && shrunk && <ShrinkBars before={inputBytes} after={outputBytes} />}

            <ul className="mt-6 divide-y divide-line border-y border-line">
              {outputs.map((o) => (
                <li key={o.name} className="flex items-baseline justify-between gap-4 py-3">
                  <span className="min-w-0 font-semibold break-words">{o.name}</span>
                  <span className="flex-none text-mute">{formatSize(o.blob.size)}</span>
                </li>
              ))}
            </ul>

            <div className="mt-6 flex flex-wrap gap-3">
              <button type="button" onClick={() => outputs.forEach(download)} className={`btn max-sm:w-full ${notSmaller ? 'btn-secondary' : 'btn-primary'}`}>
                {notSmaller ? copy.downloadAnyway : outputs.length > 1 ? copy.downloadAll : copy.download}
              </button>
              {config.options.length > 0 && (
                <button type="button" onClick={() => setPhase('ready')} className="btn btn-secondary max-sm:flex-1 max-sm:px-1">
                  {copy.changeSettings}
                </button>
              )}
              <button type="button" onClick={reset} className="btn btn-secondary max-sm:flex-1 max-sm:px-1">
                {copy.startOver}
              </button>
            </div>
            <p className="mt-5 text-sm text-mute">{copy.privacyFootnote}</p>
          </div>

          {!notSmaller && nextTools.length > 0 && (
            <div>
              <h3 className="t-h3 mb-3">{copy.nextTitle}</h3>
              <ToolChoices tools={nextTools} files={outputFiles} />
            </div>
          )}
        </div>
      )}

      {phase === 'error' && (
        <div className="card p-5 md:p-8" role="alert">
          <h2 ref={focusHeading} tabIndex={-1} className="t-h2 outline-none">
            {copy.errorTitle}
          </h2>
          <p className="mt-2 max-w-[60ch]">{error}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button type="button" onClick={() => setPhase('ready')} className="btn btn-primary">
              {copy.tryAgain}
            </button>
            <button type="button" onClick={reset} className="btn btn-secondary">
              {copy.startOver}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
