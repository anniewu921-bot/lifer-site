/* Lifer collection. Reads public data from the iNaturalist API in the visitor's browser. */
const CONFIG = {
  user: 'anniewu921',      // iNaturalist username
  placeId: 7887,           // Taiwan on iNaturalist
  locale: 'zh-TW',         // language for common names (English is shown next to it)
  radiusKm: 5              // starting radius when you click a spot on the map
};

/* Animal groups. `is`: scientific names that put a species in the group, `not`: names that keep it out.
   A species goes to the first group that fits, so keep specific groups above general ones.
   Animals that fit no group (worms, sea stars, corals and so on) are left off the site. */
const GROUPS = [
  { key: 'birds', en: 'Birds', zh: '鳥類', is: 'Aves', by: 'order' },
  { key: 'mammals', en: 'Mammals', zh: '哺乳類', is: 'Mammalia', by: 'order' },
  { key: 'frogs', en: 'Frogs and toads', zh: '蛙類', is: 'Anura', by: 'family' },
  { key: 'salamanders', en: 'Salamanders', zh: '山椒魚', is: 'Caudata', by: 'family' },
  { key: 'snakes', en: 'Snakes', zh: '蛇類', is: 'Serpentes', by: 'family' },
  { key: 'lizards', en: 'Lizards', zh: '蜥蜴', is: 'Squamata', not: ['Serpentes'], by: 'family' },
  { key: 'turtles', en: 'Turtles', zh: '龜鱉', is: 'Testudines', by: 'family' },
  { key: 'fish', en: 'Ray-finned fishes', zh: '魚類', is: 'Actinopterygii', by: 'order' },
  { key: 'butterflies', en: 'Butterflies', zh: '蝴蝶', is: 'Papilionoidea', by: 'family' },
  { key: 'dragonflies', en: 'Dragonflies and damselflies', zh: '蜻蛉', is: 'Odonata', by: 'family' },
  { key: 'insects', en: 'Other insects', zh: '其他昆蟲', is: 'Insecta', not: ['Papilionoidea', 'Odonata'], by: 'order' },
  { key: 'spiders', en: 'Spiders', zh: '蜘蛛', is: 'Araneae', by: 'family' },
  { key: 'crustaceans', en: 'Crabs, shrimps and kin', zh: '甲殼類', is: 'Crustacea', by: 'order' },
  { key: 'molluscs', en: 'Snails and other molluscs', zh: '軟體動物', is: 'Mollusca', by: 'order' }
];
/* Species left out in Taiwan: introduced, invasive, or escaped pets. Written as "Genus species,species; Genus species".
   Mostly from TaiCOL (Catalogue of Life in Taiwan, December 2026: invasive, naturalized or captive), plus species that
   iNaturalist marks as introduced and TaiCOL does not list as native, plus escaped pets that neither covers.
   Delete a name to bring a species back, or add one to hide it. */
const EXCLUDE = new Set(`
Acarichthys heckelii; Acheta domesticus; Acipenser ruthenus,schrenckii; Acridotheres fuscus,javanicus,leucocephalus,tristis; Acusta despecta;
Agapornis personatus,roseicollis; Aix sponsa; Aleurodicus dispersus; Aleurothrixus floccosus; Allomerus auropunctatus; Allopeas gracile; Amatitlania
nigrofasciata; Ambigolimax valentianus; Amphibalanus amphitrite,reticulatus; Amphilophus citrinellus,labiatus,trimaculatus; Amphithrax armatus;
Anadeninus parvipenis; Andinoacara rivulatus; Anolis sagrei; Anoplolepis gracilipes; Apis mellifera; Aplonis panayensis; Ara ararauna; Aratinga
solstitialis; Arion distinctus; Ariophanta exilis; Artema atlanta; Astronotus ocellatus; Ataenius picinus; Atractosteus spatula; Atrina pectinata;
Aulacaspis yasumatsui; Babylonia areolata,zeylanica; Bactrocera dorsalis; Balanus trigonus; Barbonymus gonionotus,schwanefeldii; Bemisia argentifolii;
Bradybaena similaris; Brontispa longissima; Bubalus bubalis; Cacatua alba,ducorpsii,galerita; Cairina moschata; Canis familiaris; Capra hircus;
Carassius cuvieri; Carettochelys insculpta; Chamaeleo calyptratus; Chanda ranga; Channa argus,micropeltes,striata; Cherax quadricarinatus; Chitala
ornata; Chloebia gouldiae; Chloropsis hardwickii; Chrysemys picta; Chrysolophus pictus; Cichla ocellaris,piquiti; Clarias batrachus,gariepinus;
Columba livia; Copsychus malabaricus; Coptodon rendalli,zillii; Coptotermes gestroi; Corythucha marmorata; Crithagra mozambica; Crossopriza lyoni;
Cryptolaemus montrouzieri; Ctenopharyngodon idella; Cygnus atratus; Cyprinus rubrofuscus; Dermogenys siamensis; Deroceras laeve,reticulatum;
Diaphorina citri; Discophora sondaica; Disymphia molitorella; Dryocosmus kuriphilus; Eclectus polychloros; Eleutherodactylus planirostris; Emydura
subglobosa; Epalzeorhynchos frenatum; Erionota torus; Estrilda astrild,melpoda; Euodice malabarica; Euplectes afer; Euthalia phemius; Eutropis
multifasciata; Faunis eumeus; Fejervarya cancrivora; Felis catus; Gambusia affinis; Gekko gecko,monarchus; Geokichla dohertyi; Geopelia
cuneata,striata; Geophagus brasiliensis; Graptemys ouachitensis,pseudogeographica; Gulella bicolor; Haliotis diversicolor; Hawaiia minuscula;
Hemidactylus brookii,frenatus; Herichthys cyanoguttatus; Heteropsylla cubana; Heterotilapia buettikoferi; Hypophthalmichthys molitrix; Hypsibarbus
pierrei; Icerya purchasi; Ictalurus punctatus; Idioscopus nitidulus; Iguana iguana; Jadera haematoloma; Kaloula pulchra; Kerria lacca; Kinosternon
hippocrepis; Laevicaulis alte,haroldi; Lamprotornis caudatus,regius,superbus; Leistes superciliaris; Lepisosteus osseus,platostomus,platyrhincus;
Leptoglossus occidentalis; Limnoperna fortunei; Lissachatina fulica,immaculata; Lissorhoptrus oryzophilus; Litchiomyia chinensis; Lithobates
catesbeianus; Lonchura maja; Lophura nycthemera; Lycodon capucinus; Macrobrachium rosenbergii; Macrochelys temminckii; Mayaheros urophthalmus;
Meghimatium bilineatum,fruhstorferi,pictum; Meleagris gallopavo; Melopsittacus undulatus; Meretrix lyrata; Micropterus nigricans; Myiopsitta monachus;
Mytilopsis sallei; Novius cardinalis; Nymphicus hollandicus; Odontomachus troglodytes; Olla v-nigrum; Oncorhynchus mykiss; Ophraella communa;
Oreochromis aureus,mossambicus,niloticus; Oryctolagus cuniculus; Osphronemus goramy; Osteoglossum bicirrhosum; Oxyeleotris marmorata; Padda oryzivora;
Pangasius sanitwongsei; Parabuteo unicinctus; Parachromis managuensis; Paracoccus marginatus; Parmarion martensi; Paroaria coronata; Paropsis
atomaria; Passer domesticus; Pavo cristatus; Pelecanus onocrotalus; Periplaneta americana; Perna viridis; Pheidole megacephala; Phoenicopterus roseus;
Phractocephalus hemioliopterus; Physella acuta; Physignathus cocincinus; Physocyclus globosus; Piaractus brachypomus; Ploceus cucullatus; Podocnemis
unifilis; Poecilia latipinna,reticulata,velifera; Pogona vitticeps; Polypedates megacephalus; Pomacea canaliculata,scalaris; Procambarus
clarkii,virginalis; Procontarinia robusta; Pseudemys concinna,nelsoni; Pseudophacopteron tuberculatum; Psittacula eupatria,krameri; Psittacus
erithacus; Pterophyllum scalare; Pterorhinus chinensis,sannio; Pycnonotus jocosus; Pyrrhura molinae; Quadrastichus erythrinae; Rhabdoscelus similis;
Rhinella marina; Rhipiphorothrips cruentatus; Rubricatochromis bimaculatus; Sagra femorata; Salvator merianae; Sarasinula plebeia; Sarotherodon
melanotheron; Sayamia germaini; Sciaenops ocellatus; Sciurus vulgaris; Serinus canaria; Sicalis flaveola; Smeringopus pallidus; Solenopsis
geminata,invicta; Sparus aurata; Spodoptera frugiperda; Sternotherus carinatus,odoratus; Stizoptera bichenovii; Sturnia malabarica,pagodarum; Subulina
octona; Symbrenthia lilaea; Systomus rubripinnis; Tanychlamys hippocastaneum; Tapinoma melanocephalum; Tenebrio molitor; Tessaratoma papillosa;
Thabena brunnifrons; Thaumastopeus shangaicus; Threskiornis aethiopicus; Trachemys scripta,venusta; Trachymela sloanei; Trichoglossus haematodus;
Trichomyrmex destructor; Trichopodus trichopterus; Trogoderma anthrenoides; Urocaridella antonbruunii; Urocissa erythroryncha; Vespa bicolor; Vidua
interjecta; Vieja melanurus; Xenostrobus securis; Xiphophorus hellerii,maculatus,variatus; Xyphon reticulatum; Zacco platypus; Zonitoides nitidus;
Zophobas atratus
`.trim().split(/;\s*/).flatMap(g => { const genus = g.trim().split(/\s+/)[0]; return g.trim().slice(genus.length).split(',').map(x => genus + ' ' + x.trim()); }));
const G = Object.fromEntries(GROUPS.map(g => [g.key, g]));
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const API = 'https://api.inaturalist.org/v1/';
const INAT = 'https://www.inaturalist.org/';
const DAY = 864e5, HUMAN = 43584;

/* ---------- small helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nf = n => Number(n || 0).toLocaleString('en-US');
const plural = (n, one, many) => `${nf(n)} ${n === 1 ? one : many || one + 's'}`;
const safeUrl = u => /^https:\/\//.test(u || '') ? u : '';
const size = (u, s) => safeUrl(u).replace(/\/(square|thumb|small|medium)\.(\w+)/, `/${s}.$2`);
const fmtDate = d => { if (!d) return 'date unknown'; const [y, m, dd] = d.split('-'); return `${+dd} ${MONTHS[m - 1]} ${y}`; };
const thisMonth = () => new Date().getMonth() + 1;

const store = {   // big things: IndexedDB. Everything still works if the browser refuses it.
  db: null,
  open() {
    return this.db ||= new Promise(res => {
      try {
        const r = indexedDB.open('lifers-' + CONFIG.user, 1);
        r.onupgradeneeded = () => r.result.createObjectStore('kv');
        r.onsuccess = () => res(r.result); r.onerror = r.onblocked = () => res(null);
      } catch { res(null); }
    });
  },
  async run(mode, fn) {
    const db = await this.open(); if (!db) return;
    return new Promise(res => {
      try { const q = fn(db.transaction('kv', mode).objectStore('kv')); q.onsuccess = () => res(q.result); q.onerror = () => res(); }
      catch { res(); }
    });
  },
  get(k) { return this.run('readonly', s => s.get(k)); },
  set(k, v) { return this.run('readwrite', s => s.put(v, k)); },
  clear() { return this.run('readwrite', s => s.clear()); }
};
const local = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } }
};

/* ---------- iNaturalist requests: about one per second, clicks go first ---------- */
const queue = []; let busy = false;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const mem = new Map();
async function pump() {
  if (busy) return; busy = true;
  while (queue.length) {
    const job = queue.shift(), t0 = Date.now();
    try { job.ok(await call(job.url)); } catch (e) { job.fail(e); }
    await sleep(Math.max(0, 900 - (Date.now() - t0)));
  }
  busy = false;
}
async function call(url) {
  for (let n = 0; ; n++) {
    let r;
    try { r = await fetch(url, { headers: { Accept: 'application/json' } }); }
    catch { if (n < 2) { await sleep(1500 * (n + 1)); continue; } throw new Error('iNaturalist could not be reached. Check your connection.'); }
    if (r.ok) return r.json();
    if ((r.status === 429 || r.status >= 500) && n < 3) { await sleep(3000 * (n + 1)); continue; }
    const err = new Error(r.status === 429 ? 'iNaturalist asked this page to slow down. Wait a minute, then try again.' : `iNaturalist answered with error ${r.status}.`);
    err.status = r.status; throw err;
  }
}
/* opt.keep: milliseconds to keep the answer. opt.slim: reduces the answer before it is kept. opt.first: jump the queue. */
async function api(path, params = {}, opt = {}) {
  const q = Object.entries(params).filter(([, v]) => v !== '' && v != null).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&');
  const url = API + path + (q ? '?' + q : '');
  if (opt.keep) {
    if (mem.has(url)) return mem.get(url);
    const c = await store.get('api3:' + url);
    if (c && Date.now() - c.t < opt.keep) { mem.set(url, c.v); return c.v; }
    if (mem.has(url)) return mem.get(url);
  }
  const p = new Promise((ok, fail) => { const j = { url, ok, fail }; opt.first ? queue.unshift(j) : queue.push(j); pump(); })
    .then(v => { const s = opt.slim ? opt.slim(v) : v; if (opt.keep) store.set('api3:' + url, { t: Date.now(), v: s }); return s; });
  if (opt.keep) { mem.set(url, p); p.catch(() => mem.delete(url)); }
  return p;
}
const NAMES = { locale: CONFIG.locale, preferred_place_id: CONFIG.placeId };

/* ---------- data ---------- */
let OBS = [];                 // slim observations
const TAX = new Map();        // id -> names, photo
const TREE = new Map();       // id -> {n: name, r: rank, p: parent}
let TW = null;                // Map species id -> number of research-grade records in Taiwan
let twError = null, ready = false;
let memo = {};                // derived data, dropped whenever the data changes

const CJK = /[\u3400-\u9fff]/;
const slimTaxon = t => {
  const a = t.preferred_common_name || '', b = t.english_common_name || '';
  return {
    id: t.id, n: t.name, r: t.rank, p: t.parent_id,
    zh: CJK.test(a) ? a : '', en: CJK.test(b) ? '' : b || (CJK.test(a) ? '' : a),
    ne: !b || CJK.test(b),   // iNaturalist put the Chinese name in the English field, so ask again later
    ph: t.default_photo?.medium_url || t.default_photo?.square_url || '', at: t.default_photo?.attribution || '',
    em: t.preferred_establishment_means || t.establishment_means?.establishment_means || '',
    anc: t.ancestor_ids || []
  };
};
const learn = t => { TAX.set(t.id, t); if (!TREE.has(t.id)) TREE.set(t.id, { n: t.n, r: t.r, p: t.p || t.anc[t.anc.length - 2] }); return t; };
function slimObs(o) {
  const loc = o.location ? o.location.split(',').map(Number) : [null, null];
  return {
    i: o.id, t: o.taxon.id, g: { research: 2, needs_id: 1 }[o.quality_grade] || 0, d: o.observed_on || '',
    la: loc[0], ln: loc[1], tw: (o.place_ids || []).includes(CONFIG.placeId), ob: !!o.obscured, x: !!o.taxon.introduced,
    p: o.photos?.[0]?.url || '', pl: o.place_guess || ''
  };
}
const chain = id => { const out = []; let n = 0; while (id && TREE.has(id) && n++ < 60) { out.push(id); id = TREE.get(id).p; } return out; };
const speciesOf = id => chain(id).find(x => TREE.get(x).r === 'species');
const rankAbove = (id, rank) => chain(id).find(x => TREE.get(x).r === rank);
function groupOf(id) {
  const c = memo.group ||= new Map();
  if (!c.has(id)) {
    const names = new Set([...chain(id), ...(TAX.get(id)?.anc || [])].map(x => TREE.get(x)?.n));
    c.set(id, GROUPS.find(g => names.has(g.is) && !(g.not || []).some(n => names.has(n)))?.key || '');
  }
  return c.get(id);
}
/* introduced animals, escaped pets, and animals outside the groups above */
const hidden = o => { const s = speciesOf(o.t); return !groupOf(o.t) || (o.tw ? EXCLUDE.has(TREE.get(s)?.n) : o.x); };
/* one entry per species, for 'world' or 'tw' */
function lifers(region) {
  const m = memo.lifers ||= {};
  if (m[region]) return m[region];
  const sp = new Map(), higher = new Map();
  for (const o of OBS) {
    if (region === 'tw' && !o.tw) continue;
    const s = speciesOf(o.t), into = s ? sp : higher, id = s || o.t;
    if (id === HUMAN || hidden(o)) continue;
    let e = into.get(id); if (!e) into.set(id, e = { id, obs: [], best: 0 });
    e.obs.push(o); e.best = Math.max(e.best, o.g);
  }
  for (const e of [...sp.values(), ...higher.values()]) {
    e.obs.sort((a, b) => (a.d || '9') < (b.d || '9') ? -1 : 1);
    const same = e.obs.filter(o => o.g === e.best);
    e.first = same[0]?.d || ''; e.photo = (same.find(o => o.p) || e.obs.find(o => o.p))?.p || ''; e.group = groupOf(e.id);
  }
  return m[region] = { sp, higher };
}
/* 'r' research grade, 'n' needs ID, 'c' casual only, '' never recorded */
const mark = id => { const e = lifers('world').sp.get(id); return e ? 'cnr'[e.best] : ''; };
const isMine = id => 'rn'.includes(mark(id) || '-');
function twList(key) {
  const m = memo.tw ||= {};
  if (!m.all) { m.all = {}; for (const [id, c] of TW) (m.all[groupOf(id)] ||= []).push({ id, c }); }
  return m.all[key] || [];
}
const idByName = name => { const m = memo.names ||= new Map(); if (!m.size) for (const [id, t] of TREE) if (!m.has(t.n)) m.set(t.n, id); return m.get(name); };
const groupQuery = key => {
  const g = G[key]; if (!g) return { taxon_id: GROUPS.map(g => idByName(g.is)).filter(Boolean).join(',') };
  return { taxon_id: idByName(g.is), without_taxon_id: (g.not || []).map(idByName).filter(Boolean).join(',') };
};
const names = id => {
  const t = TAX.get(id), sci = t?.n || TREE.get(id)?.n || '';
  return { zh: t?.zh || '', en: t?.en || '', sci, main: t?.zh || t?.en || sci };
};
const nameLines = id => { const n = names(id); return (n.en && n.en !== n.main ? `<span>${esc(n.en)}</span>` : '') + (n.sci !== n.main ? `<span><i class="sci">${esc(n.sci)}</i></span>` : ''); };

function status(html, bad) { const s = $('#status'); s.hidden = !html; s.className = 'status' + (bad ? ' bad' : ''); s.innerHTML = html || ''; }

async function fetchObs(extra, onPage) {
  const got = []; let below = '', total = null;
  for (;;) {
    const r = await api('observations', { user_login: CONFIG.user, taxon_id: 1, per_page: 200, order_by: 'id', order: 'desc', id_below: below, ...NAMES, ...extra });
    total ??= r.total_results;
    for (const o of r.results) if (o.taxon) { learn(slimTaxon(o.taxon)); got.push(slimObs(o)); }
    onPage?.(got.length, total);
    if (r.results.length < 200) return got;
    below = r.results[r.results.length - 1].id;
  }
}
async function loadTree() {
  const r = await api('observations/taxonomy', { user_login: CONFIG.user, taxon_id: 1 });
  for (const t of r.results) if (t.name) TREE.set(t.id, { n: t.name, r: t.rank, p: t.parent_id });
}
const asked = new Set();
/* common names and photos for a list of taxa, 30 at a time */
async function needTaxa(ids, first) {
  const miss = [...new Set(ids)].filter(id => id && !TAX.has(id) && !asked.has(id));
  miss.forEach(id => asked.add(id));
  for (let i = 0; i < miss.length; i += 30) {
    const list = await api('taxa/' + miss.slice(i, i + 30).join(','), NAMES, { keep: 60 * DAY, first, slim: r => r.results.map(slimTaxon) });
    list.forEach(learn);
  }
  return miss.length;
}
async function needEnglish(ids, first) {
  const miss = [...new Set(ids)].filter(id => TAX.get(id)?.ne);
  miss.forEach(id => { TAX.get(id).ne = false; });
  for (let i = 0; i < miss.length; i += 30) {
    const list = await api('taxa/' + miss.slice(i, i + 30).join(','), { locale: 'en' }, { keep: 60 * DAY, first, slim: r => r.results.map(t => [t.id, t.preferred_common_name || t.english_common_name || '']) });
    for (const [id, en] of list) if (en && !CJK.test(en)) TAX.get(id).en = en;
  }
  return miss.length;
}
/* fill in names for species about to be shown, then redraw once */
const fillNames = async (ids, draw) => { try { const a = await needTaxa(ids, true), b = await needEnglish(ids, true); if (a + b) draw(); } catch { /* scientific names stay */ } };
async function save(t) {
  await store.set('mine3', { t, obs: OBS, tax: [...TAX.values()].filter(x => OBS.some(o => o.t === x.id) || lifers('world').sp.has(x.id)), tree: [...TREE] });
}
const changed = () => { memo = {}; };

async function loadMine(force) {
  const start = Date.now(), old = force ? null : await store.get('mine3');
  if (old?.obs) {
    OBS = old.obs; old.tree.forEach(([k, v]) => TREE.set(k, v)); old.tax.forEach(learn);
    changed(); ready = true; status(''); render(); synced(old.t);
    try {
      const fresh = await fetchObs({ updated_since: new Date(old.t - 6e5).toISOString() });
      const ids = new Set(fresh.map(o => o.i)), merged = OBS.filter(o => !ids.has(o.i)).concat(fresh);
      const { total_results: total } = await api('observations', { user_login: CONFIG.user, taxon_id: 1, per_page: 0 });
      if (merged.length === total) {
        if (fresh.length) { OBS = merged; await loadTree(); await nameMine(); changed(); render(); }
        await save(start); synced(start); return;
      }
    } catch (e) { status(`Showing the copy saved in this browser. ${esc(e.message)}`, true); return; }
  }
  const all = await fetchObs({}, (n, t) => { if (!ready) status(`Loading ${nf(n)} of ${nf(t)} observations<progress max="${t || 1}" value="${n}"></progress>`); });
  await loadTree();
  OBS = all; changed(); await nameMine(); changed();
  ready = true; status(''); await save(start); synced(start); render();
}
/* species seen only as a subspecies have no names yet */
const nameMine = async () => { const ids = [...lifers('world').sp.keys()]; await needTaxa(ids); try { await needEnglish(ids); } catch { /* optional */ } };
const synced = t => { $('#syncInfo').textContent = `Checked with iNaturalist ${new Date(t).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}`; };

async function loadTaiwan() {
  twError = null;
  const slim = r => r.results.filter(t => t.name && t.is_active !== false).map(t => [t.id, t.name, t.rank, t.parent_id, t.descendant_obs_count]);
  const ask = taxon => api('observations/taxonomy', { place_id: CONFIG.placeId, quality_grade: 'research', taxon_id: taxon }, { keep: 7 * DAY, slim });
  let rows;
  try { rows = await ask(1); }
  catch {   // too big for one answer: ask by class, insects by order
    rows = [];
    try { for (const id of [3, 20978, 26036, 40151, 47178, 47157, 47792, 47208, 47744, 47201, 47822, 47651, 48112, 47118, 47115, 85493]) rows.push(...await ask(id)); }
    catch (e) { twError = e.message; }
  }
  if (!rows.length) { twError ||= 'iNaturalist sent an empty list.'; render(); return; }
  TW = new Map();
  for (const [id, n, r, p, c] of rows) {
    if (!TREE.has(id)) TREE.set(id, { n, r, p });
    if (r === 'species' && id !== HUMAN && !EXCLUDE.has(n)) TW.set(id, c);
  }
  changed(); render();
}

/* ---------- pieces shared by the views ---------- */
let region = local.get('region', 'world');
const regionSwitch = () => `<div class="seg" role="group" aria-label="Region">
  <button type="button" data-act="region" data-v="world" aria-pressed="${region === 'world'}">Worldwide</button>
  <button type="button" data-act="region" data-v="tw" aria-pressed="${region === 'tw'}">Taiwan only</button></div>`;
const NEED = '<i class="cell n" role="img" aria-label="Some records need an ID" title="Some records need an ID"></i>';
const img = (url, alt, s = 'medium') => safeUrl(url) ? `<img loading="lazy" src="${esc(size(url, s))}" alt="${esc(alt)}">` : '<div class="noimg">No photo</div>';
const groupOptions = (sel, all) => (all ? `<option value="">${all}</option>` : '') + GROUPS.map(g => `<option value="${g.key}"${g.key === sel ? ' selected' : ''}>${g.zh} ${g.en}</option>`).join('');
const card = (e, cls = '') => `<button type="button" class="card ${cls}" data-act="open" data-id="${e.id}">${img(e.photo, names(e.id).main)}
  <strong>${esc(names(e.id).main)}</strong>${nameLines(e.id)}<span>${fmtDate(e.first)}${e.obs.length > 1 ? `, ${nf(e.obs.length)} records` : ''}</span></button>`;
function peak(m) {
  const sum = m.reduce((a, b) => a + b, 0), max = Math.max(...m);
  if (sum < 5) return 'Too few records to show a season';
  const on = m.map(v => v >= max * .6), n = on.filter(Boolean).length;
  if (n >= 10) return 'Recorded all year';
  const runs = [];
  for (let i = 0; i < 12; i++) if (on[i] && !on[(i + 11) % 12]) { let j = i; while (on[(j + 1) % 12]) j = (j + 1) % 12; runs.push(i === j ? MONTHS[i] : `${MONTHS[i]} to ${MONTHS[j]}`); }
  return 'Most records ' + runs.join(', ');
}
const monthBars = (m, big) => {
  const max = Math.max(...m, 1), now = thisMonth();
  return `<div class="months${big ? ' big' : ''}" role="img" aria-label="${esc(peak(m))}">${m.map((v, i) => `<i style="--h:${(v / max).toFixed(3)}" class="${i + 1 === now ? 'now' : ''}" title="${MONTHS[i]}: ${nf(v)}">${big ? MONTHS[i] : MONTHS[i][0]}</i>`).join('')}</div>`;
};
function tiles(map) {
  const osm = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' }).addTo(map);
  const nlsc = (id, name) => L.tileLayer(`https://wmts.nlsc.gov.tw/wmts/${id}/default/GoogleMapsCompatible/{z}/{y}/{x}`, { maxZoom: 19, attribution: `${name} &copy; 內政部國土測繪中心` });
  L.control.layers({ 'OpenStreetMap': osm, '臺灣通用電子地圖': nlsc('EMAP', '臺灣通用電子地圖'), '正射影像 (aerial)': nlsc('PHOTO2', '正射影像') }, null, { position: 'topright' }).addTo(map);
}
let maps = [];
function newMap(el) { const m = L.map(el, { zoomSnap: .5 }).setView([23.75, 120.95], 7.5); tiles(m); maps.push(m); return m; }
const TWBOX = [[21.85, 119.3], [25.35, 122.05]];
const pin = g => L.divIcon({ className: '', html: `<div class="pin ${g === 2 ? '' : 'n'}"></div>`, iconSize: [14, 14] });

/* ---------- collection ---------- */
function viewCollection() {
  const { sp } = lifers(region), all = [...sp.values()], r = all.filter(e => e.best === 2), n = all.filter(e => e.best === 1);
  const count = k => [r.filter(e => e.group === k).length, n.filter(e => e.group === k).length];
  const newest = all.filter(e => e.best && e.first).sort((a, b) => b.first < a.first ? -1 : 1).slice(0, 12);
  const rows = GROUPS.map(g => {
    const [a, b] = count(g.key), list = TW ? twList(g.key) : [];
    if (!a && !b && !list.length) return '';
    let strip = '';
    if (list.length) {
      const st = list.map(x => ({ id: x.id, m: mark(x.id) })), R = st.filter(x => x.m === 'r').length, N = st.filter(x => x.m === 'n').length, T = list.length;
      if (T <= 1300) {
        const key = x => { const o = rankAbove(x.id, 'order'), f = rankAbove(x.id, 'family'); return `${TREE.get(o)?.n || '~'}|${TREE.get(f)?.n || '~'}|${TREE.get(x.id).n}`; };
        const tip = T <= 150;
        strip = `<div class="cells${tip ? '' : ' mid'}" aria-hidden="true">${st.map(x => [key(x), x]).sort((p, q) => p[0] < q[0] ? -1 : 1).map(([, x]) => `<i class="cell ${x.m === 'c' ? '' : x.m}"${tip ? ` title="${esc(names(x.id).main)}"` : ''}></i>`).join('')}</div>`;
      } else strip = `<div class="track" aria-hidden="true"><i class="r" style="width:${R / T * 100}%"></i><i class="n" style="width:${N / T * 100}%"></i></div>`;
      strip += `<small class="num">${nf(R)} of ${nf(T)} species in Taiwan</small>`;
    }
    return `<a class="row" href="#group/${g.key}"><h3>${g.zh}<span>${g.en}</span></h3>
      <div class="count num"><strong>${nf(a)}</strong>${b ? NEED : ''}</div><div>${strip}</div></a>`;
  }).join('');
  return `<div class="intro"><div><h1>${esc(CONFIG.user)} has ${plural(r.length, 'confirmed lifer')}${region === 'tw' ? ' in Taiwan' : ''}</h1></div>${regionSwitch()}</div>
    ${newest.length ? `<section class="new"><h2>Newest species</h2><div class="newrow">${newest.map(e => card(e, e.best === 1 ? 'n' : '')).join('')}</div></section>` : `<p class="empty">No animal observations ${region === 'tw' ? 'in Taiwan ' : ''}yet.</p>`}
    <ul class="legend"><li><i class="cell r"></i>Research grade</li><li><i class="cell n"></i>Needs ID</li><li><i class="cell"></i>Not recorded by you yet</li><li>Each square is one native species recorded in Taiwan.</li></ul>
    ${TW ? '' : twError ? `<p class="empty">The Taiwan species list did not load. ${esc(twError)} <button type="button" class="link" data-act="retryTw">Try again</button></p>` : '<p class="empty">Loading the Taiwan species list. This can take a moment the first time.</p>'}
    <div class="album">${rows}</div>`;
}

const split = {};
function viewGroup(key) {
  const g = G[key]; if (!g) return viewCollection();
  const by = split[key] || g.by, { sp, higher } = lifers(region);
  const mine = [...sp.values()].filter(e => e.group === key), r = mine.filter(e => e.best === 2), n = mine.filter(e => e.best === 1);
  const up = [...higher.values()].filter(e => e.group === key && e.best);
  const bucket = list => {
    const m = new Map();
    for (const e of list) { const id = rankAbove(e.id, by) || 0; (m.get(id) || m.set(id, []).get(id)).push(e); }
    return [...m].sort((a, b) => (TREE.get(a[0])?.n || '~') < (TREE.get(b[0])?.n || '~') ? -1 : 1);
  };
  const title = id => { if (!id) return `No ${by} given`; const x = names(id); return esc(x.main) + (x.main !== x.sci ? ` <span><i class="sci">${esc(x.sci)}</i></span>` : ''); };
  const order = l => l.sort((a, b) => (TREE.get(a.id)?.n || '') < (TREE.get(b.id)?.n || '') ? -1 : 1);
  const R = bucket(r), N = new Map(bucket(n)), idx = new Map(R.map(([id, l]) => [id, [l.length, 0]]));
  for (const [id, l] of N) idx.set(id, [idx.get(id)?.[0] || 0, l.length]);
  fillNames([...idx.keys()], refresh);
  return `<a class="back" href="#collection">Back to all groups</a>
    <div class="intro"><h1>${g.zh} ${g.en}: ${nf(r.length)} confirmed${n.length || up.length ? ' ' + NEED : ''}</h1>${regionSwitch()}</div>
    <div class="group"><aside class="idx"><div class="seg" role="group" aria-label="Break down by">${['order', 'family', 'genus'].map(k => `<button type="button" data-act="split" data-g="${key}" data-v="${k}" aria-pressed="${k === by}">${k[0].toUpperCase() + k.slice(1)}</button>`).join('')}</div>
      <ul>${[...idx].map(([id, [a, b]]) => `<li><a href="#" data-act="jump" data-to="${a ? 'r' : 'n'}${id}"><span>${title(id)}</span><b class="num">${a || ''}${b ? NEED : ''}</b></a></li>`).join('')}</ul></aside>
    <div>
      ${R.map(([id, l]) => `<section class="sec" id="s-r${id}"><h3>${title(id)} <span class="num">${l.length}</span></h3><div class="grid">${order(l).map(e => card(e)).join('')}</div></section>`).join('') || `<p class="empty">No research-grade ${g.en.toLowerCase()} yet${region === 'tw' ? ' in Taiwan' : ''}. <a href="#taiwan/${key}">See which ones live in Taiwan</a>.</p>`}
      ${n.length || up.length ? `<section class="pending"><h2>${NEED} Need ID</h2><p>Not research grade on iNaturalist, so not in the confirmed count.</p>
        ${[...N].map(([id, l]) => `<div class="sec" id="s-n${id}"><h3>${title(id)}</h3><div class="grid">${order(l).map(e => card(e, 'n')).join('')}</div></div>`).join('')}
        ${up.length ? `<div class="sec"><h3>Not identified to species</h3><div class="grid">${order(up).map(e => card(e, 'n')).join('')}</div></div>` : ''}</section>` : ''}
    </div></div>`;
}

/* ---------- map ---------- */
const mapState = { group: '', r: true, n: true };
function viewMap() {
  return `<div class="intro"><h1>Where you found them</h1>${regionSwitch()}</div>
    <div class="bar" style="margin-bottom:.9rem"><label>Group<select data-ch="mapGroup">${groupOptions(mapState.group, 'All animals')}</select></label>
      <div class="checks"><label><input type="checkbox" data-ch="mapR" ${mapState.r ? 'checked' : ''}><i class="pin"></i>Research grade</label><label><input type="checkbox" data-ch="mapN" ${mapState.n ? 'checked' : ''}><i class="pin n"></i>Needs ID</label></div></div>
    <div class="map" id="mainMap"></div><div class="under"><span id="inView" class="num"></span><span>Click a point to see the record.</span></div>`;
}
let mainMap, cluster;
function startMap() { mainMap = newMap($('#mainMap')); mainMap.on('moveend', inView); drawMap(true); }
function drawMap(fit) {
  if (cluster) cluster.remove();
  cluster = L.markerClusterGroup({
    maxClusterRadius: 46, showCoverageOnHover: false,
    iconCreateFunction: c => {
      const kids = c.getAllChildMarkers(), share = kids.filter(k => k.o.g === 2).length / kids.length * 100, d = kids.length < 10 ? 34 : kids.length < 100 ? 42 : kids.length < 1000 ? 50 : 62;
      return L.divIcon({ className: '', iconSize: [d, d], html: `<div class="clu" style="width:${d}px;height:${d}px;background:conic-gradient(var(--blue) ${share}%,var(--eye) 0)"><b class="num">${nf(kids.length)}</b></div>` });
    }
  });
  const pts = OBS.filter(o => o.la != null && o.g && !hidden(o) && (region === 'world' || o.tw) && (o.g === 2 ? mapState.r : mapState.n) && (!mapState.group || groupOf(o.t) === mapState.group));
  cluster.addLayers(pts.map(o => { const m = L.marker([o.la, o.ln], { icon: pin(o.g), alt: names(speciesOf(o.t) || o.t).main, keyboard: true }); m.o = o; return m; }));
  cluster.on('click', ev => {
    const o = ev.layer.o, id = speciesOf(o.t) || o.t;
    ev.layer.bindPopup(`${img(o.p, names(id).main)}<b>${esc(names(id).main)}</b><br><i class="sci">${esc(names(id).sci)}</i><br>${fmtDate(o.d)}, ${o.g === 2 ? 'research grade' : 'needs ID'}<br><a href="${INAT}observations/${o.i}" target="_blank" rel="noopener">Open on iNaturalist</a>`).openPopup();
  });
  mainMap.addLayer(cluster);
  if (fit) pts.length ? mainMap.fitBounds(L.latLngBounds(pts.map(o => [o.la, o.ln])), { padding: [30, 30], maxZoom: 12, animate: false }) : mainMap.fitBounds(TWBOX);
  inView();
}
function inView() {
  if (!cluster || !$('#inView')) return;
  const b = mainMap.getBounds(), l = cluster.getLayers().filter(m => b.contains(m.getLatLng()));
  $('#inView').textContent = `${plural(l.length, 'record')} of ${plural(new Set(l.map(m => speciesOf(m.o.t)).filter(Boolean)).size, 'species', 'species')} in this view`;
}

/* ---------- counties ---------- */
const inRing = (x, y, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [a, b] = r[i], [d, e] = r[j]; if ((b > y) !== (e > y) && x < (d - a) * (y - b) / (e - b) + a) c = !c; } return c; };
function countyAt(la, ln) {
  let near = null, best = .03;   // outlines are simplified, so allow about 3 km at the coast
  for (const c of TW_COUNTIES) {
    if (ln < c.full[0] - .03 || ln > c.full[2] + .03 || la < c.full[1] - .03 || la > c.full[3] + .03) continue;
    if (c.rings.reduce((s, r) => s !== inRing(ln, la, r), false)) return c;
    for (const r of c.rings) for (const p of r) { const d = Math.hypot(p[0] - ln, p[1] - la); if (d < best) { best = d; near = c; } }
  }
  return near;
}
/* ---------- nearby notes ---------- */
const near = { group: '', season: true, county: '', spot: null, km: CONFIG.radiusKm, list: null, shown: 12, msg: '', ...local.get('near', {}), list: null, msg: '' };
if (!G[near.group]) near.group = '';
const keepNear = () => local.set('near', { group: near.group, season: near.season, county: near.county, spot: near.spot, km: near.km });
let notes = local.get('notes', {});   // species id -> {a: 'seen' | 'no', where, n: names}
const keepNotes = () => { local.set('notes', notes); badge(); };
/* a note is done once the species is in your observations */
function tidyNotes() { let k = 0; for (const id in notes) if (isMine(+id)) { delete notes[id]; k++; } if (k) keepNotes(); badge(); }
function badge() { const n = Object.values(notes).filter(x => x.a === 'seen').length, b = $('#todoBadge'); b.hidden = !n; b.textContent = n; b.title = `${n} to upload`; }
const nearWhere = () => near.county || (near.spot ? `within ${near.km} km of the spot you picked` : '');
function viewNearby() {
  return `<div class="intro"><div><h1>Common animals you have not recorded</h1><p>Pick a county, or click a spot on the map. The list shows native species other people often record there and you have not.</p></div></div>
    <div class="near"><div>
      <div class="bar"><label>County or city<select data-ch="county"><option value="">Use the map spot</option>${TW_COUNTIES.map(c => `<option value="${c.zh}"${c.zh === near.county ? ' selected' : ''}>${c.zh} ${c.en}</option>`).join('')}</select></label>
      <label>Around a map spot<select data-ch="km">${[1, 2, 5, 10, 20].map(k => `<option value="${k}"${k === near.km ? ' selected' : ''}>${k} km</option>`).join('')}</select></label></div>
      <div class="map" id="nearMap"></div></div>
    <div><div id="todo"></div>
      <div class="bar"><label>Group<select data-ch="nearGroup">${groupOptions(near.group, 'All animals')}</select></label>
      <div class="checks"><label><input type="checkbox" data-ch="season" ${near.season ? 'checked' : ''}>Only around this time of year</label></div></div>
      <div id="nearList"></div></div></div>`;
}
let nearMap, nearShape;
function startNearby() {
  nearMap = newMap($('#nearMap')); nearMap.fitBounds(TWBOX);
  nearMap.on('click', e => { const p = e.latlng.wrap(); near.spot = [+p.lat.toFixed(4), +p.lng.toFixed(4)]; near.county = ''; $('[data-ch=county]').value = ''; findNearby(); });
  drawTodo(); drawArea(true);
  if (near.county || near.spot) findNearby(); else drawNear();
}
function drawArea(fit) {
  nearShape?.remove(); nearShape = null;
  const st = { color: '#1d3f8a', weight: 2, fillColor: '#1d3f8a', fillOpacity: .12, interactive: false };
  if (near.county) { const c = TW_COUNTIES.find(x => x.zh === near.county); if (c) nearShape = L.polygon(c.rings.map(r => [r.map(p => [p[1], p[0]])]), st); }
  else if (near.spot) nearShape = L.circle(near.spot, { ...st, radius: near.km * 1000 });
  if (nearShape) { nearShape.addTo(nearMap); if (fit) nearMap.fitBounds(nearShape.getBounds(), { padding: [20, 20], animate: false }); }
}
let nearRun = 0;
async function findNearby() {
  const run = ++nearRun; keepNear(); near.list = null; near.shown = 12; near.msg = 'Looking up what people record here.'; drawArea(true); drawNear();
  try {
    const c = TW_COUNTIES.find(x => x.zh === near.county);
    const area = c ? { place_id: c.id } : { lat: near.spot[0], lng: near.spot[1], radius: near.km };
    if (!c && !countyAt(...near.spot)) area.introduced = 'false';   // outside Taiwan, rely on iNaturalist's own flag
    const gq = groupQuery(near.group);
    if (!gq.taxon_id) throw new Error('This group is not known yet. Wait for the Taiwan list to finish loading.');
    const m = thisMonth(), month = near.season ? [(m + 10) % 12 + 1, m, m % 12 + 1].join(',') : '';
    const r = await api('observations/species_counts', { ...area, ...gq, month, quality_grade: 'research', hrank: 'species', per_page: 300, ...NAMES },
      { keep: 2 * DAY, first: true, slim: r => r.results.map(x => ({ c: x.count, t: slimTaxon(x.taxon) })) });
    if (run !== nearRun) return;
    r.forEach(x => learn(x.t));
    near.list = r.filter(x => x.t.r === 'species' && x.t.id !== HUMAN && groupOf(x.t.id) && !(area.introduced ? false : EXCLUDE.has(x.t.n)) && !mark(x.t.id)).map(x => ({ id: x.t.id, c: x.c })); near.msg = '';
  } catch (e) { if (run !== nearRun) return; near.msg = e.message; near.failed = true; }
  drawNear();
}
function drawNear() {
  const el = $('#nearList'); if (!el) return;
  if (!near.county && !near.spot) { el.innerHTML = '<p class="empty">Choose a county or click the map to start.</p>'; return; }
  if (!near.list) { el.innerHTML = `<p class="empty">${esc(near.msg)}${near.failed ? ' <button type="button" class="link" data-act="retryNear">Try again</button>' : ''}</p>`; near.failed = false; return; }
  const open = near.list.filter(x => !notes[x.id]);
  fillNames(open.slice(0, near.shown).map(x => x.id), drawNear);
  el.innerHTML = (open.length ? `<ul class="ask">${open.slice(0, near.shown).map(x => `<li>${img(TAX.get(x.id)?.ph, '', 'small')}<div>
      <h3>Have you seen ${esc(names(x.id).main)}?</h3><p>${names(x.id).en && names(x.id).en !== names(x.id).main ? esc(names(x.id).en) + ', ' : ''}<i class="sci">${esc(names(x.id).sci)}</i></p>
      <p class="num">${plural(x.c, 'record')} ${near.county ? 'in ' + near.county : 'here'}${near.season ? ' at this time of year' : ''}</p>
      <div class="do"><button type="button" class="btn" data-act="note" data-a="seen" data-id="${x.id}">Yes, I have</button><button type="button" class="btn quiet" data-act="note" data-a="no" data-id="${x.id}">Not yet</button><button type="button" class="link" data-act="open" data-id="${x.id}">Where and when</button></div></div></li>`).join('')}</ul>
      ${open.length > near.shown ? '<button type="button" class="btn quiet more" data-act="moreNear">Show more</button>' : ''}` : `<p class="empty">Nothing left to ask about here${near.season ? ' for this time of year' : ''}. Try a wider area or another group.</p>`);
}
function drawTodo() {
  const el = $('#todo'); if (!el) return;
  const list = a => Object.entries(notes).filter(([, x]) => x.a === a);
  const row = ([id, x]) => `<li><span><button type="button" class="link" data-act="open" data-id="${id}">${esc(x.n.main)}</button> <i class="sci">${esc(x.n.sci)}</i>${x.where ? `, ${esc(x.where)}` : ''}</span><button type="button" class="link" data-act="unnote" data-id="${id}">Remove</button></li>`;
  const seen = list('seen'), no = list('no');
  el.innerHTML = (seen.length ? `<div class="todo"><h2>Seen, not uploaded yet</h2><ul>${seen.map(row).join('')}</ul><a class="btn" href="${INAT}observations/upload" target="_blank" rel="noopener">Upload to iNaturalist</a><p class="empty" style="padding:.6rem 0 0">Once you upload one with this identification, it leaves this list on your next visit.</p></div>` : '')
    + (no.length ? `<details class="todo" style="border-color:var(--blue)"><summary>${plural(no.length, 'species', 'species')} you are looking for</summary><ul>${no.map(row).join('')}</ul></details>` : '');
}

/* ---------- Taiwan checklist ---------- */
const tw = { group: 'frogs', show: 'missing', sort: 'month', month: thisMonth(), shown: 40, ...local.get('tw', {}) , month: thisMonth(), shown: 40 };
if (!G[tw.group]) tw.group = 'frogs';
const twInfo = {};   // group -> {months: Map, state}
async function loadGroup(key) {
  if (twInfo[key]) return; const info = twInfo[key] = { months: null };
  try {
    const q = { ...groupQuery(key), place_id: CONFIG.placeId, quality_grade: 'research' };
    if (!q.taxon_id) return;
    const months = await api('observations/taxa_counts_by_month', q, { keep: 14 * DAY, first: true, slim: r => Object.entries(r.results.month_of_year).map(([m, l]) => [+m, l.map(x => [x.taxon_id, x.count])]) });
    info.months = new Map();
    for (const [m, l] of months) for (const [id, c] of l) { let a = info.months.get(id); if (!a) info.months.set(id, a = Array(12).fill(0)); a[m - 1] = c; }
    refresh();
    const n = twList(key).length, pages = n > 1000 ? 0 : Math.ceil(n / 500) + 1;   // big groups: names load row by row instead
    for (let page = 1; page <= pages; page++) {
      const r = await api('observations/species_counts', { ...q, hrank: 'species', per_page: 500, page, ...NAMES }, { keep: 14 * DAY, first: page === 1, slim: r => r.results.map(x => slimTaxon(x.taxon)) });
      r.forEach(learn); refresh(); if (r.length < 400) break;
    }
    info.done = true; refresh();
  } catch (e) { delete twInfo[key]; status(`Names and seasons for this group did not load. ${esc(e.message)}`, true); }
}
function viewTaiwan(key) {
  if (G[key]) tw.group = key;
  if (!TW) return `<h1>Taiwan checklist</h1><p class="empty">${twError ? `The species list did not load. ${esc(twError)} <button type="button" class="link" data-act="retryTw">Try again</button>` : 'Loading every animal species recorded in Taiwan. This can take a moment the first time.'}</p>`;
  local.set('tw', { group: tw.group, show: tw.show, sort: tw.sort });
  loadGroup(tw.group);
  const g = G[tw.group], all = twList(tw.group), info = twInfo[tw.group] || {}, inMonth = id => info.months?.get(id)?.[tw.month - 1] || 0;
  const have = all.filter(x => mark(x.id) === 'r');
  const show = all.filter(x => tw.show === 'all' || (tw.show === 'missing') !== isMine(x.id));
  const fam = x => TREE.get(rankAbove(x.id, 'family'))?.n || '~';
  show.sort(tw.sort === 'month' ? (a, b) => inMonth(b.id) - inMonth(a.id) || b.c - a.c : tw.sort === 'family' ? (a, b) => (fam(a) + TREE.get(a.id).n < fam(b) + TREE.get(b.id).n ? -1 : 1) : (a, b) => b.c - a.c);
  const M = MONTHS[tw.month - 1];
  if (info.done) fillNames(show.slice(0, tw.shown).map(x => x.id), refresh);
  return `<div class="intro"><div><h1>${g.zh} ${g.en}: you have ${nf(have.length)} of ${nf(all.length)}</h1><p>These are the species with research-grade records in Taiwan on iNaturalist. Introduced and invasive species and escaped pets are left out, mainly following TaiCOL (臺灣物種名錄).</p></div></div>
    <div class="bar"><label>Group<select data-ch="twGroup">${groupOptions(tw.group)}</select></label>
      <label>Show<select data-ch="twShow">${[['missing', 'Not recorded by you'], ['have', 'Recorded by you'], ['all', 'All species']].map(([v, t]) => `<option value="${v}"${v === tw.show ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
      <label>Sort by<select data-ch="twSort">${[['month', 'Most seen in a month'], ['total', 'Most recorded overall'], ['family', 'Family']].map(([v, t]) => `<option value="${v}"${v === tw.sort ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
      ${tw.sort === 'month' ? `<label>Month<select data-ch="twMonth">${MONTHS.map((m, i) => `<option value="${i + 1}"${i + 1 === tw.month ? ' selected' : ''}>${m}</option>`).join('')}</select></label>` : ''}</div>
    ${show.length ? `<ul class="check">${show.slice(0, tw.shown).map(x => {
      const n = names(x.id), k = mark(x.id), m = info.months && (info.months.get(x.id) || Array(12).fill(0)), em = TAX.get(x.id)?.em;
      return `<li>${img(TAX.get(x.id)?.ph, '', 'small')}<div><h3>${esc(n.main)}${k === 'r' ? '<span class="tag r">Research grade</span>' : k === 'n' ? '<span class="tag n">Needs ID</span>' : ''}${em === 'endemic' ? '<span class="tag">Endemic</span>' : ''}</h3>
        <span>${n.en && n.en !== n.main ? esc(n.en) + ', ' : ''}<i class="sci">${esc(n.sci)}</i></span></div>
        <div>${m ? monthBars(m) + `<p class="peak">${peak(m)}</p>` : '<p class="peak">Loading seasons</p>'}</div>
        <div><p class="num">${tw.sort === 'month' && m ? `${plural(inMonth(x.id), 'record')} in ${M}<br>` : ''}${nf(x.c)} in total</p><button type="button" class="link" data-act="open" data-id="${x.id}">Where people see it</button></div></li>`;
    }).join('')}</ul>${show.length > tw.shown ? `<button type="button" class="btn quiet more" data-act="moreTw">Show ${Math.min(40, show.length - tw.shown)} more of ${nf(show.length - tw.shown)}</button>` : ''}` : `<p class="empty">${tw.show === 'missing' ? 'You have recorded every one of these.' : 'None yet. Switch to "Not recorded by you" to see where to start.'}</p>`}`;
}

/* ---------- species sheet ---------- */
let sheetId = 0, sheetMap;
async function openSpecies(id) {
  sheetId = id; const d = $('#sheet');
  sheetMap?.remove(); sheetMap = null;
  const w = lifers('world'), e = w.sp.get(id) || w.higher.get(id), n = names(id), t = TAX.get(id);
  const photo = e?.photo || t?.ph, isSpecies = TREE.get(id)?.r === 'species';
  d.innerHTML = `<div class="in"><div class="head"><div><h2>${esc(n.main)}</h2>${n.en && n.en !== n.main ? esc(n.en) + '<br>' : ''}<i class="sci">${esc(n.sci)}</i></div><button type="button" class="btn quiet" data-act="close">Close</button></div>
    ${photo ? `<div>${img(photo, n.main, 'medium').replace('<img ', '<img class="hero" ')}<p class="credit">${e?.photo ? 'Your photo' : esc(t?.at)}</p></div>` : ''}
    ${e ? `<section><h3>Your records</h3><ul>${[...e.obs].reverse().slice(0, 12).map(o => `<li><a href="${INAT}observations/${o.i}" target="_blank" rel="noopener">${fmtDate(o.d)}</a><span>${esc(o.pl)}</span><span>${['Casual', 'Needs ID', 'Research'][o.g]}</span></li>`).join('')}</ul>${e.obs.length > 12 ? `<p class="note">and ${nf(e.obs.length - 12)} earlier</p>` : ''}</section>` : ''}
    <div id="sheetTw"><p class="note">Loading sightings in Taiwan.</p></div>
    <p><a href="${INAT}taxa/${id}" target="_blank" rel="noopener">${isSpecies ? 'Species' : 'Taxon'} page on iNaturalist</a></p></div>`;
  if (!d.open) d.showModal(); d.scrollTop = 0;
  if (t?.ne) fillNames([id], () => { if (sheetId === id) openSpecies(id); });
  try {
    const base = { taxon_id: id, place_id: CONFIG.placeId, quality_grade: 'research' };
    const [h, r] = await Promise.all([
      api('observations/histogram', { ...base, interval: 'month_of_year' }, { keep: 7 * DAY, first: true, slim: r => Array.from({ length: 12 }, (_, i) => r.results.month_of_year[i + 1] || 0) }),
      api('observations', { ...base, per_page: 200, order_by: 'observed_on', order: 'desc', ...NAMES }, { keep: DAY, first: true, slim: r => ({ total: r.total_results, list: r.results.map(o => ({ i: o.id, d: o.observed_on || '', ob: !!o.obscured, c: TW_COUNTIES.find(c => (o.place_ids || []).includes(c.id))?.zh || '', la: o.location ? +o.location.split(',')[0] : null, ln: o.location ? +o.location.split(',')[1] : null, pl: o.place_guess || '' })) }) })]);
    if (sheetId !== id || !d.open) return;
    const el = $('#sheetTw');
    if (!r.total) { el.innerHTML = '<p class="note">No research-grade records in Taiwan on iNaturalist.</p>'; return; }
    const pts = r.list.filter(o => o.la != null), blurred = pts.filter(o => o.ob).length, cty = new Map();
    for (const o of r.list) { const c = o.c || '其他 other'; cty.set(c, (cty.get(c) || 0) + 1); }
    const top = [...cty].sort((a, b) => b[1] - a[1]).slice(0, 6), max = top[0]?.[1] || 1;
    el.innerHTML = `<section><h3>When people see it in Taiwan</h3>${monthBars(h, true)}<p class="note">${peak(h)}. Busy months also reflect when people go out looking.</p></section>
      <section style="margin-top:1.4rem"><h3>Where people see it</h3>${top.length ? `<ul class="cty num">${top.map(([c, k]) => `<li><span>${esc(c)}</span><i style="width:${k / max * 100}%"></i><b>${k}</b></li>`).join('')}</ul>` : ''}
      <p class="note">${r.total > r.list.length ? `From the latest ${r.list.length} of ${nf(r.total)} records.` : `From ${plural(r.total, 'record')}.`}${blurred ? ` ${blurred === pts.length ? 'All' : nf(blurred)} of these have locations blurred by iNaturalist, usually to protect the animal. They are drawn as hollow circles, and only the county is reliable.` : ''}</p>
      <div class="map" id="sheetMap" style="margin-top:.8rem"></div></section>
      <section style="margin-top:1.4rem"><h3>Latest sightings</h3><ul>${r.list.slice(0, 6).map(o => `<li><a href="${INAT}observations/${o.i}" target="_blank" rel="noopener">${fmtDate(o.d)}</a><span>${esc(o.ob && o.c ? o.c : o.pl)}</span></li>`).join('')}</ul></section>`;
    sheetMap = L.map($('#sheetMap'), { zoomSnap: .5, scrollWheelZoom: false }).fitBounds(TWBOX); tiles(sheetMap);
    pts.forEach(o => L.circleMarker([o.la, o.ln], { radius: o.ob ? 9 : 5, color: o.ob ? '#1d3f8a' : '#fff', weight: 1, dashArray: o.ob ? '2 3' : null, fillColor: '#1d3f8a', fillOpacity: o.ob ? 0 : .85 }).bindPopup(`${fmtDate(o.d)}<br>${esc(o.pl)}<br><a href="${INAT}observations/${o.i}" target="_blank" rel="noopener">Open on iNaturalist</a>`).addTo(sheetMap));
    if (pts.length) sheetMap.fitBounds(L.latLngBounds(pts.map(o => [o.la, o.ln])), { padding: [25, 25], maxZoom: 11, animate: false });
  } catch (err) { if (sheetId === id && $('#sheetTw')) $('#sheetTw').innerHTML = `<p class="note">Sightings did not load. ${esc(err.message)}</p>`; }
}

/* ---------- routing and events ---------- */
const route = () => { const [v, a] = (location.hash.slice(1) || 'collection').split('/'); return { v, a }; };
function render(keepScroll) {
  if (!ready) return;
  const { v, a } = route(), y = scrollY, view = $('#view');
  const live = { map: '#mainMap', nearby: '#nearMap' }[v];
  if (live && $(live)) { tidyNotes(); if (v === 'map') drawMap(false); else { drawTodo(); drawNear(); } return; }   // keep a map that is already open
  maps.forEach(m => m.remove()); maps = []; cluster = null; nearShape = null;
  tidyNotes();
  view.innerHTML = v === 'group' ? viewGroup(a) : v === 'map' ? viewMap() : v === 'nearby' ? viewNearby() : v === 'taiwan' ? viewTaiwan(a) : viewCollection();
  document.querySelectorAll('[data-tab]').forEach(t => { (t.dataset.tab === v || (v === 'group' && t.dataset.tab === 'collection')) ? t.setAttribute('aria-current', 'page') : t.removeAttribute('aria-current'); });
  if (v === 'map') startMap(); if (v === 'nearby') startNearby();
  scrollTo(0, keepScroll === true ? y : 0);
}
let soon; const refresh = () => { clearTimeout(soon); soon = setTimeout(() => { const f = document.activeElement?.dataset?.ch; render(true); if (f) $(`[data-ch="${f}"]`)?.focus(); }, 60); };
addEventListener('hashchange', () => render());
$('#sheet').addEventListener('close', () => { sheetId = 0; });
$('#sheet').addEventListener('click', e => { if (e.target.id === 'sheet') e.target.close(); });

const ACT = {
  open: b => openSpecies(+b.dataset.id),
  close: () => $('#sheet').close(),
  region: b => { region = b.dataset.v; local.set('region', region); if ($('#mainMap')) { document.querySelectorAll('[data-act=region]').forEach(x => x.setAttribute('aria-pressed', x.dataset.v === region)); drawMap(true); } else render(true); },
  split: b => { split[b.dataset.g] = b.dataset.v; render(true); },
  jump: (b, e) => { e.preventDefault(); $('#s-' + b.dataset.to)?.scrollIntoView({ behavior: 'smooth' }); },
  note: b => { const id = +b.dataset.id; notes[id] = { a: b.dataset.a, where: nearWhere(), n: names(id) }; keepNotes(); drawTodo(); drawNear(); },
  unnote: b => { delete notes[b.dataset.id]; keepNotes(); drawTodo(); drawNear(); },
  moreNear: () => { near.shown += 12; drawNear(); },
  moreTw: () => { tw.shown += 40; render(true); },
  retryNear: () => findNearby(),
  retryTw: () => { twError = null; render(true); loadTaiwan(); },
  refresh: async b => { b.disabled = true; await store.clear(); location.reload(); }
};
document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b) ACT[b.dataset.act]?.(b, e); });
const CH = {
  mapGroup: v => { mapState.group = v; drawMap(true); }, mapR: (v, c) => { mapState.r = c; drawMap(); }, mapN: (v, c) => { mapState.n = c; drawMap(); },
  county: v => { near.county = v; if (v || near.spot) findNearby(); else { drawArea(); keepNear(); drawNear(); } },
  km: v => { near.km = +v; if (near.spot && !near.county) findNearby(); else keepNear(); },
  nearGroup: v => { near.group = v; if (near.county || near.spot) findNearby(); else keepNear(); }, season: (v, c) => { near.season = c; if (near.county || near.spot) findNearby(); else keepNear(); },
  twGroup: v => { tw.shown = 40; location.hash = 'taiwan/' + v; }, twShow: v => { tw.show = v; tw.shown = 40; refresh(); }, twSort: v => { tw.sort = v; tw.shown = 40; refresh(); }, twMonth: v => { tw.month = +v; refresh(); }
};
document.addEventListener('change', e => { const k = e.target.dataset?.ch; if (k) CH[k](e.target.value, e.target.checked); });

(async () => {
  document.title = `${CONFIG.user}: lifer collection`;
  status('Loading your observations');
  try { await loadMine(); }
  catch (e) {
    status(e.status === 422 ? `iNaturalist does not know the username "${esc(CONFIG.user)}". Check it at the top of app.js.` : `Your observations did not load. ${esc(e.message)} Reload the page to try again.`, true); return;
  }
  loadTaiwan().catch(e => { twError = e.message; render(); });
})();
