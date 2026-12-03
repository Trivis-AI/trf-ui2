// Builds the store screenshot frames in "TRF Store screenshots" (figma/library.json files.store).
// Not run by node: paste the whole file as the code of one use_figma call against that file,
// with PLATFORM set below. 'ios' rebuilds the App Store page, 'android' the Google Play page and
// its two feature graphics. Only this script's own sections on that page are replaced.
// Every screen is built from the published TRF Mobile kits by key, so the kits must be published
// and the Store collection, the Store/* text styles and the Device/* bezels must exist in the file.
// Texts: trivisapp src/i18n/translations.ts (EN, ET). Rules: docs/20-figma.md, Store screenshots.
const PLATFORM = 'ios';

const CONFIGS = {
  ios: {
    CFG: { page: 'App Store', label: 'App Store · iPhone 6.9" · 1320x2868', prefix: 'App Store', W: 550, H: 1195, devX: 62, devY: 236, b: 12, rIn: 55, SW: 402, SH: 874, capY: 84, pad: 44, cap: 'Store/Caption App Store', fmt: 'PNG', exW: 1320, bezel: 'Device/iPhone', glass: '1297d0ad46dd514a90a9ff1fa10e047e49dbbd76', glowW: 520, glowH: 640, feature: false,
      fonts: [['Inter', 'Regular'], ['Inter', 'Medium'], ['Inter', 'Semi Bold'], ['Inter', 'Bold'], ['Inter', 'Light']] },
    K: {"statusBar":["c","3bce4fd14869090511cff67680604f3a09a82b84"],"bottom":["c","25bbb14bfa1411e56982ab48b68fdaeb5c2bd374"],"ChatHeader":["c","2c5df51d17b8d4080a93198cc46f0b4068a14da6"],"Composer":["s","a3f52bdc68324922d4a45bd05370cd2ddec80d63"],"GlassRow":["s","265e1511d52db48b493b5c5c2c214c168bc1ef1b"],"PlanCard":["s","be79cedf45db99cfa26cea8d2a5b0b0d151b6754"],"ChatBubble":["s","1a93e78905c5c494f44ef3618b83da054b1d5181"],"DocRow":["c","edadf29eef2fbf39676ef1b71a2031c61ed05118"],"NavBar":["s","3efe506fc2c280d3ff70927b6d571e4037ba679d"],"GlassInput":["c","0bcad5915dce6fb2e2013e754bdaf4cce29ead92"],"RecentRow":["s","ccaef0eedfdfe016f2b75abeaa92fbb6fd17f557"],"MoreButton":["c","43358648ee145a675961e6ae05da218b4591a680"],"OrgRow":["s","f227628e9da5b5b1a54ee60c67b71e0e0a640f88"],"SectionHeading":["c","c014285833d56e2cb6b60664759045fa0fbfee59"],"DetailRow":["c","f67b4e8067d4162797fada75c88796111024f07f"],"GlassButton":["s","ad33aae81d92f074c0367105daed9efbef7c1133"],"Chip":["s","cb5b2c38fe80be6809c8569b5c6027474a283f2e"]},
    QA: ["681572019c5855463d5fef3910ee9a6b44f40e3b","41540a63001bd453e20d366933e4d877a6d6c5b6","51c38155f360e9ee5fd84907c92fd723157f4ed5","f37124ecb11493818a6ea8e01c6739498a8cedf5"],
    DOC: "08ffd4e209621e5313edc1fe0a447deb53b4e52d",
    TSK: { Heading: "0568c962de4deae7fe1d9ff9712f24abc34d47cc", Small: "86673275edb39af21df79e102400a36b5df26c3f" },
    VK: {"color/text":"bf9c8b6c4fe2a673a2426a328516c399b380e5c7","color/text-secondary":"af2d5b764899105cb58601b7039b3e0dcbb64bfb","color/background":"3a39a464b776c6c111c51da191dee59a2fc784d4","color/background-element":"9ed40a8b1ff66837a2b71df50e180e69e9592577","color/on-tint":"a21271ec6cc5c52bfbc0d5f193d9ec87a39d3bba","radius/md":"8d8d9c6eeccc9089eef71ef1dfca1e2fe59b994d"},
  },
  android: {
    CFG: { page: 'Google Play', label: 'Google Play · phone · 1080x1920', prefix: 'Google Play', W: 675, H: 1200, devX: 122, devY: 221, b: 10, rIn: 36, SW: 412, SH: 917, capY: 60, pad: 48, cap: 'Store/Caption Google Play', fmt: 'JPG', exW: 1080, bezel: 'Device/Android', glass: null, glowW: 540, glowH: 660, feature: true,
      fonts: [['Roboto', 'Regular'], ['Roboto', 'Medium'], ['Roboto', 'SemiBold'], ['Roboto', 'Semi Bold'], ['Roboto', 'Bold'], ['Inter', 'Regular'], ['Inter', 'Light'], ['Unbounded', 'Light']] },
    K: {"statusBar":["c","1d4c0f2ff5eb76a2db5a44b58af8f92c9f3afa35"],"bottom":["c","e5a6328a25dea34d3b7f815960af5f395a3af3a6"],"ChatHeader":["c","aed75f1f2b0dce97cba7c01cfb3d6732bebfc03e"],"Composer":["s","7394a8292cd746a0b47e35e3065608daa62f4770"],"GlassRow":["s","29abcf2386e0eab2bb38e061ff6388a030de3e8a"],"PlanCard":["s","d6367dbca718e665a5a780fac44710498d79a7f7"],"ChatBubble":["s","8cb04c8cc24d3c775213fd0dbe6a1d6b8d8e4406"],"DocRow":["c","b8cd93e7fa2d9c19b2eb3c4c813beb61d0153847"],"NavBar":["s","b9ef84516733d71976c075841abc67b5ef6e1fcd"],"GlassInput":["c","22a49f0b1313ac52356698f581f87e35cce50be6"],"RecentRow":["s","4dd0a6ec7ebda75b28e022990400ec78fd5b43a7"],"MoreButton":["c","fe0aa71368a8b357ad89be4a4665bcc710b0611c"],"OrgRow":["s","c53d4e4423606e9bf5776f729b2aa048d676b953"],"SectionHeading":["c","be28b5515f8f9fb6c52abd4f09f57d03667269b5"],"DetailRow":["c","96cdf0fd69256c9ab0f89bfb0bf8ef8f8c8f2233"],"GlassButton":["s","ed40f89abeef6ac1871829cd7a1184648ffcd801"],"Chip":["s","0bc4a4e2b5a98d0e9ab2bc3de0d09def8cf6b215"]},
    QA: ["fbbfbe1341255dc4b5fee0a54195dd60e7c775c0","beaa388e1e4bc8ea2e068cd7e6a3f7ff478db769","a11c271bfebbc8d5e6e622c8c7b2579827d5aeb6","11d93405e61699e9cef3c9fc26720cde6adfee89"],
    DOC: "0ed576fe2d11b56f8dca85030c60cd23408cee7f",
    TSK: { Heading: "2498014cc040ea8ebe0e301fd50ad73a0047cdb6", Small: "e74549f0020aa333e9cdb243da682453f38b76cf" },
    VK: {"color/text":"7c38ba52bc3e3f6c67e261789c1c7d2bcb1b5e4f","color/text-secondary":"18a867dd1a02b9dd2f0331dca1ff63c48a5480b4","color/background":"2d1374e100154b93d8dc368dc50c045c84af1e33","color/background-element":"4772107dd2643d0411a5138b4bb9272dc014417b","color/on-tint":"90fcdb5c44eb6f87e7887a70c6973611e06da8fb","radius/md":"be176c4e8921ba6e1fb7ec13fdfbea81772a11a8"},
  },
};

// Captions and screen copy. Amounts and quantities keep a non-breaking space ( ).
const S = {
  en: { cap: ['Send an invoice.\nApprove. Done.', 'Just say\nwhat you need', 'All your companies\nin one app', 'Pick up where\nyou left off', 'Estonian or English,\nlight or dark'],
    feature: 'Your bookkeeping,\nin one chat',
    help: 'How can I help?', qa: ['Import purchase invoice', 'Create sales invoice', 'Company data', 'Check payments'], message: null, doc: 'Invoice 2026-1184.pdf', user: 'Import this invoice',
    ai: 'I read the invoice from Saare Puit OÜ: 120 m of 45×95 timber, 1 071,36 € with VAT, due 12/12/2026.', plan: { body: 'Timber 45×95, 120 m → 4020 Materials\nNet: 864,00 € · VAT: 207,36 €\nTotal: 1 071,36 €' },
    recents: 'Recents', search: 'Search', more: 'More', rows: [['Purchase invoice from Saare Puit OÜ', '14:32'], ['Sales invoice for Rannamõisa Köök OÜ', '11:05'], ['Payments received in November', '2 Dec'], ['VAT return for October', '1 Dec'], ['Add customer Tammiku Ehitus OÜ', '28 Nov'], ['Office supplies receipt', '24 Nov'], ['Company data', '17 Nov']],
    orgs: 'Organizations', roles: ['Owner', 'Accountant', 'Owner'], settings: 'Settings', sec: ['Organization', 'Tokens', 'Language', 'Appearance'], fields: ['Name', 'Role', 'Reg. code', 'VAT code'], edit: 'Edit', balance: 'Balance', langs: ['Eesti keel', 'English'], lang: 'English', themes: ['System', 'Light', 'Dark'], logout: 'Log out' },
  et: { cap: ['Saada arve.\nKinnita. Valmis.', 'Lihtsalt ütle,\nmida vajad', 'Kõik su ettevõtted\nühes rakenduses', 'Jätka sealt,\nkus pooleli jäi', 'Eesti või inglise keel,\nhele või tume'],
    feature: 'Sinu raamatupidamine\nühes vestluses',
    help: 'Kuidas saan aidata?', qa: ['Impordi ostuarve', 'Koosta müügiarve', 'Ettevõtte andmed', 'Kontrolli laekumisi'], message: 'Sõnum…', doc: 'Arve 2026-1184.pdf', user: 'Impordi see arve',
    ai: 'Lugesin Saare Puit OÜ arve: 120 m prussi 45×95, koos käibemaksuga 1 071,36 €, tähtaeg 12.12.2026.',
    plan: { title: 'Pakutud plaan', desc: 'Kirjendan Saare Puit OÜ arve ostuna ja seon selle tarnijaga.', body: 'Pruss 45×95, 120 m → 4020 Materjalid\nNeto: 864,00 € · Käibemaks: 207,36 €\nKokku: 1 071,36 €', reject: 'Lükka tagasi', approve: 'Kinnita' },
    recents: 'Hiljutised', search: 'Otsi', more: 'Rohkem', rows: [['Saare Puit OÜ ostuarve', '14:32'], ['Müügiarve: Rannamõisa Köök OÜ', '11:05'], ['Novembri laekumised', '2. dets'], ['Oktoobri käibedeklaratsioon', '1. dets'], ['Lisa klient Tammiku Ehitus OÜ', '28. nov'], ['Kontoritarvete tšekk', '24. nov'], ['Ettevõtte andmed', '17. nov']],
    orgs: 'Ettevõtted', roles: ['Owner', 'Accountant', 'Owner'], settings: 'Seaded', sec: ['Ettevõte', 'Tokenid', 'Keel', 'Välimus'], fields: ['Nimi', 'Roll', 'Registrikood', 'KMKR number'], edit: 'Muuda', balance: 'Saldo', langs: ['Eesti keel', 'English'], lang: 'Eesti keel', themes: ['Süsteem', 'Hele', 'Tume'], logout: 'Logi välja' } };

const { CFG, K, QA, DOC, TSK, VK } = CONFIGS[PLATFORM];
const page = figma.root.children.find(p => p.name === CFG.page);
await figma.setCurrentPageAsync(page);
for (const n of page.children.filter(n => n.type === 'SECTION' && (n.name.startsWith(CFG.label) || (CFG.feature && n.name.startsWith(CFG.prefix + ' · feature graphic'))))) n.remove();
for (const [family, style] of CFG.fonts) { try { await figma.loadFontAsync({ family, style }); } catch (e) {} }
const imp = v => v[0] === 's' ? figma.importComponentSetByKeyAsync(v[1]) : figma.importComponentByKeyAsync(v[1]);
const N = {}; for (const [n, v] of Object.entries(K)) N[n] = await imp(v);
const qaIcons = []; for (const k of QA) qaIcons.push(await figma.importComponentByKeyAsync(k));
const docIcon = await figma.importComponentByKeyAsync(DOC);
const TS = {}; for (const [n, k] of Object.entries(TSK)) { TS[n] = await figma.importStyleByKeyAsync(k); await figma.loadFontAsync(TS[n].fontName); }
const GLASS = CFG.glass ? await figma.importStyleByKeyAsync(CFG.glass) : null;
const KV = {}; for (const [n, k] of Object.entries(VK)) KV[n] = await figma.variables.importVariableByKeyAsync(k);
const local = await figma.variables.getLocalVariablesAsync('COLOR');
const SVv = { ink: local.find(v => v.name === 'store/ink'), onDark: local.find(v => v.name === 'store/on-dark'), accent: local.find(v => v.name === 'store/accent') };
const kitColl = await figma.variables.getVariableCollectionByIdAsync(KV['color/background'].variableCollectionId);
if (!kitColl) throw new Error('kit Color collection not reachable');
const darkMode = kitColl.modes.find(m => m.name === 'Dark').modeId;
const textStyles = await figma.getLocalTextStylesAsync(); const ST = n => textStyles.find(s => s.name === n);
const capStyle = ST(CFG.cap); await figma.loadFontAsync(capStyle.fontName);
const parts = figma.root.children.find(p => p.name === 'Parts'); await parts.loadAsync();
const bezel = parts.findChild(n => n.type === 'COMPONENT' && n.name === CFG.bezel);
if (!bezel) throw new Error('bezel ' + CFG.bezel + ' not on the Parts page');
const black = { type: 'SOLID', color: { r: 0, g: 0, b: 0 } };
const kp = (n, o = 1) => { const p = figma.variables.setBoundVariableForPaint(black, 'color', KV[n]); return o === 1 ? p : Object.assign({}, p, { opacity: o }); };
const sp = n => figma.variables.setBoundVariableForPaint(black, 'color', SVv[n]);
const pad = (node, h, v) => { node.paddingLeft = node.paddingRight = h; node.paddingTop = node.paddingBottom = v; };
function frame(name, dir = 'VERTICAL', gap = 0) { const f = figma.createFrame(); f.name = name; f.layoutMode = dir; f.primaryAxisSizingMode = 'AUTO'; f.counterAxisSizingMode = 'AUTO'; f.itemSpacing = gap; f.fills = []; return f; }
async function txt(str, style, color) { const t = figma.createText(); t.fontName = TS[style].fontName; await t.setTextStyleIdAsync(TS[style].id); t.characters = str; t.fills = [kp(color)]; return t; }
function inst(key, variant) { const n = N[key]; const c = n.type === 'COMPONENT_SET' ? n.children.find(x => x.name === variant) : n; if (!c) throw new Error(key + ' ' + variant); return c.createInstance(); }
function setP(i, props) { const map = {}; for (const k of Object.keys(i.componentProperties)) map[k.split('#')[0]] = k; const o = {}; for (const [n, v] of Object.entries(props)) { if (!map[n]) throw new Error('prop ' + n + ' on ' + i.name); o[map[n]] = v; } i.setProperties(o); }
function setLabel(i, text) { if (Object.keys(i.componentProperties).some(k => k.split('#')[0] === 'Label')) setP(i, { Label: text }); else i.findOne(n => n.type === 'TEXT' && n.name === 'label').characters = text; }
const T = (i, name) => { const t = i.findOne(n => n.type === 'TEXT' && n.name === name); if (!t) throw new Error('text ' + name + ' in ' + i.name); return t; };
const swapIcon = (i, comp) => { const ic = i.findOne(n => n.type === 'INSTANCE'); ic.swapComponent(comp); return ic; };
const fill = (parent, child) => { parent.appendChild(child); child.layoutSizingHorizontal = 'FILL'; return child; };
function body(f, gap, h, v) { const b = frame('content', 'VERTICAL', gap); f.appendChild(b); b.layoutSizingHorizontal = 'FILL'; b.layoutSizingVertical = 'FILL'; pad(b, h, v); b.clipsContent = true; return b; }
async function card() { const c = frame('card', 'VERTICAL'); pad(c, 16, 2); for (const r of ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius']) c.setBoundVariable(r, KV['radius/md']); if (GLASS) { c.fills = [kp('color/background-element', 0.6)]; await c.setEffectStyleIdAsync(GLASS.id); } else c.fills = [kp('color/background-element')]; return c; }
function chips(s, items, active) { const row = frame('chips', 'HORIZONTAL', 8); row.layoutWrap = 'WRAP'; row.counterAxisSpacing = 8; fill(s, row); for (const it of items) { const c = inst('Chip', it === active ? 'Active=true' : 'Active=false'); row.appendChild(c); setLabel(c, it); } }
function screen(dev) { const f = figma.createFrame(); f.name = 'screen'; dev.appendChild(f); f.x = CFG.b; f.y = CFG.b; f.resize(CFG.SW, CFG.SH); f.layoutMode = 'VERTICAL'; f.primaryAxisSizingMode = 'FIXED'; f.counterAxisSizingMode = 'FIXED'; f.fills = [kp('color/background')]; f.clipsContent = true; f.cornerRadius = CFG.rIn; fill(f, N.statusBar.createInstance()); return f; }
async function build(kind, L, f) {
  if (kind === 'conversation') {
    fill(f, N.ChatHeader.createInstance()); const b = body(f, 8, 12, 12);
    const r1 = frame('attachment', 'HORIZONTAL'); r1.primaryAxisAlignItems = 'MAX'; fill(b, r1); const d = N.DocRow.createInstance(); r1.appendChild(d); swapIcon(d, docIcon); setP(d, { Label: L.doc });
    const r2 = frame('user', 'HORIZONTAL'); r2.primaryAxisAlignItems = 'MAX'; fill(b, r2); const u = inst('ChatBubble', 'Role=User, Tone=Default'); r2.appendChild(u); u.findOne(n => n.type === 'TEXT').characters = L.user;
    const a = inst('ChatBubble', 'Role=AI, Tone=Default'); b.appendChild(a); a.findOne(n => n.type === 'TEXT').characters = L.ai;
    const p = inst('PlanCard', 'State=Proposed'); b.appendChild(p);
    if (L.plan.title) { setP(p, { Title: L.plan.title, Description: L.plan.desc }); T(p, 'reject label').characters = L.plan.reject; T(p, 'approve label').characters = L.plan.approve; }
    setP(p.findOne(n => n.type === 'INSTANCE' && n.name === 'CardSection'), { Body: L.plan.body });
    const c = inst('Composer', 'State=Empty'); fill(f, c); if (L.message) T(c, 'value').characters = L.message;
  } else if (kind === 'quick') {
    fill(f, N.ChatHeader.createInstance()); const b = body(f, 16, 24, 24); b.primaryAxisAlignItems = 'CENTER'; b.counterAxisAlignItems = 'CENTER';
    const h = await txt(L.help, 'Heading', 'color/text'); h.textAlignHorizontal = 'CENTER'; b.appendChild(h);
    const qa = frame('quick actions', 'VERTICAL', 8); qa.counterAxisAlignItems = 'CENTER'; b.appendChild(qa);
    L.qa.forEach((l, i) => { const r = inst('GlassRow', i === 0 ? 'Style=Brand' : 'Style=Default'); qa.appendChild(r); swapIcon(r, qaIcons[i]); setLabel(r, l); });
    const c = inst('Composer', 'State=Empty'); fill(f, c); if (L.message) T(c, 'value').characters = L.message;
  } else if (kind === 'orgs') {
    const nb = inst('NavBar', 'Style=Stack'); fill(f, nb); T(nb, 'title').characters = L.orgs; setP(nb, { Action: true });
    const b = body(f, 8, 16, 16);
    const orgs = [['Saare Puit OÜ', L.roles[0], 'teal', 'S', 'PUIT', true], ['Rannamõisa Köök OÜ', L.roles[1], 'amber', 'R', 'KÖÖK', false], ['Tammiku Ehitus OÜ', L.roles[2], 'indigo', 'T', 'TAMM', false]];
    for (const [name, role, hue, ini, tag, sel] of orgs) { const r = inst('OrgRow', sel ? 'Selected=true' : 'Selected=false'); fill(b, r); setP(r, { Name: name, Role: role }); setP(r.findOne(n => n.type === 'INSTANCE' && n.name === 'avatar'), { Color: hue, Initial: ini }); setP(r.findOne(n => n.type === 'INSTANCE' && n.name === 'tag'), { Color: hue, Tag: tag }); }
  } else if (kind === 'recents') {
    const nb = inst('NavBar', 'Style=Menu'); fill(f, nb); T(nb, 'title').characters = L.recents;
    const b = body(f, 8, 16, 0); b.paddingBottom = 16;
    const s = N.GlassInput.createInstance(); fill(b, s); setP(s, { Value: L.search });
    const list = frame('recents', 'VERTICAL', 2); fill(b, list);
    L.rows.forEach(([t, d], i) => { const r = inst('RecentRow', i === 0 ? 'Selected=true' : 'Selected=false'); fill(list, r); setP(r, { Title: t, Date: d }); });
    const m = N.MoreButton.createInstance(); fill(b, m); setP(m, { Label: L.more });
  } else if (kind === 'settings') {
    const nb = inst('NavBar', 'Style=Stack'); fill(f, nb); T(nb, 'title').characters = L.settings;
    const b = body(f, 24, 24, 24);
    const section = t => { const s = frame(t, 'VERTICAL', 8); fill(b, s); const h = N.SectionHeading.createInstance(); s.appendChild(h); setP(h, { Label: t }); return s; };
    const s1 = section(L.sec[0]); const c1 = await card(); fill(s1, c1);
    for (const [l, v, cp] of [[L.fields[0], 'Saare Puit OÜ', false], [L.fields[1], 'Owner', false], [L.fields[2], '16480512', true], [L.fields[3], 'EE102345678', true]]) { const r = N.DetailRow.createInstance(); fill(c1, r); setP(r, { Label: l, Value: v, Copy: cp }); }
    const ed = inst('GlassButton', 'Style=Brand'); fill(s1, ed); setLabel(ed, L.edit);
    const s2 = section(L.sec[1]); const c2 = await card(); fill(s2, c2); const tr = N.DetailRow.createInstance(); fill(c2, tr); setP(tr, { Label: L.balance, Value: '12 400', Copy: false });
    chips(section(L.sec[2]), L.langs, L.lang); chips(section(L.sec[3]), L.themes, L.themes[2]);
    const lo = inst('GlassButton', 'Style=Danger'); fill(b, lo); setLabel(lo, L.logout);
    const v = await txt('Trivis v2.3.0 · trivis.ee', 'Small', 'color/text-secondary'); v.textAlignHorizontal = 'CENTER'; fill(b, v);
    f.setExplicitVariableModeForCollection(kitColl, darkMode);
  }
  fill(f, N.bottom.createInstance());
}
async function store(name, x, y, sec, caption, kind, L) {
  const f = figma.createFrame(); f.name = name; sec.appendChild(f); f.x = x; f.y = y; f.resize(CFG.W, CFG.H); f.fills = [sp('ink')]; f.clipsContent = true;
  f.exportSettings = [{ format: CFG.fmt, constraint: { type: 'WIDTH', value: CFG.exW } }];
  const glow = figma.createEllipse(); glow.name = 'glow'; f.appendChild(glow); glow.resize(CFG.glowW, CFG.glowH); glow.x = (CFG.W - CFG.glowW) / 2; glow.y = CFG.devY + bezel.height / 2 - CFG.glowH / 2; glow.fills = [sp('accent')]; glow.opacity = 0.45; glow.effects = [{ type: 'LAYER_BLUR', radius: 150, visible: true }];
  const t = figma.createText(); t.name = 'caption'; f.appendChild(t); t.fontName = capStyle.fontName; await t.setTextStyleIdAsync(capStyle.id); t.characters = caption; t.fills = [sp('onDark')]; t.textAlignHorizontal = 'CENTER'; t.resize(CFG.W - 2 * CFG.pad, 50); t.textAutoResize = 'HEIGHT'; t.x = CFG.pad; t.y = CFG.capY;
  const dev = figma.createFrame(); dev.name = 'device'; f.appendChild(dev); dev.resize(bezel.width, bezel.height); dev.fills = []; dev.clipsContent = false; dev.x = CFG.devX; dev.y = CFG.devY;
  const s = screen(dev); await build(kind, L, s);
  const bz = bezel.createInstance(); dev.appendChild(bz); bz.x = 0; bz.y = 0;
  return f;
}
const kinds = ['conversation', 'quick', 'orgs', 'recents', 'settings'];
const names = ['1 Conversation', '2 Quick actions', '3 Organizations', '4 Recents', '5 Settings dark'];
const out = {}; let y = 0; const gap = 80, ps = 80;
for (const lang of ['en', 'et']) {
  const sec = figma.createSection(); sec.name = CFG.label + ' · ' + lang.toUpperCase(); page.appendChild(sec); sec.x = 0; sec.y = y;
  for (let i = 0; i < 5; i++) { const fr = await store(`${CFG.prefix} / ${lang.toUpperCase()} / ${names[i]}`, ps + i * (CFG.W + gap), ps, sec, S[lang].cap[i], kinds[i], S[lang]); out[fr.name] = fr.id; }
  sec.resizeWithoutConstraints(2 * ps + 5 * CFG.W + 4 * gap, 2 * ps + CFG.H); out[sec.name] = sec.id;
  y += CFG.H + 2 * ps + 160;
}
if (CFG.feature) {
  // Google Play feature graphic, 1024x500: wordmark and tagline left, the conversation phone right.
  const sec = figma.createSection(); sec.name = CFG.prefix + ' · feature graphic · 1024x500'; page.appendChild(sec); sec.x = 0; sec.y = y;
  let x = 80;
  for (const lang of ['EN', 'ET']) {
    const src = page.findOne(n => n.type === 'FRAME' && n.name === `${CFG.prefix} / ${lang} / 1 Conversation`);
    const f = figma.createFrame(); f.name = `${CFG.prefix} / ${lang} / Feature graphic`; sec.appendChild(f); f.x = x; f.y = 80; f.resize(1024, 500); f.fills = [sp('ink')]; f.clipsContent = true;
    f.exportSettings = [{ format: 'JPG', constraint: { type: 'SCALE', value: 1 } }];
    const glow = figma.createEllipse(); glow.name = 'glow'; f.appendChild(glow); glow.resize(520, 520); glow.x = 500; glow.y = 60; glow.fills = [sp('accent')]; glow.opacity = 0.45; glow.effects = [{ type: 'LAYER_BLUR', radius: 140, visible: true }];
    const wm = figma.createText(); wm.name = 'wordmark'; f.appendChild(wm); wm.fontName = ST('Store/Wordmark').fontName; await wm.setTextStyleIdAsync(ST('Store/Wordmark').id); wm.characters = 'TRIVIS'; wm.fills = [sp('onDark')]; wm.x = 80; wm.y = 160;
    const tg = figma.createText(); tg.name = 'tagline'; f.appendChild(tg); tg.fontName = ST('Store/Tagline').fontName; await tg.setTextStyleIdAsync(ST('Store/Tagline').id); tg.characters = S[lang.toLowerCase()].feature; tg.fills = [sp('onDark')]; tg.x = 80; tg.y = 228;
    const dev = src.findOne(n => n.type === 'FRAME' && n.name === 'device').clone(); f.appendChild(dev); dev.x = 560; dev.y = 56;
    out[f.name] = f.id; x += 1024 + 80;
  }
  sec.resizeWithoutConstraints(x, 660); out[sec.name] = sec.id;
}
// Instances of the iOS glass components (GLASS effect) arrive with fill opacity 0.2 although the
// library's main is at 1 (Figma quirk, 2026-12-04). Put each instance fill back to its main's opacity.
let restored = 0;
for (const i of page.findAll(n => n.type === 'INSTANCE' && n.fills && n.fills.length && n.mainComponent && n.mainComponent.fills && n.mainComponent.fills.length)) {
  const a = i.fills[0], m = i.mainComponent.fills[0];
  if (a.type === 'SOLID' && m.type === 'SOLID' && Math.abs((a.opacity ?? 1) - (m.opacity ?? 1)) > 0.01) { i.fills = [Object.assign({}, a, { opacity: m.opacity ?? 1 })]; restored++; }
}
out.restored = restored;
return out;
