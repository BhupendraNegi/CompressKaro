import type { ToolConfig } from '../tools/types';
import { matchesAccept } from './files';

/** The slice of a tool that islands need to link to it. */
export type ToolLink = Pick<ToolConfig, 'slug' | 'name' | 'category' | 'accept' | 'multi' | 'maxFiles'>;

export const toToolLink = ({ slug, name, category, accept, multi, maxFiles }: ToolConfig): ToolLink => ({ slug, name, category, accept, multi, maxFiles });

/** Most likely next steps first; everything else keeps registry order. */
const PRIORITY = [
  'compress-pdf', 'compress-image', 'sign-pdf', 'images-to-pdf', 'resize-image', 'split-pdf',
  'pdf-to-images', 'convert-image', 'protect-pdf', 'crop-image', 'merge-pdf', 'strip-exif',
];

const rank = (slug: string) => {
  const i = PRIORITY.indexOf(slug);
  return i === -1 ? PRIORITY.length : i;
};

/** Tools that can take exactly these files, best guesses first. */
export function suggestTools<T extends ToolLink>(files: File[], tools: T[]): T[] {
  if (!files.length) return [];
  return tools
    .filter((t) => (t.multi || files.length === 1) && files.length <= (t.maxFiles ?? 25) && files.every((f) => matchesAccept(f, t.accept)))
    .sort((a, b) => rank(a.slug) - rank(b.slug));
}
