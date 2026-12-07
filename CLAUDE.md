# deutsch-regeln

Requirements: SPEC.md. Stages and status: PLAN.md. Talk to the owner in Russian; code, docs and commits in English.

## Commands
Created in PLAN stage 1:
- `npm run check` — astro check + content checks (schema, every example word in dictionary)
- `npm test` — Vitest
- `npm run e2e` — Playwright, desktop and phone viewports

## Git
- One PLAN.md stage = one branch `stage-<N>-<slug>` + one PR to `main`. The owner decides, Claude executes: merge a PR only after the owner's explicit go-ahead in chat for that PR. Never push to `main` directly.
- When asking for a decision, explain in plain words what the PR changes for the owner and what happens after the merge.
- A PR that changes what the site shows: send the owner a preview (screenshots of the changed pages, desktop and phone, via SendUserFile; not in the PR) before asking whether to merge.
- Run all three commands before opening the PR. Update the stage status in PLAN.md in the same PR; "done" only with the commands run and their output in the PR description. No screenshots.
- Commit style: `feat:`, `fix:`, `content:`, `docs:`, `chore:`, `test:`.

## Architecture
- Starlight (Astro) + TypeScript, static output, no server. Override Starlight components instead of forking it.
- Rule articles: MDX in `src/content/docs/`, folder tree = rule tree. Dictionary: JSON in `data/dictionary/`.
- Translations are per-language maps (`{de, ru}`), never two hard-coded fields: English comes later.
- Rules search: Pagefind with weights. Dictionary search: own form → lemma index, chunked, lazy-loaded.

## Content
- New or changed articles get `status: unreviewed`; set `reviewed` only after the owner approves.
- Article texts are written top-down along `docs/outline.md` and approved by the owner in chat before they are coded into MDX. Approved texts are saved in `docs/texts/` (one file per top-level branch) so they survive between sessions.
- Text style: impersonal, as short as possible, only the essence of the rule; no general explanations (e.g. what a sentence is). Terms are explained concretely (with types and examples), not just named. Tables are translated cell by cell: the RU translation sits in the same cell under the German, in italics and a smaller font (all tables, present and future). Examples that analyse a sentence label each part above it. Blocks follow meaning, not line breaks: a rule and the examples that illustrate it share one card (`<Rule>`). One node per review round unless the owner asks for several at once.
- Coverage: every rule of the topic up to C2 (owner, 2026-11-23). The core of the rule comes first; rarer and finer points follow as rule cards (`<Rule title level>`), each with its level, with no "advanced" heading above them.
- Owner review rules (2026-11-23), applied to every topic:
  - Each term is explained where it first appears, also in the RU text (what a Präpositionalobjekt is, what an Adverbiale is).
  - Each rule card says plainly what it is in terms of the topic ("… ist ein zusätzliches Dativobjekt", "… ist eine adverbiale Bestimmung des Mittels"); no bare keyword lists or question marks as a rule.
  - A rule's short example goes in parentheses inside the rule sentence, not on a separate line.
  - Lists that are not complete end with "u. a." / "и др.".
  - One subtopic = one card (2026-12-03): everything a subtopic says (paragraphs, tables, its examples, the pointer to another chapter) sits in one `<Rule>`, parts separated by spacing, never split into several cards. This includes the core of each article.
  - A card states a rule, not a fact (2026-12-03): when it applies, to which words (a closed list, or an open one ending in "u. a."), what to use otherwise, how to recognise it. Not "after nennen u. a. there is …".
  - Content that belongs to another topic moves there (e.g. order of objects → word order). Record each move and each promised topic in `docs/texts/moved.md`.
  - Links to other articles (2026-12-03): a topic that this article cannot cover because it belongs to another article, while that article relates back to this one, goes into `## Siehe auch` at the end of the article (`<SeeAlso>`: rule title + chapter, linked to the rule card once the article exists). A topic that both articles cover (each from its side, e.g. objects here and Rektion there) is linked inside the card it relates to.
  - A group of words is described first, then listed as examples (2026-12-03): "Verben des Aufenthalts — Wo? (wohnen, sich befinden u. a.)", not "Verben wie wohnen, sich befinden u. a."
  - Cross-references name the chapter ("Kapitel „Wortstellung“" / «раздел «Порядок слов»»), never a bare outline number.
- Every German word in examples must resolve in the dictionary: add missing entries, annotate ambiguous forms, mark proper names.
- Critic review before the owner sees a text (owner, 2026-12-07): every article text or article plan goes through two critic subagents before it is shown to the owner. (1) Rules check: walks this Content section item by item and reports each rule as met or broken, with the place. (2) Language check: the German rule is correct, examples are grammatical and natural, coverage up to C2 is complete, nothing belongs to another topic, the RU translation is accurate. Fix the findings, then rerun the checks only if there were substantive findings; at most 3 rounds. Show the owner the text together with a short list of what the checks found and what was fixed.

## Gotchas
- GitHub Pages serves under `/deutsch-regeln/`: use Astro `base`, never root-absolute links.
- Cloud sessions: Playwright's Chromium is preinstalled; don't run `playwright install`. If the pinned Playwright can't find it, use `executablePath: '/opt/pw-browsers/chromium'`.
