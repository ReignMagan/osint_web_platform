import { createServer } from 'node:http';
import { mkdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { generate, matrix, tools } from './catalog.mjs';
import { matchesPublicAnswer, publicCases } from './public-catalog.mjs';

const HOST = '127.0.0.1';
const staticFiles = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/app.js', ['app.js', 'text/javascript; charset=utf-8']],
  ['/style.css', ['style.css', 'text/css; charset=utf-8']],
]);
const defaults = {notes: '', nodes: [], links: []};
const enc = JSON.stringify;
const dec = JSON.parse;

function error(status, message) {
  throw Object.assign(new Error(message), {status});
}

async function jsonBody(req) {
  if (!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type'] ?? '')) error(415, 'Use an application/json body.');
  const chunks = [];
  let total = 0;
  for await (const chunk of req.iterator({destroyOnReturn: false})) {
    total += chunk.length;
    if (total > 65536) error(413, 'Request is too large.');
    chunks.push(chunk);
  }
  let data;
  try { data = dec(Buffer.concat(chunks).toString('utf8')); } catch { error(400, 'Invalid JSON.'); }
  if (!data || typeof data !== 'object' || Array.isArray(data)) error(400, 'Expected a JSON object.');
  return data;
}

function savedWorkspace({notes, nodes, links}) {
  const label = value => typeof value === 'string' && value.trim() === value && value.length > 0 && value.length <= 64;
  if (typeof notes !== 'string' || notes.length > 20000 ||
      !Array.isArray(nodes) || nodes.length > 24 || !nodes.every(label) || new Set(nodes).size !== nodes.length ||
      !Array.isArray(links) || links.length > 48 ||
      !links.every(link => link && nodes.includes(link.from) && nodes.includes(link.to) && link.from !== link.to && label(link.label))) {
    error(400, 'Invalid notes or pivot board.');
  }
  return {notes, nodes, links: links.map(({from, to, label}) => ({from, to, label}))};
}

export function createLab(database, port = 8765) {
  const db = new DatabaseSync(database);
  db.exec(`
    PRAGMA foreign_keys = ON;
    PRAGMA busy_timeout = 5000;
    CREATE TABLE IF NOT EXISTS cases (
      id TEXT PRIMARY KEY, details TEXT NOT NULL, hints TEXT NOT NULL, walkthrough TEXT NOT NULL
    ) STRICT;
    CREATE TABLE IF NOT EXISTS records (
      case_id TEXT NOT NULL REFERENCES cases(id) ON DELETE CASCADE,
      reference TEXT NOT NULL, tool TEXT NOT NULL, source TEXT NOT NULL, fields TEXT NOT NULL,
      PRIMARY KEY (case_id, reference, tool)
    ) STRICT;
    CREATE TABLE IF NOT EXISTS artifacts (
      case_id TEXT NOT NULL REFERENCES cases(id) ON DELETE CASCADE,
      id TEXT NOT NULL, name TEXT NOT NULL, mime TEXT NOT NULL, content BLOB NOT NULL, metadata TEXT,
      PRIMARY KEY (case_id, id)
    ) STRICT;
    CREATE TABLE IF NOT EXISTS progress (
      case_id TEXT PRIMARY KEY REFERENCES cases(id) ON DELETE CASCADE,
      attempts INTEGER NOT NULL DEFAULT 0, completed_at TEXT, workspace TEXT NOT NULL
    ) STRICT;
  `);
  const putCase = db.prepare('INSERT INTO cases VALUES (?, ?, ?, ?)');
  const putRecord = db.prepare('INSERT INTO records VALUES (?, ?, ?, ?, ?)');
  const putArtifact = db.prepare('INSERT INTO artifacts VALUES (?, ?, ?, ?, ?, ?)');
  const getCase = db.prepare('SELECT * FROM cases WHERE id = ?');
  const getProgress = db.prepare('SELECT * FROM progress WHERE case_id = ?');

  function transaction(work) {
    db.exec('BEGIN IMMEDIATE');
    try {
      const result = work();
      db.exec('COMMIT');
      return result;
    } catch (cause) {
      db.exec('ROLLBACK');
      throw cause;
    }
  }

  function insert(template, variant = false) {
    const {records, artifacts, hints, walkthrough, ...details} = generate(template, variant);
    putCase.run(details.id, enc(details), enc(hints), enc(walkthrough));
    for (const r of records) putRecord.run(details.id, r.reference, r.tool, r.source, enc(r.fields));
    for (const a of artifacts) putArtifact.run(details.id, a.id, a.name, a.mime, a.content, enc(a.metadata));
    return details;
  }

  function seedPublic() {
    const insertPublic = db.prepare(`
      INSERT INTO cases VALUES (?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET details = excluded.details, hints = excluded.hints, walkthrough = excluded.walkthrough
    `);
    for (const {hints, walkthrough, ...details} of publicCases) {
      insertPublic.run(details.id, enc(details), enc(hints), enc(walkthrough));
    }
  }

  function reset() {
    transaction(() => {
      db.exec('DELETE FROM cases');
      for (const template of matrix) insert(template);
      seedPublic();
    });
  }

  transaction(() => {
    if (!db.prepare("SELECT 1 FROM cases WHERE id NOT LIKE 'public-%' LIMIT 1").get()) {
      for (const template of matrix) insert(template);
    }
    seedPublic();
  });

  const server = createServer(async (req, res) => {
    const headers = {
      'Content-Security-Policy': "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
      'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'Cache-Control': 'no-store',
    };
    function send(status, body, type = 'application/json; charset=utf-8', extra = {}) {
      res.writeHead(status, {...headers, 'Content-Type': type, ...extra});
      res.end(type.startsWith('application/json') ? enc(body) : body);
    }
    try {
      const actualPort = server.address()?.port ?? port;
      const origins = [`http://${HOST}:${actualPort}`, `http://localhost:${actualPort}`];
      if (!origins.includes('http://' + req.headers.host) || !req.url?.startsWith('/') || req.url.startsWith('//')) error(403, 'Use the local lab address.');
      if (req.headers.origin && !origins.includes(req.headers.origin)) error(403, 'Use the local lab origin.');
      if (!['GET', 'POST'].includes(req.method)) error(405, 'Method is unavailable.');
      const url = new URL(req.url, origins[0]);
      if (!origins.includes(url.origin)) error(403, 'Use the local lab address.');
      const get = req.method === 'GET';
      const {pathname, searchParams: params} = url;

      if (get && staticFiles.has(pathname)) {
        const [name, mime] = staticFiles.get(pathname);
        return send(200, readFileSync(new URL('./public/' + name, import.meta.url)), mime);
      }
      if (get && pathname === '/api/cases') {
        const track = params.get('track') ?? 'public';
        if (!['public', 'synthetic'].includes(track)) error(400, 'Choose a valid case catalog.');
        const cases = db.prepare(`
          SELECT c.details, p.case_id AS started, p.completed_at
          FROM cases c LEFT JOIN progress p ON p.case_id = c.id
          WHERE COALESCE(json_extract(c.details, '$.track'), 'synthetic') = ? ORDER BY c.rowid
        `).all(track);
        return send(200, cases.map(row => {
          const {template, briefing, objective, sources, ...card} = dec(row.details);
          return {...card, status: row.completed_at ? 'Completed' : row.started ? 'In progress' : 'New'};
        }));
      }

      const match = /^\/api\/cases\/([a-z0-9-]+)(?:\/([a-z]+)(?:\/([0-9]+))?)?$/.exec(pathname);
      if (!match) error(404, 'Page or resource was not found.');
      const [, id, action, item] = match;
      const row = getCase.get(id);
      if (!row) error(404, 'Case was not found.');
      const {template, ...details} = dec(row.details);
      const progress = getProgress.get(id);
      if (get && !action) {
        const artifacts = db.prepare('SELECT id, name, mime, metadata FROM artifacts WHERE case_id = ? ORDER BY CAST(id AS INTEGER)').all(id);
        return send(200, {...details, hintCount: 3, artifacts: artifacts.map(({metadata, ...a}) => ({...a, metadata: dec(metadata)})),
          state: {...(progress ? dec(progress.workspace) : defaults), attempts: progress?.attempts ?? 0, completed: Boolean(progress?.completed_at)},
        });
      }
      if (get && action === 'artifacts' && item) {
        const artifact = db.prepare('SELECT name, mime, content FROM artifacts WHERE case_id = ? AND id = ?').get(id, item);
        if (!artifact) error(404, 'Artifact was not found.');
        const disposition = params.get('download') === '1' ? 'attachment' : 'inline';
        return send(200, artifact.content, artifact.mime, {'Content-Disposition': `${disposition}; filename="${artifact.name}"`});
      }
      if (get && action === 'hint' && /^[1-3]$/.test(item)) {
        return send(200, {hint: dec(row.hints)[Number(item) - 1]});
      }
      if (item) error(404, 'Resource was not found.');
      if (get && action === 'writeup') {
        if (params.get('mode') !== 'study' && !progress?.completed_at) error(403, 'Complete the case to open its walkthrough in Practice Mode.');
        const {aliases, ...walkthrough} = dec(row.walkthrough);
        return send(200, walkthrough);
      }
      if (get && action === 'lookup') {
        if (details.track === 'public') error(404, 'Open the case’s public tools in your browser.');
        const tool = params.get('tool') ?? 'search';
        const query = params.get('q') ?? '';
        if (!Object.hasOwn(tools, tool) || query.length > 300) error(400, 'Choose a tool and use a query of up to 300 characters.');
        const terms = [...query.toLowerCase().matchAll(/"([^"]+)"|([^\s"]+)/g)].map(match => match[1] ?? match[2]);
        const preferredTool = tool === 'search' ? details.tool : tool;
        const results = db.prepare('SELECT reference, source, fields FROM records WHERE case_id = ? AND tool = ? ORDER BY rowid').all(id, preferredTool);
        return send(200, results.map(r => ({...r, fields: dec(r.fields)})).filter(r => {
          const haystack = [r.reference, r.source, ...Object.entries(r.fields).flat()].join(' ').toLowerCase();
          return terms.every(term => haystack.includes(term));
        }));
      }
      if (!get && action === 'answer') {
        const {answer} = await jsonBody(req);
        if (typeof answer !== 'string' || !answer.trim() || answer.length > 100) error(400, 'Enter a record reference.');
        const solution = dec(row.walkthrough);
        const correct = details.track === 'public'
          ? matchesPublicAnswer(answer, solution)
          : answer.trim().toUpperCase() === solution.answer;
        db.prepare(`
          INSERT INTO progress (case_id, attempts, completed_at, workspace) VALUES (?, 1, ?, ?)
          ON CONFLICT(case_id) DO UPDATE SET attempts = attempts + 1, completed_at = COALESCE(completed_at, excluded.completed_at)
        `).run(id, correct ? new Date().toISOString() : null, enc(defaults));
        const updated = getProgress.get(id);
        return send(200, {correct, attempts: updated.attempts, completed: Boolean(updated.completed_at)});
      }
      if (!get && action === 'state') {
        const workspace = savedWorkspace(await jsonBody(req));
        db.prepare(`
          INSERT INTO progress (case_id, workspace) VALUES (?, ?)
          ON CONFLICT(case_id) DO UPDATE SET workspace = excluded.workspace
        `).run(id, enc(workspace));
        return send(200, {saved: true});
      }
      if (!get && action === 'variant') {
        if (!template) error(404, 'Public cases use a fixed evidence set.');
        await jsonBody(req);
        return send(201, transaction(() => insert(template, true)));
      }
      error(404, 'Resource was not found.');
    } catch (cause) {
      if (!cause.status) console.error(cause);
      if (!res.destroyed) send(cause.status ?? 500, {error: cause.status ? cause.message : 'The local lab could not complete the request.'});
    }
  });
  return {db, server, reset};
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const argument = process.argv[2];
  if (argument && argument !== 'reset') {
    console.error('Usage: node server.mjs [reset]');
    process.exitCode = 1;
  } else {
    const directory = new URL('./data/', import.meta.url);
    mkdirSync(directory, {recursive: true});
    const lab = createLab(fileURLToPath(new URL('fieldwork.sqlite', directory)));
    if (argument === 'reset') {
      lab.reset();
      lab.db.close();
      console.log('Reset complete. 50 public cases and 50 fresh synthetic cases are ready.');
    } else {
      lab.server.listen(8765, HOST, () => console.log('Fieldwork running at http://127.0.0.1:8765'));
    }
  }
}

