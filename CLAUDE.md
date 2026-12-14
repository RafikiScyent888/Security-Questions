# Security+ quizzes — project context

Read with `/root/.claude/CLAUDE.md`, which sets the rules and wins over this
file: push to GitHub after each verified change, AAA contrast on painted
pixels, objectives from the owner's Google Doc, 20+ questions per topic.

## What this is

A static Security+ (SY0-701, the owner's "V7") practice site: `index.html` (dashboard and quick
quizzes), `custom.html` (the Full Custom Quiz setup), `quiz.html` (runner and
results). It is the same engine as the Network+ site
(RafikiScyent888/Network-quizzes), so fixes to one usually apply to the other.

The topic list and question bank are in `assets/questions.js`, two lines long:

1. `window.OBJECTIVES`
2. `window.QUESTION_BANK`

Both are single-line JSON. Question ids are integers. GitHub Pages serves
`main`.

## Topics: back to V7 (12 December 2026)

- **The owner, 12 December 2026:** "I need to roll back the all of the security objectives to this:
  Security+ (V7) exam objectives summary ... I need this updated across all of the security training aids."
  The doc's "Security+ (V7)" section, read that day, matches the list the owner sent word for word; the
  verbatim copy is `verify/objectives-secplus-v7-2026-12-12.md`, and `verify/objectives.mjs` reads it.
- **28 topics**, numbered in the doc's order (domain 1.0 holds 1.1 to 1.4, and so on), which is also the order
  of CompTIA's SY0-701 objectives 1.1 to 5.6. Labels are the doc's bold names ("Security controls",
  "Fundamental concepts" ...), domains the doc's words ("1.0 General security concepts").
- **The owner's decisions that day:** the AI questions set aside (not deleted); the Retake Planner's V8 exam
  replaced by V7; the "New for the updated objectives" filter points at the questions written that day; every
  Security+ site calls the exam "Security+ (SY0-701)".
- **Refiled one by one:** all 814 questions read again and filed under the V7 topic each tests. Most V8
  topics carried straight across (V8 1.2 to V7 1.3, 1.3 to 1.4, 2.3 indicators to 2.4 Malicious activity, 2.4
  vulnerabilities to 2.3, 4.5 IAM to 4.6, 4.6 to 4.7, 4.7 to 4.8, 4.8 to 4.9). The topics V7 has and V8
  didn't were gathered from where V8 had sent them:
  - 1.2 Fundamental concepts: CIA, non-repudiation (as a concept), AAA terms, zero trust, physical security
    (access control vestibule), deception (honeypots), gap analysis.
  - 2.5 Mitigation techniques: questions asking for the technique (segmentation to limit lateral movement,
    allow listing, hardening by removing services and default accounts, least privilege, configuration
    enforcement, patching).
  - 4.5 Enterprise security: NAC, DNS filtering, email security (SPF, DKIM, DMARC), WAF rules, EDR/XDR, FIM,
    UEBA, DLP tools, and secure protocol and port selection.
  - Also moved: BIA, RTO, RPO, MTD and WRT to 5.2; digital forensics (chain of custody, imaging, volatile
    data, legal hold) to 4.8; port security and 802.1X to 3.2; data owners to 5.1; drive disposal to 4.2.
  Every question's V8 topic and V7 home is in `verify/v8-to-v7-refile-2026-12-12.json`.
- **Set aside:** the 27 AI questions (V8's AI topic, ids 736 and 785-808, and two AI-assisted automation
  questions, 809 and 813) are in `set-aside/v8-ai-questions.json`, exactly as they were, and no page loads that
  file. If V8 comes back, they go back in under its AI topic.
- **The floor:** every topic at 25 or more. 37 questions written 12 December 2026, ids 815-851, `source`
  beginning "written 12 Dec 2026 for doc topic": 1.1 +6 (directive controls among them), 2.1 +4, 2.3 +1, 3.1
  +3, 3.3 +4, 4.1 +3, 4.2 +2, 4.7 +2, 4.9 +7, 5.4 +4, 5.6 +1. Right answer longest in 9 of 37 (chance), answer
  positions 9/10/10/8. 824 questions in all.
- **A quiz paused before the roll-back** keeps its own copy of its questions with V8 topic numbers. On
  resuming, `toV7()` in `quiz.js` gives each question its V7 topic from the bank, drops a set-aside question
  with its answer (without this the page crashed on such a quiz), keeps the student's place, and renames a
  "Practice this topic" quiz's topic; it marks the quiz `bank: "v7"`, as every new quiz is, so it runs once.
  The Missed list already ignored ids not in the bank.

## Topics, V8 (30 September 2026; replaced by V7 on 12 December 2026)

- **Source:** the 26 topics come from the owner's "All updated Objectives" doc
  (Security+ V8), numbered in its order, with the doc's own wording as labels.
  They are not CompTIA's numbers.
- **Filing:** the old quiz used SY0-701's 28 topics, often mislabelled. All
  773 questions were read and filed one by one. The owner saw the preview
  first and approved it: "I like Security, push it."
- **Where topics with no match in the doc went:**
  - Old 1.2 "Fundamental Security Concepts" was split:
    - CIA and control types went to 1.1.
    - AAA and access models went to 4.5.
    - Zero trust went to 3.2.
    - Risk terms went to 5.2.
    - Non-repudiation went to 1.3.
  - Old 2.5 "Mitigation Techniques" and old 4.5 "Enterprise Capabilities" went
    to whichever topic each question actually tests.
  - Attacks are split three ways:
    - How the attack arrives went to 2.2 Threat vectors.
    - Recognizing an attack in progress went to 2.3 Indicators.
    - Kinds of weakness went to 2.4 Vulnerabilities.
- **Fixed 31 Oct 2026:** 36 questions (427-462) showed formatting marks as
  literal asterisks around an acronym ("What does **BIA** stand for..."). The
  owner: "fix the asterisks". The marks are gone; the words are unchanged, and
  `verify/objectives.mjs` fails on any `**` in a question, option or why.
- **Fixed:** question 43 asked about mandatory vacations but was keyed "Job
  rotation", and no mandatory-vacation option existed. It now offers
  "Mandatory vacation" (correct), with "Job rotation", "Separation of duties"
  and "Least privilege" as the wrong options.
- **The floor:** each short topic is topped up to 25 (20 plus the standing
  five extra scenarios).
  - Topics still short are listed in `PENDING` in `verify/objectives.mjs`.
  - Take a topic off that list in the same commit that fills it.
  - 30 Sept 2026: 41 new questions, ids 774–814:
    - 1.2 Change management +11
    - 2.5 AI risks +24
    - 4.6 Automation +6
  - Every topic now has at least 20 questions (814 in all), and `PENDING` is
    empty.
- **Question format** for new questions:
  - four options, with `correctIndex` varied
  - a "why" for every option, and an `explanation` equal to the correct
    option's
  - the right answer shouldn't be the longest option more often than chance
  - wrong options are near misses
  - a `source` note beginning "written 30 Sept 2026 for doc topic"

## Score card, question map and filters (31 October 2026)

Built to the owner's decisions in the doc "Test banks: score card, question
map and filters (plan)" (https://claude.ai/artifact/6vcGwyvSsrwfHBWaKp6rq5):
the features the owner approved on Core 1, Core 2 and Network+, taken from
Network+ (the same engine). The owner saw the preview (the 26 colours, a
quiz, the filters, Reset, results, the dashboard, the Full Custom Quiz page,
Easier reading, a phone) and approved it: "Yes push it". Live on `main` the
same day. (The CertMaster Learn address, the one thing left open, was settled
7 November 2026.)
- **`assets/testbank.js`** holds it all (colours, Missed list, Shuffle order,
  Easier reading, the confirm dialog, score card, "Study these first", parts
  bar, chips, map). `quiz.js` and `style.css` are Network+'s.
- **Topic colours:** `TOPIC_COLOR`, deep shades around the rainbow in topic
  order, white lettering over 7:1 on each; a colour always goes with its
  topic's number. Parts don't brighten on hover. 26 for V8; on 12 December
  2026 re-spaced to 28 for V7 by resampling the approved 26 along the same
  path, neighbours alternating in lightness (white on every one 7.36:1 or more).
- **"New for the updated objectives"** is the questions whose `source`
  begins `NEW_SOURCE`: "written 30 Sept 2026" (774-814) for V8, and since
  12 December 2026 "written 12 Dec 2026" (815-851), the V7 top-ups.
- **Its own keys (a fix):** Security+ used to save under Network+'s keys
  (`nq_config`, `nq_paused_state`), and both sites live at
  rafikiscyent888.github.io, so a paused quiz showed on the other site. It now
  uses `sq_config` and `sq_paused_state`; on load, a quiz paused under the old
  key moves over if every question in it is this bank's. Network+ ignores a
  paused quiz that isn't its own (live 31 October). The new keys are
  `sq_missed_v1` and `sq_shuffle_v1`; Easier reading is `cwp-easier-reading`,
  shared with the other test banks.
- **CertMaster Learn:** `CERTMASTER_URL` is the address the owner gave on 7 November 2026,
  https://www.comptia.org/en-us/resources/certmaster-training/learn/ (the owner: "needs to be the
  hyperlink for Review in CertMaster Learn across all of the quizzes"). It replaced CompTIA's sign-in
  page; `verify/scorecard.mjs` checks the link is exactly this address.
- **"Practice this topic" (7 November 2026):** the owner: "Please fix the to 'Practice this topic' across
  all of the quizzes." The link, the topic quiz's banner ("Practicing ...") and its title use the American
  spelling; `verify/scorecard.mjs` checks the link's words and that no "Practis" is left on the page. The
  internal attribute `data-practise` keeps its name: students never see it.

## Light or dark (31 October 2026)

The owner asked for a dark/light switch on every test bank ("we need to keep
things easy for my students to read"). Core 1 was previewed first; the owner
approved it and said of the other four: "Push it and do the rest". The same
change as Network+ (same engine); decided by the owner before building:
- **One choice for the whole program:** the key is `cwp:theme` ("light" or
  "dark"), the same key the acronym sites use. Nothing is saved until the
  student presses the button.
- **Until the student chooses, the page follows the device**, live; once
  chosen, the choice wins over the device. (Only Core 1 starts dark.)

How it works:
- Each page's head stamps `data-theme` on `<html>` before it paints.
- `#themeBtn` beside Easier reading, wired by `TB.initTheme()`. It names where
  it goes ("Dark mode" on the light page), with a moon or sun.
- **Dark mode** is the block at the end of `assets/style.css` (identical to
  Network+'s), every rule under `:root[data-theme="dark"]`: the program's dark
  look, as on Core 1.
- **Topic colours in dark mode:** `TB.TOPIC_BRIGHT`, a bright shade of each
  of the hues (28 since 12 December 2026), dark lettering over 7:1 (7.54:1 or
  more), neighbours alternating in lightness. `tc(id)` carries both (`--tc`, `--tcb`).
- Three hard-coded greys (`color:#475569`) now use `var(--muted)`.

## AAA on gradients (fixed 31 October 2026)

The contrast check only took a background colour that covered 8% of a text's
box, so on a gradient it found none and passed the text unmeasured. Fixed in
`verify/contrast.mjs`. It found the tiles' bright glow spots behind their
lettering (white on the green glow 1.6:1) and the orange, green and yellow
ends too light, as on Network+. The glows are gone, each tile keeps its hue,
deeper; the small counts and the quiz bar's pills sit on a darker backing.
Over 7:1 (4.5:1 for the large titles), both modes.

## Checks: `verify/` (need Playwright; not needed to run the site)

- `node verify/objectives.mjs`
  - Checks the bank against the doc copy.
  - Checks that answer keys agree with their explanations, and that question
    43's key stays fixed.
  - Drives `custom.html` and a quiz, including the results screen's score bars.
  - Fails on literal `**` formatting marks.
  - `--plant` runs 20 plants (`--only=<name>` runs one).
- `node verify/scorecard.mjs`
  - Drives the score card, map, chips, parts bar, Missed list, Reset, the
    prompts, Shuffle order, review, Easier reading, the key move and light or
    dark (the device followed, live, until chosen; nothing saved until then;
    the button's words; `cwp:theme` on every page; a choice from another site;
    the choice beats the device; the bright shades).
  - `--plant` runs 37 plants (`--only=<name>` runs one); the colour plants and
    the known quiz re-aimed at the V7 topics and colours on 12 December 2026.
  - Fixed 31 Oct: the "finish with questions left" step could land, after a
    reshuffle, on the question already answered (about one run in ten); it
    now answers it only if still open. A failed drive reports its lines.
- `node verify/retake.mjs`
  - Drives "Retake the ones I missed".
  - `--plant` runs 7 plants.
- `node verify/rollback.mjs` (12 December 2026)
  - The set-aside AI questions are out of the bank and no page loads them; a
    quiz paused on V8 resumes on V7 topics with answers and place kept; a V8
    topic quiz names its V7 topic; an all-AI paused quiz is let go; a V7 pause
    is left alone; the Missed list counts only questions still in the bank.
  - `--plant` runs 8 plants (`--only=<name>` runs one).

## Contrast (fixed 30 September 2026)

Every student-facing screen meets AAA on painted pixels. The owner approved
the before/after preview: "I like all of the changes in all of the quizzes".
- The approved colours are in a block marked "AAA contrast" (at the end of `assets/style.css`).
- Colour changes stay in the royal palette, with no new hues.
- Disabled buttons are no longer faded out. They're solid silver with a dashed
  border and readable text.
- `node verify/contrast.mjs` drives every screen (dashboard, setup, question
  before and after answering, results, paused-quiz banner; since 31 October
  also a chip and a part chosen, every part hovered, the confirm dialog,
  Easier reading on every page, and a phone) and fails on
  anything under 7:1 (4.5:1 for large text). `--plant` puts back the old
  sky-blue buttons and must fail.
- Since 31 October it drives every screen twice, dark then light, each in a
  fresh browser, fails if a sweep finds the page in the other theme, and
  measures text on gradients (above). `--theme=dark` runs one. Calibrated
  with plants: faint dark-only text, a glow tile put back, the theme setting
  ignored; all caught.

Run it after any colour or layout change.

## The accreditation pass (14 December 2026)

The owner said yes to the program footer on every site (13 December 2026), which covers the footer this file had waiting. Every page
was measured as it opens (desk and phone), after every press, with every control reached by Tab and hovered, in both themes and on a
device set to dark, and for footers, covers, overlap, width and outside fetches. Before: 0 of 379 runs under the floor as the pages opened; after presses, one kind (the Full Custom Quiz page's warning, below); the footer was the short one.
- **The program footer**, its own navy band with the program's full wording, from `renderFooter()` in `assets/common.js`, on the dashboard, the Full Custom Quiz page and the quiz (it said "Security+ Practice Hub · For educational purposes only · Not affiliated with CompTIA").
- **The Full Custom Quiz page's warning** when the picked topics hold too few questions ("Only 0 questions available ...",
  after Deselect All): `#991b1b` on its pale red was 6.80:1; same hue, deeper (`#7f1d1d`), 8.2:1.
- Every check here names the browser where the November rebuild put it (`/opt/pw-browsers/chromium`; `CHROME` still comes first).
- **`verify/objectives.mjs`, two fixes found by running it on the new tree.** "The newest questions play" drew 24 at random from the
  newest questions' topics and wanted 3 or more new ones: a coin toss (it drew 1 and 2), not a check. It now puts the first 24 newest
  questions on the Missed list and plays a Missed-list quiz, so every one drawn is new and all 24 must play and be marked right. And
  the plant "topic below 20" took one question off 4.7, which stopped taking it under 20 once the V7 rollback gave it 25 (the plant got
  through on the live check too); it now leaves 4.7 at 19, whatever it holds. All 20 plants caught.
- **`bash verify/all.sh`** runs the program's tools (see CySA-Sims' and Network-Sims' CLAUDE.md for how each works and was
  calibrated) and then this bank's own checks (objectives, scorecard, retake, contrast, rollback). Each own check has its plants (`--plant`, above).
