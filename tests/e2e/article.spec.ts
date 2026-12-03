import { expect, test } from '@playwright/test';

test('article page: German text with Russian translation, bilingual tables, sentence analysis', async ({ page }) => {
  await page.goto('satz/satzglieder/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Satzglieder');
  await expect(page.locator('h1 .tr[lang="ru"]')).toHaveText('Члены предложения');

  // A paragraph: German first, its Russian translation right below.
  const para = page.locator('.bi').first();
  await expect(para.locator('p.de[lang="de"]')).toContainText('Ein Satzglied besteht');
  await expect(para.locator('p.tr[lang="ru"]')).toContainText('Член предложения состоит');

  // Table cells hold the translation in the same cell, in italics.
  const cell = page.locator('table.bitable td').filter({ hasText: 'Subjekt' }).first();
  await expect(cell.locator('.tr[lang="ru"]')).toHaveText('Подлежащее');
  await expect(cell.locator('.tr')).toHaveCSS('font-style', 'italic');

  // Sentence analysis: every part carries its label; the translation follows.
  const row = page.locator('.analysis-row').first();
  await expect(row.locator('.part-cell')).toHaveCount(4);
  await expect(row.locator('.part-cell').first()).toContainText('Subjekt');
  await expect(row.locator('.part-cell').first()).toContainText('подлежащее');
  await expect(row.locator('.part-cell').first().locator('.part')).toHaveText('Anna');
  await expect(row.locator('.translation')).toContainText('Анна сегодня покупает хлеб.');

  // Nothing overflows the viewport sideways (phone included).
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);

  // Links to the subsections use the base path.
  await page.locator('ul.children').getByRole('link', { name: 'Prädikat' }).click();
  await expect(page).toHaveURL(/\/deutsch-regeln\/satz\/satzglieder\/praedikat\/$/);
  await expect(page.locator('table.bitable tbody tr')).toHaveCount(8);
});

test('tables fit the screen without sideways scrolling', async ({ page }) => {
  await page.goto('satz/satzglieder/');
  for (const table of await page.locator('table.bitable').all()) {
    const overflow = await table.evaluate((t) => t.scrollWidth - t.clientWidth);
    expect(overflow).toBeLessThanOrEqual(1);
  }
});

test('all content cards have the same width; a subtopic is one card', async ({ page }) => {
  await page.goto('satz/satzglieder/');
  const widths = await page
    .locator('main .sl-markdown-content > :is(.bi, .rule, blockquote.ex, table.bitable, .analysis, ul.children, ul.see-also)')
    .evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().width)));
  expect(widths.length).toBeGreaterThanOrEqual(3);
  expect(new Set(widths).size).toBe(1);
  const rule = page.locator('.rule').first();
  await expect(rule.locator('.bi').first()).toContainText('Satzglied');
  await expect(rule.locator('.bi', { hasText: 'Umstellprobe' })).toHaveCount(1);
  await expect(rule.locator('blockquote.ex')).toContainText('Am Montag beginnt');
  await expect(rule.locator('table.bitable')).toHaveCount(1);
});

for (const path of ['satz/satzglieder/', 'satz/satzglieder/subjekt/', 'satz/satzglieder/praedikat/', 'satz/satzglieder/objekte/', 'satz/satzglieder/adverbiale/', 'satz/satzglieder/attribute/']) {
  test(`${path}: no paragraph, table or example outside a card; tables inside a card have no frame of their own`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator('main .sl-markdown-content > :is(.bi, blockquote.ex, table.bitable)')).toHaveCount(0);
    for (const table of await page.locator('.rule > table.bitable').all()) {
      expect(await table.evaluate((t) => getComputedStyle(t).borderTopStyle)).toBe('none');
    }
  });
}

for (const [path, title] of [
  ['satz/satzglieder/objekte/', 'Objekte'],
  ['satz/satzglieder/adverbiale/', 'Adverbiale Bestimmungen'],
  ['satz/satzglieder/attribute/', 'Attribute'],
] as const) {
  test(`${title}: renders, rule cards carry title and level, fits the screen`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toContainText(title);
    const titled = page.locator('.rule h3.rule-title').filter({ has: page.locator('.level') });
    expect(await titled.count()).toBeGreaterThan(3);
    await expect(page.locator('.analysis-row')).toHaveCount(3);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
}

test('"Siehe auch" lists rules of other chapters; titled rule cards have anchors', async ({ page }) => {
  await page.goto('satz/satzglieder/objekte/');
  const seeAlso = page.locator('ul.see-also');
  await expect(seeAlso).toContainText('Zwei Objekte und ihre Reihenfolge');
  await expect(seeAlso).toContainText('Kapitel „Wortstellung“');
  // The word-order article does not exist yet, so the item is marked as coming, not a broken link.
  await expect(seeAlso.locator('a')).toHaveCount(0);
  await expect(seeAlso).toContainText('(folgt)');
  await expect(page.locator('.rule#freier-dativ')).toHaveCount(1);
  await expect(page.locator('.rule h3.rule-title', { hasText: 'Zwei Objekte' })).toHaveCount(0);
});
