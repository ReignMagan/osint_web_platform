import { randomBytes, randomInt } from 'node:crypto';
import { crc32, deflateSync } from 'node:zlib';

export const tiers = ['Beginner', 'Intermediate', 'Advanced', 'Expert', 'Master'];
export const tools = {
  search: 'Offline Search', whois: 'Mock WHOIS', dns: 'Mock DNS', ct: 'Mock CT',
  metadata: 'Metadata Inspector', archive: 'Archive Browser', logs: 'Log Browser',
};

const curriculum = [
  {
    domain: 'Search & provenance', code: 'SP', tool: 'search',
    titles: ['Original bulletin', 'Publisher attribution', 'Revision lineage', 'False syndication', 'Evidence chain'],
    subject: 'A bulletin circulates through a publisher index and several syndication feeds.',
    fields: [['Publisher accession','PUB'], ['Wire story ID','WIRE'], ['Revision date','DATE'], ['Distribution class','origin desk','wire mirror'], ['Retention receipt','RCPT']],
    sources: ['Publisher ledger','Wire intake slip','Revision register','Distribution manifest','Retention receipt'],
    concept: 'Publication provenance', parallel: 'Search index filters and publisher archives',
    falseLead: 'A syndicated entry can retain the headline and story ID while changing the credited publisher.',
  },
  {
    domain: 'Identity & aliases', code: 'ID', tool: 'search',
    titles: ['Directory attribution','Alias collision','Account migration','Ownership dispute','Alias reconciliation'],
    subject: 'A fictional community directory records handles, account migrations, and membership attestations.',
    fields: [['Directory handle','HANDLE'], ['Membership ID','MEM'], ['Migration date','DATE'], ['Claim source','member register','copied profile'], ['Attestation ID','ATT']],
    sources: ['Alias card','Membership register','Migration receipt','Ownership attestation','Directory audit'],
    concept: 'Entity resolution and alias reuse', parallel: 'Public profile directories and username history',
    falseLead: 'An identical handle can belong to different members. Compare stable membership and migration records.',
  },
  {
    domain: 'Domains & DNS', code: 'DN', tool: 'whois',
    toolByTier: ['whois','dns','ct','dns','whois'],
    titles: ['Registry note','DNS handoff','Certificate timeline','Suffix lookalike','Infrastructure history'],
    subject: 'A reserved synthetic domain appears in registry, DNS, and certificate materials.',
    fields: [['Domain','DOMAIN'], ['Zone serial','ZONE'], ['Certificate issue date','DATE'], ['Record scope','authoritative zone','cached zone'], ['Registry ticket','REG']],
    sources: ['Registry extract','Zone transfer note','Certificate receipt','Nameserver scope report','Registry audit'],
    concept: 'Host attribution and scope', parallel: 'WHOIS or RDAP, DNS records, and certificate transparency logs',
    falseLead: 'An adjacent domain or a cached zone can look related. Compare the exact name and dated zone data.',
  },
  {
    domain: 'Images & metadata', code: 'IM', tool: 'metadata', image: true,
    titles: ['Image accession','Export provenance','Capture timeline','Metadata conflict','Image corroboration'],
    subject: 'A synthetic survey plate was exported several times and its metadata appears in several index records.',
    fields: [['Image accession','IMG'], ['Export batch','BATCH'], ['Capture date','DATE'], ['Metadata origin','camera manifest','editor export'], ['Contact sheet ID','SHEET']],
    sources: ['Image intake slip','Export manifest','Capture register','Metadata audit','Contact sheet log'],
    concept: 'Image metadata provenance', parallel: 'ExifTool, contact sheets, and image asset catalogs',
    falseLead: 'An editor can rewrite embedded dates and metadata. Compare the capture register and independent contact-sheet entry.',
  },
  {
    domain: 'Geolocation', code: 'GE', tool: 'metadata', image: true,
    titles: ['Grid marker','Landmark crossing','Route reconstruction','Reused location caption','Site triangulation'],
    subject: 'A synthetic survey grid and route log describe a site near lookalike markers.',
    fields: [['Local grid marker','GRID'], ['Landmark pair','PAIR'], ['Survey date','DATE'], ['Location source','survey notebook','image caption'], ['Traverse closure ID','CLOSE']],
    sources: ['Grid legend','Landmark notes','Survey notebook','Caption comparison','Traverse log'],
    concept: 'Location corroboration', parallel: 'Offline maps, map grids, and landmark comparison',
    falseLead: 'A reused caption can identify the wrong site. Check the marker, landmark pair, and survey series.',
  },
  {
    domain: 'Archives & changes', code: 'AR', tool: 'archive',
    titles: ['Snapshot origin','Mirror comparison','Revision chronology','Backdated copy','Version reconstruction'],
    subject: 'An archive holds original snapshots, mirrors, and copies with plausible publication labels.',
    fields: [['Capture key','CAP'], ['Content fingerprint','HASH'], ['Captured date','DATE'], ['Archive scope','original capture','mirror copy'], ['Manifest ID','MAN']],
    sources: ['Capture docket','Fingerprint ledger','Capture timeline','Mirror audit','Archive manifest'],
    concept: 'Snapshot and revision provenance', parallel: 'WARC indexes and archive capture timelines',
    falseLead: 'A page can display a backdated publication label. The archive capture record answers when it was actually collected.',
  },
  {
    domain: 'Public records', code: 'PR', tool: 'search',
    titles: ['Filing origin','Entity disambiguation','Amendment sequence','Duplicate filing','Controlling record'],
    subject: 'A fictional records office maintains entries for similarly named entities and several amendments.',
    fields: [['Filing number','FILE'], ['Entity registration','ENT'], ['Effective date','DATE'], ['Filing status','accepted','superseded'], ['Clerk receipt','CLERK']],
    sources: ['Filing index','Entity register','Amendment chronology','Status docket','Clerk receipt'],
    concept: 'Controlling records and effective dates', parallel: 'Company registers and public filing indexes',
    falseLead: 'A later upload can contain a superseded amendment. Compare the effective date and controlling status.',
  },
  {
    domain: 'Timelines & logs', code: 'TL', tool: 'logs',
    titles: ['Event origin','Clock offset','Session chronology','Replay attribution','Sequence reconciliation'],
    subject: 'A simulation monitor and collector log disagree about the origin of several similar events.',
    fields: [['Event key','EVT'], ['Clock offset','OFFSET'], ['Normalized date','DATE'], ['Collector disposition','live event','replay'], ['Sequence receipt','SEQ']],
    sources: ['Event index','Clock calibration slip','Normalized event timeline','Collector report','Sequence log'],
    concept: 'Timeline normalization and event provenance', parallel: 'Structured log search and time-zone normalization',
    falseLead: 'A mirrored or replayed event can preserve the original ID with a new collector timestamp.',
  },
  {
    domain: 'Documents & attribution', code: 'DO', tool: 'metadata',
    titles: ['Document register','Author attribution','Draft sequence','Conflicting properties','Release provenance'],
    subject: 'A fictional document register describes several drafts and locally recorded releases.',
    fields: [['Document accession','DOC'], ['Editor assignment','EDIT'], ['Release date','DATE'], ['Property authority','release register','template properties'], ['Approval receipt','APR']],
    sources: ['Document register','Assignment roster','Release chronology','Properties comparison','Approval manifest'],
    concept: 'Document authorship and revision provenance', parallel: 'Document properties, revision logs, and signature manifests',
    falseLead: 'Template properties can carry someone else’s author label. Use the assignment and signed release history.',
  },
  {
    domain: 'Networks & relationships', code: 'NE', tool: 'search',
    titles: ['Relationship origin','Shared identifier','Link chronology','Weak association','Relationship graph'],
    subject: 'A synthetic association registry contains relationship claims, indirect leads, and supporting records.',
    fields: [['Relationship accession','REL'], ['Shared organization key','ORG'], ['Association date','DATE'], ['Link evidence','direct register','name coincidence'], ['Corroboration key','COR']],
    sources: ['Relationship card','Organization register','Association chronology','Link assessment','Corroboration ledger'],
    concept: 'Relationship strength and corroboration', parallel: 'Entity graphs and public organization registers',
    falseLead: 'A shared name creates a lead. Establish the relationship through stable identifiers and dated corroboration.',
  },
];

export const matrix = curriculum.flatMap((_, domain) => tiers.map((_, tier) => ({ domain, tier })));
const tierMethods = [
  'Find the original indexed record by matching the accession.',
  'Join the two source records on both independent identifiers.',
  'Use the collection window to separate in-period and out-of-period candidates.',
  'Reconcile the competing source claims using the scope of the signed record.',
  'Trace the handoff key to its final receipt and corroborate the complete record.',
];
const slug = value => value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const token = () => randomBytes(5).toString('hex').toUpperCase();
const pick = items => items[randomInt(items.length)];

function valueFor(type, suffix, other = false) {
  if (type === 'DOMAIN') return `station-${other ? 'relay-' : ''}${suffix.toLowerCase()}.test`;
  if (type === 'DATE') return `2034-${String(randomInt(1, 13)).padStart(2, '0')}-${other ? '20' : '06'}`;
  if (type === 'OFFSET') return other ? 'UTC−07:00' : pick(['UTC+01:00', 'UTC+02:00', 'UTC+04:00']);
  return `${type}-${suffix}${other ? '-R' : ''}`;
}

function pngChunk(type, data) {
  const name = Buffer.from(type);
  const length = Buffer.alloc(4);
  const checksum = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  checksum.writeUInt32BE(crc32(Buffer.concat([name, data])));
  return Buffer.concat([length, name, data, checksum]);
}

function surveyImage(fields, marker) {
  const width = 480;
  const height = 240;
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header[8] = 8;
  header[9] = 2;
  const stride = width * 3 + 1;
  const pixels = Buffer.alloc(height * stride);
  const center = 56 + marker * 26;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const ix = y * stride + x * 3 + 1;
      const radius = Math.hypot((x - center) * 0.75, y - 122);
      const contour = radius < 142 && (radius + 5 * Math.sin(x / 25)) % 19 < 1.4;
      const site = Math.abs(x - center) < 15 && Math.abs(y - 122) < 2 || Math.abs(x - center) < 2 && Math.abs(y - 122) < 15;
      const grid = x % 24 === 0 || y % 24 === 0;
      pixels.set(site ? [234, 182, 104] : contour ? [63, 128, 114] : grid ? [31, 60, 55] : [14, 35, 32], ix);
    }
  }
  const metadata = Object.entries(fields).map(([key, value]) => pngChunk('tEXt', Buffer.from(key + '\0' + value, 'latin1')));
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), pngChunk('IHDR', header), ...metadata, pngChunk('IDAT', deflateSync(pixels)), pngChunk('IEND', Buffer.alloc(0))]);
}

export function generate({domain, tier}, variant = false) {
  const template = curriculum[domain];
  const suffix = token();
  const id = `${template.code.toLowerCase()}-${tier + 1}-${suffix.toLowerCase()}`;
  const tool = template.toolByTier?.[tier] ?? template.tool;
  const spec = template.fields.slice(0, tier + 1);
  const entries = spec.map(([key, type, alternative]) => [
    key, alternative ? type : valueFor(type, suffix), alternative ?? valueFor(type, suffix, true),
  ]);
  if (template.code === 'TL' && tier >= 1) entries[1][2] = 'UTC-07:00';
  if (tier >= 2) entries[2][2] = entries[2][1].slice(0, -2) + '20';
  const recordCount = tier + 3;
  const solutionIndex = randomInt(recordCount);
  const records = Array.from({length: recordCount}, (_, index) => {
    const fault = (index + spec.length - 1) % spec.length;
    const fields = Object.fromEntries(entries.map(([key, value, alternate], i) => [key, index !== solutionIndex && i === fault ? alternate : value]));
    const reference = `${template.code}-${token()}`;
    const source = `${template.sources[tier]} · File ${index + 1}`;
    return { reference, source, fields, tool };
  });

  if (template.code === 'DN') {
    const dnsFields = {
      whois: {Registrar: 'Synthetic Registry', Status: 'active'},
      dns: {Type: 'A', Answer: '192.0.2.' + randomInt(1, 255), TTL: '3600'},
      ct: {Issuer: 'Synthetic Issuing CA', 'Log index': String(randomInt(1000, 9000))},
    };
    for (const record of [...records]) {
      for (const [kind, fields] of Object.entries(dnsFields)) {
        const view = {...record, tool: kind, fields: {...record.fields, ...fields}};
        if (kind === tool) records[records.indexOf(record)] = view;
        else records.push(view);
      }
    }
  }
  const answer = records[solutionIndex].reference;
  const artifacts = [];
  function add(name, content, mime = 'text/plain; charset=utf-8', metadata = null) {
    artifacts.push({ id: String(artifacts.length + 1), name, mime, content: Buffer.from(content), metadata });
  }
  add('case-intake.txt', `${template.titles[tier]}\nSynthetic case intake\n\n${template.subject}\n${tierMethods[tier]}\nReturn the reference for the one record consistent with the supplied evidence.`);
  const evidence = entries.map(([key, value, alternate], i) => {
    const source = template.sources[i];
    const intro = `${source}\nSynthetic evidence export\n`;
    if (template.code === 'TL' && i === 1) {
      const localHour = String(12 + Number(value.slice(4, 6))).padStart(2, '0');
      add(slug(source) + '.txt', intro + `Reference UTC clock: 12:00\nCollector local clock: ${localHour}:00\nThe two clocks were sampled at the same instant. Calculate the collector offset.`);
      return `Compare both clocks in ${source}. Collector time minus UTC gives ${value}. Apply that offset to the candidates.`;
    }
    if (i === 2) {
      const start = value.slice(0, -2) + '03';
      const end = value.slice(0, -2) + '09';
      add(slug(source) + '.txt', intro + `Filter field: ${key}\nWindow opens: ${start}\nWindow closes: ${end}\nThe accepted interval includes both endpoints. Use the record date specified above.`);
      return `Keep candidates whose ${key.toLowerCase()} is within ${start} through ${end}, inclusive. That rules out the out-of-window entry dated ${alternate}.`;
    }
    if (i === 3) {
      const signed = `Signed original: ${value}`;
      const copy = `Unsigned copy: ${alternate}`;
      const claims = randomInt(2) ? [signed, copy] : [copy, signed];
      add(slug(source) + '.txt', intro + `Conflicting field: ${key}\n${claims.join('\n')}\nOnly the signed original applies to this review scope. The unsigned copy is retained for comparison.`);
      return `Compare the claims in ${source}. The signed original applies to the review scope, so use ${key} = ${value}.`;
    }
    if (i === 4) {
      const accepted = 'HANDOFF-' + token();
      const unrelated = 'HANDOFF-' + token();
      const mappings = [`${accepted} → ${value}`, `${unrelated} → ${alternate}`];
      if (randomInt(2)) mappings.reverse();
      add('routing-slip.txt', `Routing slip\nSynthetic case handoff\nActive handoff: ${accepted}\nThe destination ledger records the receipt for each handoff.`);
      add(slug(source) + '.txt', intro + `Receipt field: ${key}\n${mappings.join('\n')}`);
      return `Follow ${accepted} from the routing slip into ${source}. Corroborate the candidate with ${key} = ${value}.`;
    }
    add(slug(source) + '.txt', intro + `${key}: ${value}`);
    return `Open ${source}. Keep candidates with ${key} = ${value}.`;
  });
  if (template.image) {
    const metadata = Object.fromEntries(entries.slice(0, 2).map(([key, value]) => [key, value]));
    add('survey-plate.png', surveyImage(metadata, randomInt(14)), 'image/png', metadata);
  }
  const query = `"${entries[0][1]}"`;
  const keys = spec.map(([key]) => key);
  return {
    id, code: `${template.code}-${String(tier + 1).padStart(2, '0')}${variant ? 'V-' + suffix.slice(0, 4) : ''}`,
    domain: template.domain, tier: tiers[tier], title: template.titles[tier],
    summary: tierMethods[tier], briefing: template.subject, objective: 'Submit the matching record reference.',
    variant, template: {domain, tier}, records, artifacts, tool,
    hints: [
      `Start with ${template.sources[0]}. It contains the ${entries[0][0].toLowerCase()} used to open this case.`,
      `Open ${tools[tool]} and compare ${keys.join(', ')} with the evidence files. ${tierMethods[tier]}`,
      `Search for ${query}. ${evidence.slice(1).join(' ') || 'Check the exact accession before submitting the matching record reference.'}`,
    ],
    walkthrough: {
      concept: template.concept,
      steps: [
        `Open ${template.sources[0]} and capture ${entries[0][0]} = ${entries[0][1]} as your initial pivot.`,
        `In ${tools[tool]}, search for ${query} and record the remaining candidate references.`,
        ...evidence.slice(1),
        `Confirm that only ${answer} matches the complete evidence and submit that record reference.`,
      ],
      falseLead: template.falseLead,
      parallel: `${template.parallel}. In live research, document source, collection time, exact identifiers, and any unresolved conflicts.`,
      answer,
    },
  };
}

