'use strict';

const $ = id => document.getElementById(id);
const difficulty = ['Beginner', 'Intermediate', 'Advanced', 'Expert', 'Master'];
const toolNames = {search:'Offline Search', whois:'Mock WHOIS', dns:'Mock DNS', ct:'Mock CT', metadata:'Metadata Inspector', archive:'Archive Browser', logs:'Log Browser'};
const panes = ['Evidence', 'Lookup tools', 'Pivot board', 'Notes', 'Walkthrough'];
let catalog = [];
let domain = '';
let track = 'public';
let current;
let routeVersion = 0;
let saveQueue = Promise.resolve();

function node(type, attributes = {}, ...children) {
  const element = document.createElement(type);
  for (const [key, value] of Object.entries(attributes)) {
    if (key.startsWith('on')) element.addEventListener(key.slice(2), value);
    else if (key === 'value') element.value = value;
    else if (value !== undefined) element.setAttribute(key, value);
  }
  element.append(...children);
  return element;
}

async function api(path, data) {
  const response = await fetch(path, data === undefined ? undefined : {
    method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(data),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error ?? 'The local request failed.');
  return result;
}

function showError(error) {
  $('notice').textContent = error.message;
  $('notice').hidden = false;
}

function pathFor(session, action = '') {
  return '/api/cases/' + session.id + action;
}

const badge = tier => node('span', {class: 'tier ' + tier.toLowerCase()}, tier);
const message = text => node('p', {class:'message', role:'status'}, text ?? '');
const downloadLink = (session, artifact) => pathFor(session, '/artifacts/' + artifact.id);

function option(value, label = value) {
  return node('option', {value}, label);
}

for (const tier of difficulty) $('tier-filter').append(option(tier));
for (const id of ['tier-filter', 'status-filter']) $(id).addEventListener('change', renderCases);
try { if (localStorage.getItem('fieldwork-track') === 'synthetic') track = 'synthetic'; } catch {}
function loadMode() {
  let saved;
  try { saved = localStorage.getItem('fieldwork-mode-' + track); } catch {}
  if (track === 'synthetic' && !saved) {
    try { saved = localStorage.getItem('fieldwork-mode'); } catch {}
  }
  $('mode').value = saved === 'study' || saved === 'practice' ? saved : track === 'public' ? 'study' : 'practice';
}

function setMode(mode) {
  $('mode').value = mode;
  try { localStorage.setItem('fieldwork-mode-' + track, mode); } catch {}
  if (current?.tab === 'Walkthrough') renderPane(current);
}

$('track').value = track;
loadMode();
$('track').addEventListener('change', () => {
  track = $('track').value;
  domain = '';
  loadMode();
  try { localStorage.setItem('fieldwork-track', track); } catch {}
  route();
});
$('mode').addEventListener('change', () => setMode($('mode').value));

function renderBoard() {
  $('catalog-kicker').textContent = track === 'public' ? 'PUBLIC-SOURCE INVESTIGATIONS' : 'OFFLINE INVESTIGATION LAB';
  $('catalog-description').textContent = track === 'public'
    ? 'Investigate NASA’s Apollo 11 archive and IANA’s reserved example.com domain using public tools.'
    : 'Practice on synthetic evidence with simulated tools. All lookups stay in this lab.';
  const counts = new Map();
  for (const c of catalog) counts.set(c.domain, (counts.get(c.domain) ?? 0) + 1);
  const buttons = [['',catalog.length], ...counts].map(([value,count]) =>
    node('button', {class:'domain-button', type:'button', 'aria-pressed':String(domain === value), onclick: () => {
      domain = value;
      for (const button of $('domain-filters').children) button.setAttribute('aria-pressed', String(button.dataset.domain === domain));
      renderCases();
    }, 'data-domain':value}, node('span', {}, value || 'All domains'), node('strong', {}, String(count))));
  $('domain-filters').replaceChildren(...buttons);
  const completed = catalog.filter(c => c.status === 'Completed').length;
  const active = catalog.filter(c => c.status === 'In progress').length;
  $('count-total').textContent = catalog.length;
  $('count-active').textContent = active;
  $('count-done').textContent = completed;
  const percentage = catalog.length ? Math.round(completed * 100 / catalog.length) : 0;
  $('completion').value = percentage;
  $('completion-label').textContent = percentage + '%';
  renderCases();
}

function renderCases() {
  const tier = $('tier-filter').value;
  const status = $('status-filter').value;
  const visible = catalog.filter(c => (!domain || c.domain === domain) && (!tier || c.tier === tier) && (!status || c.status === status));
  $('cases-title').textContent = domain || 'All cases';
  $('result-count').textContent = visible.length + (visible.length === 1 ? ' case' : ' cases');
  $('case-list').replaceChildren(...visible.map(c => node('a', {class:'case-card', href:'#case/' + c.id},
    node('div', {class:'case-top'}, node('span', {class:'case-code'}, c.code), badge(c.tier)),
    node('h3', {}, c.title),
    node('p', {}, c.domain + (c.variant ? ' · Variant' : '')),
    node('div', {class:'case-bottom'}, node('span', {class:'case-status ' + c.status.toLowerCase().replace(' ', '-')}, c.status), node('span', {class:'case-arrow', 'aria-hidden':'true'}, '↗')),
  )));
  if (!visible.length) $('case-list').append(node('p', {class:'empty'}, 'No cases match these filters.'));
}

async function route() {
  const version = ++routeVersion;
  $('notice').hidden = true;
  const caseId = /^#case\/([a-z0-9-]+)$/.exec(location.hash)?.[1];
  try {
    await saveQueue;
    if (version !== routeVersion) return;
    if (!caseId) {
      current = undefined;
      $('workbench').hidden = true;
      $('board').hidden = false;
      const cases = await api('/api/cases?track=' + track);
      if (version !== routeVersion) return;
      catalog = cases;
      renderBoard();
      if (location.hash === '#board') {
        $('main').focus({preventScroll:true});
        window.scrollTo(0, 0);
      }
      return;
    }
    const detail = await api('/api/cases/' + caseId);
    if (version !== routeVersion) return;
    const caseTrack = detail.track ?? 'synthetic';
    if (caseTrack !== track) {
      track = caseTrack;
      domain = '';
      $('track').value = track;
      loadMode();
    }
    current = {...detail, tab:'Evidence', hints:[], activeArtifact:detail.artifacts[0]?.id, lookup:detail.tool, query:'', results:null};
    $('board').hidden = true;
    $('workbench').hidden = false;
    renderWorkbench(current);
    $('main').focus();
    window.scrollTo(0, 0);
  } catch (error) {
    if (version === routeVersion) showError(error);
  }
}

function renderWorkbench(session) {
  function selectPane(tab) {
    session.tab = tab;
    for (const button of tabButtons) button.setAttribute('aria-pressed', String(button.textContent === tab));
    renderPane(session);
  }
  const tabButtons = panes.map(tab => node('button', {type:'button', 'aria-pressed':String(session.tab === tab), onclick: () => selectPane(tab)}, tab));
  const guide = node('button', {type:'button', class:'primary guide-button', onclick: () => {
    selectPane('Walkthrough');
    session.body.querySelector('h2').focus();
  }}, 'Open step-by-step guide');
  session.body = node('div', {class:'pane-body'});
  session.caseStatus = node('span', {class:'case-status'}, session.state.completed ? 'Completed' : session.state.attempts ? 'In progress' : 'Open case');
  const variant = node('button', {type:'button', onclick: async () => {
    variant.disabled = true;
    try {
      const result = await api(pathFor(session, '/variant'), {});
      if (session === current) location.hash = '#case/' + result.id;
    } catch (error) { showError(error); } finally { variant.disabled = false; }
  }}, 'Generate variant');
  $('workbench').replaceChildren(
    node('a', {href:'#board', class:'breadcrumb'}, '← Challenge board'),
    node('header', {class:'case-heading'}, node('div', {},
      node('div', {class:'case-top'}, node('span', {class:'case-code'}, session.code), badge(session.tier), session.caseStatus),
      node('h1', {}, session.title), node('p', {}, session.domain + (session.variant ? ' · Generated variant' : ''))),
    session.track === 'public' ? guide : variant),
    node('div', {class:'work-grid'},
      node('section', {class:'pane', 'aria-label':'Case tools'}, node('nav', {class:'tabs', 'aria-label':'Investigation tools'}, ...tabButtons), session.body),
      node('aside', {'aria-label':'Case briefing and submission'},
        node('section', {class:'panel'}, node('h2', {}, 'Briefing'), node('p', {}, session.briefing), node('p', {}, session.summary), node('strong', {}, session.objective)),
        hintPanel(session), answerPanel(session))),
  );
  renderPane(session);
}

function hintPanel(session) {
  const labels = ['Direction', 'Method', 'Query guidance'];
  const list = node('ol', {class:'hints', 'aria-live':'polite'});
  const button = node('button', {type:'button', onclick: async () => {
    button.disabled = true;
    try {
      const result = await api(pathFor(session, '/hint/' + (session.hints.length + 1)));
      list.append(node('li', {}, node('strong', {}, labels[session.hints.length] + ' · '), result.hint));
      session.hints.push(result.hint);
      button.textContent = session.hints.length === session.hintCount ? 'All hints revealed' : 'Reveal hint ' + (session.hints.length + 1);
    } catch (error) { showError(error); } finally { button.disabled = session.hints.length === session.hintCount; }
  }}, 'Reveal hint 1');
  return node('section', {class:'panel'}, node('h2', {}, 'Progressive hints'), list, button);
}

function answerPanel(session) {
  const isPublic = session.track === 'public';
  const input = node('input', {id:'answer', maxlength:100, required:'', placeholder:isPublic ? 'Enter the requested finding' : 'Example: AB-1234567890', autocomplete:'off'});
  const output = message(session.state.attempts + ' attempts');
  const submit = node('button', {class:'primary'}, 'Submit answer');
  const form = node('form', {class:'stack', onsubmit:async event => {
    event.preventDefault();
    submit.disabled = true;
    try {
      const result = await api(pathFor(session, '/answer'), {answer:input.value});
      Object.assign(session.state, result);
      session.caseStatus.textContent = result.completed ? 'Completed' : 'In progress';
      output.textContent = (result.correct ? 'Case completed. Walkthrough unlocked.' : 'That answer does not match the evidence.') + ' · ' + result.attempts + ' attempts';
      if (result.completed && session.tab === 'Walkthrough') renderPane(session);
    } catch (error) { output.textContent = error.message; } finally { submit.disabled = false; }
  }}, node('label', {class:'form-label', for:'answer'}, isPublic ? 'Finding' : 'Record reference', input), submit);
  return node('section', {class:'panel'}, node('h2', {}, 'Submit a finding'), form, output);
}

function fieldsList(fields) {
  return node('dl', {}, ...Object.entries(fields).flatMap(([key, value]) => [node('dt', {}, key), node('dd', {}, value)]));
}

function publicResources(session) {
  const links = session.sources.map(({url,label}) => node('div', {class:'artifact-row'},
    node('span', {}, label),
    node('a', {href:url, target:'_blank', rel:'noopener noreferrer', 'aria-label':'Open ' + label + ' in a new tab'}, 'Open ↗')));
  return node('div', {class:'artifact-list'}, ...links);
}

function evidencePane(session) {
  if (session.track === 'public') return [
    node('h2', {}, 'Public evidence'),
    node('p', {class:'muted'}, 'Open these public resources in a new tab. Save source URLs and findings in your notes.'),
    publicResources(session),
  ];
  const preview = node('div', {class:'preview', 'aria-live':'polite'});
  const buttons = session.artifacts.map(artifact => node('button', {type:'button', 'data-id':artifact.id, 'aria-pressed':String(artifact.id === session.activeArtifact), onclick: () => {
    session.activeArtifact = artifact.id;
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.id === artifact.id));
    view(artifact);
  }}, artifact.name));
  async function view(artifact) {
    preview.replaceChildren(node('p', {class:'muted'}, 'Loading ' + artifact.name + '…'));
    try {
      const url = downloadLink(session, artifact);
      if (artifact.mime === 'image/png') {
        preview.replaceChildren(node('img', {src:url, alt:'Synthetic survey grid with a marked site and contour lines'}), fieldsList(artifact.metadata));
        return;
      }
      const response = await fetch(url);
      if (!response.ok) throw new Error('The artifact could not be loaded.');
      const text = await response.text();
      if (session.activeArtifact === artifact.id) preview.replaceChildren(node('pre', {}, text));
    } catch (error) {
      if (session.activeArtifact === artifact.id) preview.textContent = error.message;
    }
  }
  const rows = session.artifacts.map((artifact, index) => node('div', {class:'artifact-row'}, buttons[index],
    node('a', {href:downloadLink(session, artifact) + '?download=1', download:artifact.name, 'aria-label':'Download ' + artifact.name}, 'Download ↓')));
  const selected = session.artifacts.find(a => a.id === session.activeArtifact);
  if (selected) view(selected);
  return [node('h2', {}, 'Evidence files'), node('p', {class:'muted'}, 'Inspect the supplied artifacts and compare their identifiers with the local index.'), node('div', {class:'artifact-list'}, ...rows), preview];
}

function lookupPane(session) {
  if (session.track === 'public') return [
    node('h2', {}, 'Real-world lookup tools'),
    node('p', {}, session.tool),
    node('p', {class:'muted'}, 'Use the linked tools in your browser. Fieldwork stores your notes and scores locally.'),
    publicResources(session),
  ];
  const choice = node('select', {id:'tool'}, ...Object.entries(toolNames).map(([key, label]) => option(key, label)));
  choice.value = session.lookup;
  const query = node('input', {id:'query', type:'search', maxlength:300, value:session.query, placeholder:'Record ID, phrase, or keyword', autocomplete:'off'});
  const output = node('div', {class:'lookup-results', 'aria-live':'polite'});
  const run = node('button', {class:'primary'}, 'Run lookup');
  const form = node('form', {class:'stack', onsubmit:async event => {
    event.preventDefault();
    session.lookup = choice.value;
    session.query = query.value;
    run.disabled = true;
    try {
      const params = new URLSearchParams({tool:session.lookup,q:session.query});
      session.results = await api(pathFor(session, '/lookup?' + params));
      renderResults();
    } catch (error) { output.textContent = error.message; } finally { run.disabled = false; }
  }}, node('label', {class:'form-label', for:'tool'}, 'Simulated utility', choice),
  node('label', {class:'form-label', for:'query'}, 'Query', query), run);
  function renderResults() {
    if (!session.results) return;
    output.replaceChildren(node('p', {class:'tool-label'}, session.results.length + ' matching records'));
    for (const record of session.results) {
      const status = message();
      const add = node('button', {type:'button', onclick:() => addNode(session, record.reference, status)}, 'Add to pivot board');
      output.append(node('article', {class:'record'}, node('h3', {}, record.reference), node('p', {}, record.source), fieldsList(record.fields), add, status));
    }
  }
  choice.addEventListener('change', () => {
    session.lookup = choice.value;
    session.results = null;
    output.replaceChildren();
  });
  query.addEventListener('input', () => { session.query = query.value; });
  renderResults();
  return [node('h2', {}, 'Local lookup tools'),
    node('p', {class:'muted'}, 'Search the active case only. Use quotes for an exact phrase or leave the query blank to list records.'), form,
    node('p', {class:'tool-label'}, 'Case index · ' + toolNames[session.tool]), output];
}

function persist(session) {
  const {notes,nodes,links} = session.state;
  const state = {notes,nodes:[...nodes],links:[...links]};
  const task = saveQueue.then(() => api(pathFor(session, '/state'), state));
  saveQueue = task.catch(() => {});
  return task.then(result => {
    if (!session.state.completed) session.caseStatus.textContent = 'In progress';
    return result;
  });
}

async function addNode(session, value, output, refresh) {
  if (!value || session.state.nodes.includes(value) || session.state.nodes.length >= 24) {
    output.textContent = 'Use a unique label. The board holds up to 24 entities.';
    return;
  }
  session.state.nodes.push(value);
  try {
    await persist(session);
    output.textContent = 'Entity added.';
    refresh?.();
  } catch (error) { output.textContent = error.message; }
}

function drawGraph(canvas, state) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width, h = canvas.height;
  ctx.strokeStyle = '#233a32';
  ctx.lineWidth = 1;
  for (let x = 0; x < w; x += 24) { ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,h); ctx.stroke(); }
  for (let y = 0; y < h; y += 24) { ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(w,y); ctx.stroke(); }
  const columns = Math.min(4, Math.max(1, Math.ceil(Math.sqrt(state.nodes.length))));
  const rows = Math.max(1, Math.ceil(state.nodes.length / columns));
  const positions = new Map(state.nodes.map((label, i) => [label, [(i % columns + .5) * w / columns, (Math.floor(i / columns) + .5) * h / rows]]));
  ctx.font = '13px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (!positions.size) { ctx.fillStyle = '#a4b6ad'; ctx.fillText('Add an entity to begin mapping pivots.', w/2, h/2); }
  for (const link of state.links) {
    const [x,y] = positions.get(link.from);
    const [u,v] = positions.get(link.to);
    ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(u,v); ctx.strokeStyle = '#87ab80'; ctx.stroke();
    const angle = Math.atan2(v-y,u-x);
    const arrow = [u - Math.cos(angle)*31, v - Math.sin(angle)*31];
    ctx.beginPath(); ctx.moveTo(...arrow);
    ctx.lineTo(arrow[0] - Math.cos(angle-.55)*9, arrow[1] - Math.sin(angle-.55)*9);
    ctx.moveTo(...arrow);
    ctx.lineTo(arrow[0] - Math.cos(angle+.55)*9, arrow[1] - Math.sin(angle+.55)*9);
    ctx.stroke();
  }
  for (const [label,[x,y]] of positions) {
    const short = label.length > 18 ? label.slice(0,17) + '…' : label;
    const width = ctx.measureText(short).width + 18;
    ctx.fillStyle = '#243b2c'; ctx.fillRect(x-width/2,y-13,width,26);
    ctx.strokeStyle = '#587861'; ctx.strokeRect(x-width/2,y-13,width,26);
    ctx.fillStyle = '#d4f4bc'; ctx.fillText(short,x,y);
  }
}

function graphPane(session) {
  const {state} = session;
  const refresh = () => { if (session === current && session.tab === 'Pivot board') renderPane(session); };
  const status = message();
  const entity = node('input', {id:'entity', required:'', maxlength:64, placeholder:'Source, record, or identifier'});
  const addEntity = node('form', {class:'stack', onsubmit:event => {
    event.preventDefault();
    addNode(session, entity.value.trim(), status, refresh);
  }}, node('label', {class:'form-label', for:'entity'}, 'Entity label'), node('div', {class:'row'}, entity, node('button', {}, 'Add entity')));
  const canvas = node('canvas', {class:'graph', width:640, height:Math.max(210, Math.ceil(state.nodes.length/4)*56), 'aria-hidden':'true'});
  drawGraph(canvas,state);
  const entities = node('ul', {class:'graph-list'}, ...state.nodes.map(value => node('li', {}, node('span', {}, value),
    node('button', {type:'button', 'aria-label':'Remove entity ' + value, onclick:async () => {
      state.nodes = state.nodes.filter(label => label !== value);
      state.links = state.links.filter(link => link.from !== value && link.to !== value);
      try { await persist(session); refresh(); } catch (error) { status.textContent = error.message; }
    }}, 'Remove'))));
  const links = node('ul', {class:'graph-list'}, ...state.links.map((link,i) => node('li', {}, node('span', {}, link.from + ' → ' + link.to + ' · ' + link.label),
    node('button', {type:'button', 'aria-label':'Remove link ' + link.label, onclick:async () => {
      state.links = state.links.filter((_, index) => index !== i);
      try { await persist(session); refresh(); } catch (error) { status.textContent = error.message; }
    }}, 'Remove'))));
  const contents = [node('h2', {}, 'Entity pivot board'), canvas, addEntity, status, entities];
  if (state.nodes.length < 2) return contents;
  const from = node('select', {id:'from'}, ...state.nodes.map(value => option(value)));
  const to = node('select', {id:'to'}, ...state.nodes.map(value => option(value)));
  to.selectedIndex = 1;
  const label = node('input', {id:'link-label', required:'', maxlength:64, placeholder:'e.g. cites or corroborates'});
  contents.push(node('form', {class:'stack', onsubmit:async event => {
    event.preventDefault();
    const link = {from:from.value,to:to.value,label:label.value.trim()};
    if (link.from === link.to || !link.label || state.links.length >= 48 || state.links.some(existing => existing.from === link.from && existing.to === link.to && existing.label === link.label)) {
      status.textContent = 'Choose two different entities and a new relationship label. The board holds up to 48 links.';
      return;
    }
    state.links.push(link);
    try { await persist(session); refresh(); } catch (error) { status.textContent = error.message; }
  }}, node('div', {class:'row'}, node('label', {class:'form-label', for:'from'}, 'From', from), node('label', {class:'form-label', for:'to'}, 'To', to)),
  node('label', {class:'form-label', for:'link-label'}, 'Relationship', label), node('button', {}, 'Add link')), links);
  return contents;
}

function notesPane(session) {
  const output = message();
  const input = node('textarea', {id:'scratchpad', maxlength:20000, value:session.state.notes, placeholder:'Record observations, hypotheses, and evidence references.', oninput:event => {
    session.state.notes = event.target.value;
    output.textContent = 'Unsaved notes';
  }});
  return [node('h2', {}, 'Notes scratchpad'), node('form', {class:'stack', onsubmit:async event => {
    event.preventDefault();
    const savedNotes = session.state.notes;
    try {
      await persist(session);
      if (session.state.notes === savedNotes) output.textContent = 'Notes saved locally.';
    } catch (error) { output.textContent = error.message; }
  }}, node('label', {class:'form-label', for:'scratchpad'}, 'Case notes', input), node('button', {class:'primary'}, 'Save notes')), output];
}

function guideTools(tools) {
  return node('ul', {class:'guide-tools'}, ...tools.map(({label, url, inputLabel, input, instruction}) => {
    const status = node('span', {class:'tool-copy-status', role:'status'});
    return node('li', {class:'record'},
      node('a', {href:url, target:'_blank', rel:'noopener noreferrer'}, label + ' ↗'),
      node('p', {}, instruction),
      node('div', {class:'tool-input'}, node('span', {class:'tool-label'}, inputLabel),
        node('code', {}, input),
        node('button', {type:'button', 'aria-label':'Copy ' + inputLabel.toLowerCase() + ' for ' + label, onclick:async () => {
          try {
            await navigator.clipboard.writeText(input);
            status.textContent = 'Copied.';
          } catch {
            status.textContent = 'Select the text and copy it manually.';
          }
        }}, 'Copy'), status));
  }));
}

function walkthroughPane(session) {
  const mode = $('mode').value;
  const isPublic = session.track === 'public';
  const title = node('h2', {tabindex:'-1'}, isPublic ? 'Step-by-step walkthrough' : 'Walkthrough');
  if (mode === 'practice' && !session.state.completed) return [
    title, node('p', {class:'muted'}, 'Complete this case to unlock its walkthrough in Practice Mode.'),
    node('button', {type:'button', onclick:() => {
      setMode('study');
      session.body.querySelector('h2').focus();
    }}, 'Switch to Study Mode'),
  ];
  const content = node('div', {}, node('p', {class:'muted'}, 'Loading walkthrough…'));
  api(pathFor(session, '/writeup?mode=' + mode)).then(writeup => {
    const steps = node('ol', {class:isPublic ? 'steps public-steps' : 'steps'}, ...writeup.steps.map(step => node('li', {}, step)));
    if (isPublic) {
      content.replaceChildren(
        node('p', {class:'muted'}, session.objective),
        node('h3', {}, 'Tools to use'), guideTools(writeup.tools),
        node('h3', {}, 'Source links'), publicResources(session),
        node('h3', {}, 'Investigation steps'), steps,
        node('h3', {}, 'False lead'), node('p', {}, writeup.falseLead),
        node('details', {class:'expected-finding'}, node('summary', {}, 'Reveal expected finding'),
          node('p', {}, node('strong', {}, writeup.answer))),
      );
    } else {
      content.replaceChildren(node('p', {}, writeup.concept), node('h3', {}, 'Tools to use'),
        node('ul', {},
          node('li', {}, 'Evidence viewer. Open Evidence and select the named file in each step.'),
          node('li', {}, toolNames[session.tool] + '. Open Lookup tools, select this utility, paste the query shown below, and select Run lookup.')),
        node('h3', {}, 'Investigation steps'), steps,
        node('h3', {}, 'False lead'), node('p', {}, writeup.falseLead),
        node('h3', {}, 'Real-world tools'), node('p', {}, writeup.parallel));
    }
  }).catch(error => { content.textContent = error.message; });
  return [title, content];
}

function renderPane(session) {
  const render = {'Evidence':evidencePane, 'Lookup tools':lookupPane, 'Pivot board':graphPane, 'Notes':notesPane, 'Walkthrough':walkthroughPane}[session.tab];
  session.body.replaceChildren(...render(session));
}

function drawTerrain() {
  const canvas = $('terrain');
  const ctx = canvas.getContext('2d');
  const {width,height} = canvas;
  ctx.strokeStyle = '#31473c';
  for (let x = 0; x < width; x += 25) { ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,height); ctx.stroke(); }
  for (let y = 0; y < height; y += 25) { ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(width,y); ctx.stroke(); }
  for (const [cx,cy,max] of [[438,126,220],[620,271,117],[191,-36,126]]) {
    for (let radius = 23; radius < max; radius += 13) {
      ctx.beginPath();
      for (let step = 0; step <= 150; step++) {
        const a = step / 150 * Math.PI * 2;
        const r = radius * (1 + .14*Math.sin(a*3+.4) + .1*Math.cos(a*5-radius/36));
        const x = cx + r*Math.cos(a)*1.35;
        const y = cy + r*Math.sin(a)*.72;
        if (step) ctx.lineTo(x,y); else ctx.moveTo(x,y);
      }
      ctx.strokeStyle = radius % 3 === 0 ? '#617f62' : '#446450';
      ctx.stroke();
    }
  }
  ctx.strokeStyle = '#c5e79a';
  ctx.fillStyle = '#c5e79a';
  for (const [x,y] of [[439,127],[523,88],[564,182]]) {
    ctx.beginPath(); ctx.arc(x,y,7,0,Math.PI*2); ctx.stroke();
    ctx.fillRect(x-1,y-1,3,3);
  }
}

document.querySelector('.skip').addEventListener('click', event => {
  event.preventDefault();
  $('main').focus();
});
drawTerrain();
window.addEventListener('hashchange', route);
route();

