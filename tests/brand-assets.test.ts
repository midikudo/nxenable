import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { brandWordmarkSvg, brandIconSvg } from '@/lib/brand';
describe('EXNABLE visual identity', () => {
  it.each(['light','dark'] as const)('matches generated %s wordmark to shared geometry', tone => {
    const svg=readFileSync('public/brand/logo-'+tone+'.svg','utf8').trim();
    expect(svg).toBe(brandWordmarkSvg(tone));
    expect(svg).not.toMatch(/<text\b|<script\b|<image\b|\bhref=/i);
  });
  it('uses same icon geometry in sidebar and favicon', () => {
    expect(readFileSync('public/brand/icon.svg','utf8').trim()).toBe(brandIconSvg());
    expect(readFileSync('public/favicon.svg','utf8').trim()).toBe(brandIconSvg());
  });
  it('contains valid favicon and Apple touch asset signatures', () => {
    expect(readFileSync('public/favicon.ico').subarray(0,4).toString('hex')).toBe('00000100');
    expect(readFileSync('public/apple-touch-icon.png').subarray(0,8).toString('hex')).toBe('89504e470d0a1a0a');
  });
});
