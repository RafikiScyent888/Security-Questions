# Security+ Practice Hub

A mobile-friendly, static web app for practicing CompTIA Security+ (SY0-701)
style questions. Open `index.html` (or serve the folder) to use it — no
build step, no backend, no dependencies.

**⚠️ Educational use only.** Not affiliated with, endorsed by, or sponsored
by CompTIA. CompTIA and Security+ are trademarks of CompTIA, Inc.

## Topics

The quiz's 28 topics come from the instructor's objectives list for
Security+ (V7), the SY0-701 exam, numbered in its order: domain 1.0 General
security concepts holds topics 1.1–1.4, and so on, which is the order of
CompTIA's SY0-701 objectives 1.1 to 5.6. A verbatim copy of the list is in
`verify/objectives-secplus-v7-2026-12-12.md`.

On 12 December 2026 the instructor rolled every Security+ aid back from the V8
list to V7. Every question was read again and filed under the V7 topic it
actually tests. The 27 questions on V8's AI topic, which V7 doesn't have, were
set aside in `set-aside/v8-ai-questions.json` (no page loads it), so they can
come back if V8 does. Every topic has at least 25 questions; 37 were written
that day for the topics that were short.

## What's here

- `index.html` — dashboard with 5 themed tiles: four Quick Quizzes
  (10 / 15 / 20 / 25 questions, all topics) plus the Full Custom Quiz.
- `custom.html` — pick 45–245 questions and choose which topics to include
  (all are selected by default).
- `quiz.html` — the quiz runner and results screen (score out of 100,
  per-topic breakdown, review of missed questions with explanations for both
  the correct and incorrect answers, and "Retake the ones I missed").
- `assets/questions.js` — the topic list (`window.OBJECTIVES`) and the
  question bank (`window.QUESTION_BANK`, 824 questions). Edit it directly.
- `assets/common.js`, `assets/quiz.js`, `assets/style.css` — app logic and
  styling.
- The original standalone quiz files (`Sec + Day *.html`, `Overall *.html`,
  etc.) this site's question bank was first built from. Kept for reference.

## Features

- Questions and answer order are re-randomized every attempt.
- Pause a quiz at any time — it's saved in your browser and a "Resume"
  banner appears on the dashboard next time you visit.
- Every answer choice, right or wrong, shows an explanation.
- Score is always shown out of 100, regardless of quiz length.
- After any quiz, retake just the questions you missed or skipped, round
  after round, until every one is right.

## Checks: `verify/` (need Playwright; not needed to run the site)

Each has a `--plant` mode that proves it can fail.

- `node verify/objectives.mjs` — the topics match the list, every question is
  filed and well formed, answer keys agree with their explanations, every
  finished topic has 20+, and the custom quiz and results screen work.
- `node verify/retake.mjs` — "Retake the ones I missed", end to end.
