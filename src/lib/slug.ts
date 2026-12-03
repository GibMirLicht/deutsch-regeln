/** Anchor id of a rule card from its German title: „Freier Dativ“ → `freier-dativ`, „Präpositionalobjekt“ → `praepositionalobjekt`. */
export function ruleSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}
