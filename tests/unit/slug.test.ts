import { describe, expect, it } from 'vitest';
import { ruleSlug } from '../../src/lib/slug.ts';

describe('ruleSlug', () => {
  it('turns a German rule title into an anchor id', () => {
    expect(ruleSlug('Freier Dativ')).toBe('freier-dativ');
    expect(ruleSlug('Präpositionalobjekt oder adverbiale Bestimmung')).toBe('praepositionalobjekt-oder-adverbiale-bestimmung');
    expect(ruleSlug('Akkusativ- und Genitivobjekt in der Rechtssprache')).toBe('akkusativ-und-genitivobjekt-in-der-rechtssprache');
    expect(ruleSlug('von statt Genitivattribut')).toBe('von-statt-genitivattribut');
  });
});
