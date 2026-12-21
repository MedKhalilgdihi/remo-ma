import { readFileSync, readdirSync, statSync } from 'fs';
import path from 'path';
import { describe, expect, it } from 'vitest';

// next.config.ts limits /_next/image to a fixed list of qualities (Dec 2026,
// server load). A quality outside that list is NOT rounded by next/image: the
// page asks for it as is and the server answers 400, so the photo is blank.
// ProductGallery used quality={78} after the list went live, and the main
// photo of every product page stopped showing.

const ROOT = path.resolve(__dirname, '../..');
const SRC  = path.join(ROOT, 'src');

function allowedQualities(): number[] {
  const config = readFileSync(path.join(ROOT, 'next.config.ts'), 'utf8');
  const match  = config.match(/qualities:\s*\[([^\]]*)\]/);
  if (!match) throw new Error('images.qualities not found in next.config.ts');
  return match[1].split(',').map(s => Number(s.trim())).filter(n => Number.isInteger(n));
}

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap(name => {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) return name === '__tests__' ? [] : sourceFiles(full);
    return /\.(tsx|ts)$/.test(name) ? [full] : [];
  });
}

/** Every `quality={…}` prop in src, with the numbers written inside it. */
function qualityProps(): { where: string; expr: string; values: number[] }[] {
  return sourceFiles(SRC).flatMap(file => {
    const text = readFileSync(file, 'utf8');
    return [...text.matchAll(/\bquality=\{([^}]*)\}/g)].map(m => ({
      where:  `${path.relative(ROOT, file)}:${text.slice(0, m.index).split('\n').length}`,
      expr:   m[1].trim(),
      values: (m[1].match(/\b\d+\b/g) ?? []).map(Number),
    }));
  });
}

describe('next/image qualities', () => {
  it('next.config.ts declares the allowed list', () => {
    expect(allowedQualities().length).toBeGreaterThan(0);
  });

  it('every quality used in a component is allowed by next.config.ts', () => {
    const allowed = allowedQualities();
    const props   = qualityProps();
    expect(props.length).toBeGreaterThan(0);

    const wrong = props
      .filter(p => p.values.length === 0 || p.values.some(v => !allowed.includes(v)))
      .map(p => `${p.where}  quality={${p.expr}}`);

    expect(wrong, `allowed: ${allowed.join(', ')}`).toEqual([]);
  });
});
