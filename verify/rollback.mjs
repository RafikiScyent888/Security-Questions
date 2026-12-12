// The roll-back from the Security+ V8 topics to V7's (12 December 2026), checked the way a student meets it:
//   - the 27 AI questions set aside (V8's AI topic, and two AI-assisted automation questions) are in
//     set-aside/v8-ai-questions.json and nowhere in the bank, by id or by text, and every one is an AI question
//   - no page ever loads anything from set-aside/
//   - a quiz paused before the roll-back resumes on the V7 topics: each question shows its V7 topic, a
//     set-aside question leaves the quiz with its answer, every other answer stays with its question, and
//     the student lands on the question they were on (or the next one kept)
//   - a "Practice this topic" quiz paused on a V8 topic says which V7 topic it is practising now
//   - a paused quiz made only of set-aside questions is let go, back to the dashboard, with no error
//   - a quiz paused after the roll-back is not changed again
//   - a Missed list naming set-aside questions counts only the questions still in the bank
//   - no script errors
//   node verify/rollback.mjs [dir]      dir defaults to the repo
//   node verify/rollback.mjs --plant    proves each check can fail
// Needs Playwright. Not needed to run the site. Exit 1 on any failure.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, '..');
const PW = process.env.PW || '/opt/node22/lib/node_modules/playwright/index.mjs';
const CHROME = process.env.CHROME || '/opt/pw-browsers/chromium';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };

function read(dir) {
  const lines = fs.readFileSync(path.join(dir, 'assets', 'questions.js'), 'utf8').split('\n');
  const grab = p => JSON.parse(lines.find(l => l.startsWith(p)).slice(p.length).replace(/;\s*$/, ''));
  return { O: grab('window.OBJECTIVES = '), B: grab('window.QUESTION_BANK = ') };
}

async function run(dir) {
  const fails = []; const ok = (c, m) => { if (!c) fails.push(m); };
  const { O, B } = read(dir);
  const T = Object.fromEntries(O.map(o => [o.id, o]));
  let aside = [];
  try { aside = JSON.parse(fs.readFileSync(path.join(dir, 'set-aside', 'v8-ai-questions.json'), 'utf8')); } catch (e) { fails.push('set-aside/v8-ai-questions.json is missing or unreadable'); }
  ok(aside.length === 27, `${aside.length} questions set aside, expected 27`);
  const ids = new Set(B.map(q => q.id)), texts = new Set(B.map(q => q.question));
  for (const q of aside) {
    ok(!ids.has(q.id), `set-aside question ${q.id} is still in the bank by id`);
    ok(!texts.has(q.question), `set-aside question ${q.id}'s text is still in the bank`);
    ok(q.objectiveId === '2.5' || /\bAI\b/.test(q.question), `set-aside question ${q.id} isn't an AI question`);
  }

  const asked = [];
  const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); asked.push(u); const f = path.join(dir, u);
    fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': TYPES[path.extname(f)] || 'text/plain' }); r.end(e ? '' : b); }); }).listen(0);
  const URL = `http://127.0.0.1:${srv.address().port}`;
  const pw = await import(PW); const { chromium } = pw.default || pw;
  const browser = await chromium.launch({ executablePath: CHROME, args: ['--headless=new', '--no-sandbox'] });
  const errors = [];
  const fresh = async () => { const ctx = await browser.newContext({ viewport: { width: 1100, height: 900 } }); const p = await ctx.newPage(); p.setDefaultTimeout(6000); p.on('pageerror', e => errors.push(e.message)); return { ctx, p }; };
  // a question as a quiz paused before the roll-back held it: its V8 topic
  const v8 = (q, oid, label, domain) => ({ ...q, objectiveId: oid, objective: label, domain });
  const seed = async (p, state, missed) => { await p.goto(`${URL}/index.html`); await p.evaluate(([s, m]) => { localStorage.clear(); if (s) localStorage.setItem('sq_paused_state', JSON.stringify(s)); if (m) localStorage.setItem('sq_missed_v1', JSON.stringify(m)); }, [state, missed]); };
  const saved = p => p.evaluate(() => JSON.parse(localStorage.getItem('sq_paused_state')));
  const byId = id => B.find(q => q.id === id);
  try {
    // ---- a quiz paused before the roll-back ----
    const a = byId(50), ai = aside.find(q => q.id === 785) || aside[0], b = byId(6), c = byId(118);
    ok(a && b && c && ai, 'the fixture questions (50, 6, 118, a set-aside one) are not all present');
    if (a && b && c && ai) {
      const old = { config: { mode: 'custom', count: 4, objectiveIds: ['2.3', '2.5', '1.3', '2.4'], theme: 'theme-green', label: 'Old V8 quiz' },
        questions: [v8(a, '2.3', 'Analyze indicators of malicious activity', '2.0 Threats, Vulnerabilities, and Attacks'), ai,
          v8(b, '1.3', 'Explain the importance of using appropriate cryptographic solutions', '1.0 General Security Concepts'),
          v8(c, '2.4', 'Examine common vulnerabilities and associated risks', '2.0 Threats, Vulnerabilities, and Attacks')],
        answers: [a.correctIndex, (ai.correctIndex + 1) % 4, null, null], currentIndex: 2, finished: false, filter: 'all', startedAt: Date.now() };
      const { ctx, p } = await fresh();
      await seed(p, old);
      await p.goto(`${URL}/quiz.html?resume=1`);
      await p.waitForSelector('.question-text');
      const shown = await p.$eval('.question-text', e => e.textContent);
      const tag = await p.$eval('.objective-tag', e => e.textContent.replace(/\s+/g, ' ').trim());
      ok(shown === b.question, `resumed on "${shown.slice(0, 60)}", not the question the student was on (6)`);
      ok(tag === `${b.objectiveId} · ${T[b.objectiveId].label}`, `the resumed question's topic reads "${tag}", not its V7 topic ${b.objectiveId} ${T[b.objectiveId] && T[b.objectiveId].label}`);
      const s = await saved(p);
      ok(s && s.bank === 'v7', 'the resumed quiz is not marked as V7');
      ok(s && s.questions.length === 3 && !s.questions.some(q => q.id === ai.id), `the resumed quiz holds ${s && s.questions.length} questions, the set-aside one ${s && s.questions.some(q => q.id === ai.id) ? 'still among them' : 'gone'}`);
      ok(s && s.questions.every(q => q.objectiveId === byId(q.id).objectiveId && q.objective === byId(q.id).objective && q.domain === byId(q.id).domain), 'a resumed question kept its V8 topic');
      ok(s && JSON.stringify(s.answers) === JSON.stringify([a.correctIndex, null, null]), `the answers after resuming are ${s && JSON.stringify(s.answers)}, not each with its own question`);
      ok(s && s.currentIndex === 1, `the resumed quiz is on question ${s && s.currentIndex + 1}, not 2`);
      // the score card counts the first question right, under its V7 topic
      const parts = await p.$$eval('.parts [data-sub], .parts-bar [data-sub]', es => es.map(e => e.dataset.sub)).catch(() => []);
      if (parts.length) ok(!parts.includes('2.5') || B.some(q => q.objectiveId === '2.5' && s.questions.some(x => x.id === q.id)), 'the parts bar still shows the set-aside topic');
      // paused again, then resumed: not changed a second time
      const again = JSON.stringify(s);
      await p.goto(`${URL}/quiz.html?resume=1`); await p.waitForSelector('.question-text');
      ok(JSON.stringify(await saved(p)) === again, 'a quiz already on V7 was changed again on resuming');
      await ctx.close();
    }
    // ---- "Practice this topic", paused on V8's indicators topic (now V7 2.4 Malicious activity) ----
    {
      const qs = B.filter(q => q.objectiveId === '2.4').slice(0, 3);
      const old = { config: { mode: 'topic', topic: '2.3', count: 3, objectiveIds: ['2.3'], theme: 'theme-storm', label: 'Practice 2.3' },
        questions: qs.map(q => v8(q, '2.3', 'Analyze indicators of malicious activity', '2.0 Threats, Vulnerabilities, and Attacks')),
        answers: [null, null, null], currentIndex: 0, finished: false, filter: 'all', startedAt: Date.now() };
      const { ctx, p } = await fresh();
      await seed(p, old);
      await p.goto(`${URL}/quiz.html?resume=1`); await p.waitForSelector('.question-text');
      const banner = await p.$eval('.retake-banner', e => e.textContent.replace(/\s+/g, ' ').trim()).catch(() => '');
      ok(banner.startsWith(`Practicing 2.4 ${T['2.4'].label}`), `the topic quiz's banner reads "${banner.slice(0, 70)}"`);
      await ctx.close();
    }
    // ---- a paused quiz made only of set-aside questions ----
    {
      const old = { config: { mode: 'custom', count: 2, objectiveIds: ['2.5'], theme: 'theme-green', label: 'AI only' },
        questions: aside.slice(0, 2), answers: [null, null], currentIndex: 0, finished: false, filter: 'all', startedAt: Date.now() };
      const { ctx, p } = await fresh();
      await seed(p, old);
      await p.goto(`${URL}/quiz.html?resume=1`); await p.waitForURL(/index\.html/).catch(() => {});
      ok(/index\.html/.test(p.url()), `a quiz of set-aside questions resumed at ${p.url()} instead of going back to the dashboard`);
      ok(!(await p.evaluate(() => localStorage.getItem('sq_paused_state'))), 'a quiz of set-aside questions is still saved as paused');
      await ctx.close();
    }
    // ---- a Missed list naming set-aside questions ----
    {
      const kept = [50, 6, 118], m = {}; [...kept, ...aside.slice(0, 4).map(q => q.id)].forEach(id => { m[id] = { n: 1, at: Date.now() }; });
      const { ctx, p } = await fresh();
      await seed(p, null, m);
      await p.goto(`${URL}/index.html`);
      const btn = await p.$eval('#missedAllBtn', e => e.textContent.replace(/\s+/g, ' ').trim()).catch(() => '');
      ok(btn === `Retake all missed (${kept.length})`, `the dashboard offers "${btn}", not ${kept.length} (set-aside questions counted)`);
      const study = await p.$$eval('.st-name', es => es.map(e => e.textContent.replace(/\s+/g, ' ').trim())).catch(() => []);
      const want = [...new Set(kept.map(id => byId(id).objectiveId))];
      ok(study.length === want.length && want.every(t => study.some(s => s.startsWith(t + ' '))), `"Study these first" lists ${JSON.stringify(study)}, expected topics ${want.join(', ')}`);
      // the custom page and a fresh quiz, for the request check below
      await p.goto(`${URL}/custom.html`);
      await ctx.close();
    }
    ok(!asked.some(u => u.startsWith('/set-aside')), `a page asked for ${asked.find(u => u.startsWith('/set-aside'))}`);
    ok(!errors.length, `script errors: ${errors.slice(0, 3).join(' | ')}`);
  } catch (e) { fails.push('the drive stopped: ' + String(e.message).split('\n')[0]); }
  await browser.close(); srv.close();
  return fails;
}

// ---- plants: each breaks one thing the checks above exist for ----
const PLANTS = {
  'resume keeps the V8 topics': ['assets/quiz.js', 'if (state.bank !== BANK && !toV7(state))', 'if (false)'],
  'topics not refreshed on resume': ['assets/quiz.js', '{ domain: b.domain, objectiveId: b.objectiveId, objective: b.objective }', '{}'],
  'answers not moved with their questions': ['assets/quiz.js', 's.answers = keep.map((i) => (s.answers || [])[i] == null ? null : s.answers[i]);', ''],
  'resume lands on the wrong question': ['assets/quiz.js', 's.currentIndex = Math.min(before, s.questions.length - 1);', 's.currentIndex = 0;'],
  'topic quiz keeps its V8 topic': ['assets/quiz.js', "s.config.topic = Object.keys(c).sort((a, b) => c[b] - c[a])[0];", ''],
  'Missed list counts set-aside questions': ['assets/testbank.js', 'return Object.keys(loadMissed()).filter((k) => BY_ID.has(k)).map((k) => BY_ID.get(k).id);', 'return Object.keys(loadMissed()).map(Number);'],
  'a page loads the set-aside file': ['index.html', '</body>', '<script>fetch("set-aside/v8-ai-questions.json")</script></body>'],
  'an AI question put back in the bank': ['bank', null, null],
};
function copy(src) { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'sq-rb-')); fs.cpSync(src, d, { recursive: true, filter: s => !/[\\/](\.git|node_modules)([\\/]|$)/.test(s) }); return d; }

const args = process.argv.slice(2);
if (args.includes('--plant')) {
  let missed = 0, tried = 0; const only = (args.find(a => a.startsWith('--only=')) || '').slice(7);
  for (const [name, [file, from, to]] of Object.entries(PLANTS)) {
    if (only && name !== only) continue;
    tried++;
    const d = copy(ROOT);
    if (file === 'bank') {
      const f = path.join(d, 'assets', 'questions.js'), L = fs.readFileSync(f, 'utf8').split('\n');
      const aside = JSON.parse(fs.readFileSync(path.join(d, 'set-aside', 'v8-ai-questions.json'), 'utf8'));
      const B = JSON.parse(L[1].slice(23).replace(/;\s*$/, '')); B.push({ ...aside[0], objectiveId: '2.4' });
      L[1] = 'window.QUESTION_BANK = ' + JSON.stringify(B) + ';'; fs.writeFileSync(f, L.join('\n'));
    } else {
      const f = path.join(d, file), s = fs.readFileSync(f, 'utf8');
      if (!s.includes(from)) { console.log(`PLANT NOT APPLIED: ${name}`); missed++; continue; }
      fs.writeFileSync(f, s.replace(from, to));
    }
    const fails = await run(d);
    console.log(`${fails.length ? 'caught' : 'MISSED'}: ${name}${fails.length ? ' — ' + fails[0] : ''}`);
    if (!fails.length) missed++;
    fs.rmSync(d, { recursive: true, force: true });
  }
  console.log(missed ? `${missed} of ${tried} plant(s) missed` : `all ${tried} plants caught`);
  process.exit(missed ? 1 : 0);
}
const fails = await run(args[0] ? path.resolve(args[0]) : ROOT);
if (fails.length) { console.log('FAIL\n  ' + fails.join('\n  ')); process.exit(1); }
console.log('PASS — the roll-back to V7: 27 AI questions set aside and never loaded; a quiz paused on V8 resumes on V7 topics with its answers and place kept; a V8 topic quiz names its V7 topic; an all-AI paused quiz is let go; a V7 pause is left alone; the Missed list counts only questions still in the bank');
