import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { get } from 'node:http';
import { createLab } from './server.mjs';

test('catalog, scoped evidence, progression, variants and atomic reset', async (t) => {
  const lab = createLab(':memory:', 0);
  t.after(() => { lab.server.close(); lab.db.close(); });
  lab.server.listen(0, '127.0.0.1');
  await once(lab.server, 'listening');
  assert.equal(lab.server.address().address, '127.0.0.1');
  const base = 'http://127.0.0.1:' + lab.server.address().port;
  async function request(path, payload, extraHeaders) {
    const response = await fetch(base + path, payload === undefined ? {headers: extraHeaders} : {
      method: 'POST', headers: {'Content-Type': 'application/json', ...extraHeaders}, body: JSON.stringify(payload),
    });
    const body = response.headers.get('content-type').includes('application/json') ? await response.json() : Buffer.from(await response.arrayBuffer());
    return { status: response.status, body, headers: response.headers };
  }
  const publicBoard = (await request('/api/cases')).body;
  assert.equal(publicBoard.length, 50);
  const publicDomains = new Set(publicBoard.map(c => c.domain));
  assert.equal(publicDomains.size, 10);
  for (const domain of publicDomains) {
    assert.equal(new Set(publicBoard.filter(c => c.domain === domain).map(c => c.tier)).size, 5);
  }
  for (const card of publicBoard) {
    assert.equal(card.track, 'public');
    const path = '/api/cases/' + card.id;
    const detail = (await request(path)).body;
    assert.ok(detail.sources.length > 0);
    assert.ok(detail.sources.every(({url}) => new URL(url).protocol === 'https:'));
    assert.equal((await request(path + '/writeup')).status, 403);
    assert.equal((await request(path + '/lookup')).status, 404);
    assert.equal((await request(path + '/variant', {})).status, 404);
    const study = (await request(path + '/writeup?mode=study')).body;
    assert.ok(study.steps.length >= 4 && study.falseLead);
    assert.match(study.steps[0], /^Open /);
    assert.ok(study.tools.some(tool => /^(Browser Find|PDF viewer)/.test(tool.label)));
    for (const tool of study.tools) {
      assert.equal(new URL(tool.url).protocol, 'https:');
      assert.ok(tool.instruction && tool.input && tool.inputLabel);
    }
    assert.match(study.steps.at(-1), /^Enter the finding/);
    assert.ok(!Object.hasOwn(detail, 'walkthrough'));
    assert.ok(!Object.hasOwn(study, 'aliases'));
    assert.equal((await request(path + '/answer', {answer:study.answer})).body.correct, true);
  }
  const dnsGuide = (await request('/api/cases/public-dn-04/writeup?mode=study')).body;
  assert.ok(dnsGuide.tools.some(tool => tool.input === 'example.com' && tool.instruction.includes('NS and A')));
  const photoGuide = (await request('/api/cases/public-im-04/writeup?mode=study')).body;
  assert.ok(photoGuide.tools.some(tool => tool.input.startsWith('exiftool -a -G1')));
  const coordinates = '/api/cases/public-ge-02';
  assert.equal((await request(coordinates + '/answer', {answer:'-23.47314'})).body.correct, false);
  assert.equal((await request(coordinates + '/answer', {answer:'2.347314'})).body.correct, false);
  assert.equal((await request(coordinates + '/answer', {answer:'2347314'})).body.correct, false);
  assert.equal((await request('/api/cases/public-tl-03/answer', {answer:'1:09:24:15'})).body.correct, false);
  assert.equal((await request('/api/cases/public-tl-02/answer', {answer:'19690-7-21'})).body.correct, false);
  assert.equal((await request('/api/cases/public-tl-02/answer', {answer:'July 21, 1969'})).body.correct, true);
  assert.equal((await request('/api/cases/public-sp-01/answer', {answer:'nasagov'})).body.correct, false);
  assert.equal((await request('/api/cases/public-sp-01/answer', {answer:'WWW.NASA.GOV.'})).body.correct, true);
  assert.equal((await request('/api/cases/public-sp-03/answer', {answer:'Apollo 11 Lunar Surface Journal'})).body.correct, true);
  assert.equal((await request('/api/cases/public-ge-05/answer', {answer:'6.0 m'})).body.correct, false);
  assert.equal((await request('/api/cases/public-ge-05/answer', {answer:'-60 m'})).body.correct, false);
  assert.equal((await request('/api/cases/public-ge-05/answer', {answer:'60m'})).body.correct, true);
  assert.equal((await request(coordinates + '/answer', {answer:'+23.47314 E'})).body.correct, true);
  assert.equal((await request('/api/cases/public-pr-02/answer', {answer:'msc 00171'})).body.correct, true);
  assert.equal((await request('/api/cases?track=invalid')).status, 400);
  const board = (await request('/api/cases?track=synthetic')).body;
  assert.equal(board.length, 50);
  assert.equal(new Set(board.map(c => c.domain)).size, 10);
  for (const domain of new Set(board.map(c => c.domain))) {
    assert.equal(new Set(board.filter(c => c.domain === domain).map(c => c.tier)).size, 5);
  }
  for (const c of board) {
    const path = '/api/cases/' + c.id;
    const detail = (await request(path)).body;
    assert.equal(detail.hintCount, 3);
    assert.ok(detail.artifacts.length >= 2);
    assert.equal((await request(path + '/hint/4')).status, 404);
    assert.equal((await request(path + '/writeup')).status, 403);
    const solution = (await request(path + '/writeup?mode=study')).body;
    assert.ok(solution.steps.length >= 3);
    const all = (await request(path + '/lookup?tool=search')).body;
    const evidence = detail.artifacts.filter(a => a.name.endsWith('.txt'));
    const constraints = [];
    let handoff;
    for (const artifact of evidence.slice(1)) {
      const content = (await request(path + '/artifacts/' + artifact.id)).body.toString();
      const entries = content.split('\n').slice(2).filter(line => line.includes(': ')).map(line => {
        const split = line.indexOf(': ');
        return [line.slice(0, split), line.slice(split + 2)];
      });
      const fields = Object.fromEntries(entries);
      if (fields['Filter field']) {
        constraints.push(r => r.fields[fields['Filter field']] >= fields['Window opens'] && r.fields[fields['Filter field']] <= fields['Window closes']);
      } else if (fields['Conflicting field']) {
        constraints.push(r => r.fields[fields['Conflicting field']] === fields['Signed original']);
      } else if (fields['Active handoff']) {
        handoff = fields['Active handoff'];
      } else if (fields['Receipt field']) {
        const receipt = content.split('\n').find(line => line.startsWith(handoff + ' → ')).split(' → ')[1].trim();
        constraints.push(r => r.fields[fields['Receipt field']] === receipt);
      } else if (fields['Reference UTC clock']) {
        const offset = Number(fields['Collector local clock'].slice(0, 2)) - Number(fields['Reference UTC clock'].slice(0, 2));
        constraints.push(r => r.fields['Clock offset'] === 'UTC+' + String(offset).padStart(2,'0') + ':00');
      } else {
        const [key, value] = entries[0];
        constraints.push(r => r.fields[key] === value.trim());
      }
    }
    const matching = all.filter(r => constraints.every(check => check(r)));
    assert.deepEqual(matching.map(r => r.reference), [solution.answer]);
    assert.ok(!JSON.stringify(detail).includes(solution.answer));
  }
  const dnsCase = board.find(c => c.domain === 'Domains & DNS');
  const dnsPath = '/api/cases/' + dnsCase.id;
  const localDomain = (await request(dnsPath + '/lookup?tool=whois')).body[0].fields.Domain;
  assert.match(localDomain, /\.test$/);
  for (const [tool, field] of [['whois','Registrar'], ['dns','Answer'], ['ct','Issuer']]) {
    const results = (await request(dnsPath + '/lookup?tool=' + tool + '&q=' + localDomain)).body;
    assert.ok(results.length && results.every(record => record.fields[field]));
  }
  const denied = await new Promise((resolve, reject) => {
    get(base + '/api/cases', {headers:{host:'outside.test'}}, response => {
      response.resume();
      resolve(response.statusCode);
    }).on('error', reject);
  });
  assert.equal(denied, 403);
  const imageCase = board.find(c => c.domain === 'Images & metadata');
  const path = '/api/cases/' + imageCase.id;
  const details = (await request(path)).body;
  const image = details.artifacts.find(a => a.mime === 'image/png');
  const file = await request(path + '/artifacts/' + image.id + '?download=1');
  assert.equal(file.body.subarray(1, 4).toString(), 'PNG');
  assert.match(file.headers.get('content-disposition'), /^attachment/);
  assert.equal((await request(path + '/answer', {answer:'wrong'})).body.correct, false);
  const solution = (await request(path + '/writeup?mode=study')).body;
  assert.equal((await request(path + '/answer', {answer:solution.answer.toLowerCase()})).body.correct, true);
  assert.equal((await request(path + '/writeup')).status, 200);
  assert.equal((await request(path + '/state', {notes:'Compare versions', nodes:['A', 'B'], links:[{from:'A',to:'B',label:'matches'}]})).status, 200);
  const saved = (await request(path)).body.state;
  assert.equal(saved.attempts, 2);
  assert.equal(saved.notes, 'Compare versions');
  assert.equal(saved.links.length, 1);
  assert.equal((await request(path + '/state', {notes:'bad',nodes:[],links:[{from:'A',to:'B',label:'matches'}]})).status, 400);
  assert.equal((await request(path + '/variant', {}, {origin:'https://untrusted.test'})).status, 403);
  const variant = (await request(path + '/variant', {})).body;
  assert.notEqual(variant.id, imageCase.id);
  const variantPath = '/api/cases/' + variant.id;
  const variantAnswer = (await request(variantPath + '/writeup?mode=study')).body.answer;
  assert.notEqual(variantAnswer, solution.answer);
  assert.equal((await request(path + '/lookup?tool=search&q=' + variantAnswer)).body.length, 0);
  const page = await request('/');
  assert.equal(page.status, 200);
  assert.match(page.headers.get('content-security-policy'), /connect-src 'self'/);
  assert.equal((await request('/data/fieldwork.sqlite')).status, 404);
  lab.reset();
  const reseeded = (await request('/api/cases?track=synthetic')).body;
  assert.equal(reseeded.length, 50);
  assert.ok(reseeded.every(c => c.status === 'New'));
  assert.ok((await request('/api/cases')).body.every(c => c.status === 'New'));
  assert.equal((await request(variantPath)).status, 404);
  assert.deepEqual(lab.db.prepare('PRAGMA foreign_key_check').all(), []);
  assert.equal(lab.db.prepare('PRAGMA integrity_check').get().integrity_check, 'ok');
});

