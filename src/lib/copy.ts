/**
 * Centralized UI voice (docs/Design-System.md §1). Hinglish is the brand
 * default; keeping every string here makes an English-only switch cheap.
 */
export const copy = {
  dropTitleMulti: 'Drop your files here',
  dropTitleSingle: 'Drop your file here',
  homeDropTitle: 'Drop a PDF or photo',
  homeDropHint: 'We’ll show you what you can do with it.',
  homeMixed: 'No tool takes these files together. Drop either PDFs or images, up to 25 at a time.',
  browse: 'Choose files',
  browseSingle: 'Choose a file',
  addMore: 'Add more files',
  changeFile: 'Change file',
  skipFile: 'No file? Just start typing instead',
  reorderHint: 'Drag to reorder. Files merge from top to bottom.',
  optionsLabel: 'Options',
  actionSuffix: 'Karo',
  processing: 'Ho raha hai…',
  processingNote: 'Your device is doing the work. Nothing is uploaded.',
  done: 'Ho gaya!',
  doneNoteSingle: 'Your file is ready.',
  doneNoteMulti: (n: number) => `${n} files are ready.`,
  notSmaller: 'Pehle se chhoti hai!',
  notSmallerNote: 'The compressed version came out no smaller, so your original is the better one to keep.',
  download: 'Download',
  downloadAll: 'Download all',
  downloadAnyway: 'Download anyway',
  changeSettings: 'Change settings',
  startOver: 'Start over',
  nextTitle: 'Do more with this file',
  privacyFootnote: 'Processed on your device. Nothing was uploaded.',
  errorTitle: 'Arre, kuch gadbad ho gayi.',
  tryAgain: 'Try again',
};

export const acceptHint = (accept: string): string => {
  if (accept.includes('image')) return 'JPG, PNG or WebP';
  if (accept === '.pdf') return 'PDF files';
  return 'text files (.txt, .md)';
};
