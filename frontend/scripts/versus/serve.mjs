// Run with node --experimental-strip-types frontend/scripts/versus/serve.mjs
// Local editorial tool. Only the separate choices file is writable from the browser.
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import { join, resolve } from 'node:path';
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  writeFileSync,
} from 'node:fs';
import { gzipSync } from 'node:zlib';

import { portraitStyle } from '../../src/modules/seasons/ui/shared/portrait.ts';
import { independentResults } from '../../src/modules/seasons/domain/independent-contests.ts';

const dir = fileURLToPath(new URL('.', import.meta.url));
const front = resolve(dir, '../..');
const root = resolve(front, '../content/seasons');
const out = resolve(front, '../tmp/icpc');
const test = process.argv.includes('--test');
const base = test ? 'versus-test' : 'versus';
const port = test ? 8098 : 8097;
const address = '127.0.0.1:' + port;
const json = (path) => JSON.parse(readFileSync(path, 'utf8'));
const { order: catalog, people } = json(join(root, 'people.json'));
const order = catalog.filter((slug) => !people[slug].hidden_from_ranking);
const path = join(out, base + '-choices.json');
const savedChoices = () => (existsSync(path) ? json(path) : {});
const saved = savedChoices();
const prepared = json(resolve(front, '../backend/apps/seasons/versus_pairs.json')).filter(
  ({ a, b, archived }) => !archived || [a, b].includes(saved[[a, b].sort().join('|')])
);
const seen = new Set();
const participants = {};
const results = new Map(order.map((slug) => [slug, []]));
const medals = {
  gold: 'Oltin medal',
  silver: 'Kumush medal',
  bronze: 'Bronza medal',
  honourable_mention: 'Faxriy e’tirof',
};
for (const season of readdirSync(root).sort()) {
  const folder = join(root, season, 'participants');
  if (!existsSync(folder)) continue;
  for (const file of readdirSync(folder)) {
    if (!file.endsWith('.json') || !order.includes(file.slice(0, -5))) continue;
    const record = json(join(folder, file));
    participants[record.slug] = { ...participants[record.slug], ...record };
  }
  const events = join(root, season, 'events');
  if (!existsSync(events)) continue;
  for (const file of readdirSync(events)) {
    if (!file.endsWith('.json')) continue;
    const event = json(join(events, file));
    if (event.publication_status !== 'published') continue;
    for (const row of event.results ?? []) {
      const name = /\b20\d\d\b/.test(event.short_title) ? event.short_title : event.title;
      const score = row.score_label?.includes(' ball')
        ? row.score_label
        : row.score != null && row.score + (row.team ? ' ta masala' : ' ball');
      for (const slug of row.team?.roster_slugs ?? [row.participant]) {
        results.get(slug)?.push({
          date: event.start_date || '',
          name,
          rank: row.rank,
          detail: [medals[row.medal] || row.award_title, score, row.team?.name]
            .filter(Boolean)
            .join(' · '),
          url: row.result_url,
        });
      }
    }
  }
}
const asset = (filename, type) =>
  'data:' + type + ';base64,' + readFileSync(join(front, filename)).toString('base64');
const cards = {};
for (const slug of order) {
  const {
    full_name: name,
    photo_url: photo,
    accounts,
    highlight,
  } = { ...participants[slug], ...people[slug] };
  const cf = accounts.find((a) => a.platform === 'codeforces');
  if (!name || !cf || !highlight) throw Error(slug);
  const file = photo?.split('#')[0];
  const image = file
    ? asset('public' + file, 'image/' + file.split('.').at(-1).replace('jpg', 'jpeg'))
    : '';
  const history = results.get(slug);
  for (const { contest, result } of independentResults(slug)) {
    history.push({
      date: contest.startDate,
      name: contest.name,
      rank: result.place,
      detail: [result.division, result.nomination, result.detail, result.prize]
        .filter(Boolean)
        .join(' · '),
      url: contest.standings || contest.source,
    });
  }
  history.sort((a, b) => b.date.localeCompare(a.date));
  cards[slug] = { name, image, style: portraitStyle(photo), cf, highlight, history };
}
for (const pair of prepared) {
  const { a, b, pick, why } = pair;
  const key = [a, b].sort().join('|');
  if (
    seen.has(key) ||
    a === b ||
    !catalog.includes(a) ||
    !catalog.includes(b) ||
    ![a, b].includes(pick) ||
    !why?.trim()
  )
    throw Error(key);
  pair.key = key;
  seen.add(key);
}
// Check the full pool before hiding any cards. Saved choices stay in the original file.
const pairs = prepared.filter(({ a, b }) => cards[a] && cards[b]);
const ids = new Set(pairs.map((pair) => pair.key));
if (!pairs.length || catalog.some((s) => prepared.filter((p) => p.a === s || p.b === s).length < 3))
  throw Error('Juftliklar to‘liq emas');
mkdirSync(out, { recursive: true });
const readVotes = () =>
  Object.fromEntries(
    Object.entries(savedChoices()).filter(
      ([key, value]) => ids.has(key) && key.split('|').includes(value)
    )
  );
const page = readFileSync(join(dir, 'index.html'), 'utf8')
  .replaceAll('__COUNT__', String(pairs.length))
  .replace(
    '__FONT__',
    asset(
      'node_modules/@fontsource-variable/public-sans/files/public-sans-latin-wght-normal.woff2',
      'font/woff2'
    )
  )
  .replace('__CF__', asset('public/assets/platforms/codeforces.png', 'image/png'))
  .replace('__DATA__', () => JSON.stringify({ pairs, cards }).replaceAll('<', '\\u003c'));
writeFileSync(join(out, base + '.html'), page);
const packed = gzipSync(page, { level: 2 });
createServer(async (req, res) => {
  const respond = (status, body = {}) => {
    res.writeHead(status, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    });
    res.end(JSON.stringify(body));
  };
  if (req.headers.host !== address) return respond(403);
  if (req.method === 'GET' && req.url === '/') {
    const gzip = /\bgzip\b/.test(req.headers['accept-encoding'] || '');
    res.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Frame-Options': 'DENY',
      ...(gzip ? { 'Content-Encoding': 'gzip' } : {}),
    });
    return res.end(gzip ? packed : page);
  }
  if (req.url !== '/choices') return respond(404);
  if (req.method === 'GET') return respond(200, readVotes());
  if (
    req.method !== 'POST' ||
    req.headers.origin !== 'http://' + address ||
    req.headers['content-type'] !== 'application/json'
  )
    return respond(403);
  let body = '';
  for await (const chunk of req) {
    body += chunk;
    if (body.length > 1024) return respond(413);
  }
  try {
    const { key, value, previous } = JSON.parse(body);
    if (!ids.has(key) || (value !== null && !key.split('|').includes(value))) return respond(400);
    const votes = readVotes();
    if ((votes[key] ?? null) !== previous) return respond(409, votes);
    // Preserve earlier editorial decisions even when a profile leaves the directory.
    const stored = savedChoices();
    if (value === null) delete stored[key];
    else stored[key] = value;
    writeFileSync(path + '.new', JSON.stringify(stored, null, 2) + '\n');
    renameSync(path + '.new', path);
    return respond(200, readVotes());
  } catch (error) {
    return respond(error instanceof SyntaxError ? 400 : 500);
  }
}).listen(port, '127.0.0.1', () =>
  console.log('http://' + address + '/  ' + pairs.length + ' ta juftlik. ' + path)
);
