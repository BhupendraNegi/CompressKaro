import { describe, expect, it } from 'vitest';
import { tools } from '../tools/registry';
import { suggestTools } from './suggest';

const file = (name: string, type: string) => new File([], name, { type });
const pdf = file('a.pdf', 'application/pdf');
const jpg = file('a.jpg', 'image/jpeg');
const slugs = (files: File[]) => suggestTools(files, tools).map((t) => t.slug);

describe('suggestTools', () => {
  it('leads with compressing for a single PDF and offers no image tools', () => {
    expect(slugs([pdf])[0]).toBe('compress-pdf');
    expect(slugs([pdf])).not.toContain('compress-image');
  });

  it('offers only multi-file tools for several files', () => {
    expect(slugs([pdf, pdf])).toEqual(['merge-pdf']);
    expect(slugs([jpg, jpg]).slice(0, 2)).toEqual(['compress-image', 'images-to-pdf']);
    expect(slugs([jpg, jpg])).not.toContain('resize-image');
  });

  it('respects the file cap', () => {
    expect(slugs(Array(26).fill(pdf))).toEqual([]);
  });

  it('offers nothing for mixed or unsupported files', () => {
    expect(slugs([pdf, jpg])).toEqual([]);
    expect(slugs([file('a.docx', 'application/msword')])).toEqual([]);
    expect(slugs([])).toEqual([]);
  });
});
