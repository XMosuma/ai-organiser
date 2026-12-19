// Smoke test with a stubbed AI so it needs no API key or network. Run: npm test
const http = require('http'), fs = require('fs'), os = require('os'), path = require('path');
process.env.DB_FILE = path.join(os.tmpdir(), 'organiser-test-' + Date.now() + '.json');
process.env.GEMINI_API_KEY = 'test';
const fake = http.createServer((q, r) => {
  r.setHeader('Content-Type', 'application/json');
  r.end(JSON.stringify({ candidates: [{ content: { parts: [{ text: JSON.stringify({
    summary: 'Stub summary.', project: 'Kestrel',
    tasks: [
      { title: 'Send budget', owner: 'Naledi', due: '2027-01-15', priority: 'high', reason: 'Deadline soon' },
      { title: 'Send budget', owner: 'Naledi', due: '2027-01-15', priority: 'high', reason: 'duplicate' },
      { title: 'Write guide', owner: null, due: 'next month', priority: 'bogus', reason: '' }
    ] }) }] } }] }));
}).listen(0, async () => {
  process.env.GEMINI_BASE = 'http://localhost:' + fake.address().port;
  const app = require('./server').listen(0);
  const base = 'http://localhost:' + app.address().port;
  const call = async (u, m = 'GET', b) => (await fetch(base + u, { method: m, body: b && JSON.stringify(b) })).json();
  const assert = (c, m) => { if (!c) { console.error('FAIL:', m); process.exit(1); } console.log('ok -', m); };
  const r = await call('/api/notes', 'POST', { text: fs.readFileSync(path.join(__dirname, 'samples/1-meeting-clear.txt'), 'utf8') });
  assert(r.added === 2, 'duplicate tasks are dropped');
  const s = await call('/api/state');
  const g = s.tasks.find(t => t.title === 'Write guide');
  assert(g.due === null && g.priority === 'medium' && g.owner === null, 'invalid due/priority are cleaned, no owner stays null');
  assert((await call('/api/notes', 'POST', { text: 'hi' })).error, 'too-short notes rejected');
  const p = await call('/api/tasks/' + g.id, 'PATCH', { done: true });
  assert(p.done === true, 'task can be marked done');
  process.exit(0);
});
