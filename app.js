'use strict';
const $ = id => document.getElementById(id), { T } = Lingua;
Lingua.pagina();
const CAT = {
  ristoranti: [T('Ristoranti'), '#a8323e', 'M7 3v7M4 3v4a3 3 0 0 0 6 0V3M7 10v11M17 3c-3 2-3 8 0 9v9V3'],
  bar: [T('Bar'), '#7a4a9e', 'M4 4h16l-8 9ZM12 13v7M8 20h8'],
  piscine: [T('Piscine'), '#0a7fa8', 'M2 9c3-3 5 3 8 0s5 3 8 0 3 0 4 0M2 16c3-3 5 3 8 0s5 3 8 0 3 0 4 0'],
  mare: [T('Mare'), '#0b4f6c', 'M12 3v18M12 4a9 9 0 0 1 9 9H3a9 9 0 0 1 9-9'],
  servizi: [T('Servizi'), '#4b5d66', 'M12 10v8M12 5v1'],
  sport: [T('Sport'), '#2f7d3b', 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M3 12h18M12 3v18'],
  navetta: [T('Navetta'), '#8a6400', 'M5 4h14v13H5ZM5 11h14M8 17v3M16 17v3'],
  miei: [T('I miei punti'), '#c2255c', 'm12 3 3 6 6 1-4.5 4.5 1 6.5-5.5-3-5.5 3 1-6.5L3 10l6-1Z'],
};
const icona = c => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${CAT[c][2]}"/></svg>`;

// ---- dati salvati sul telefono ----
const leggi = (k, v) => { try { return JSON.parse(localStorage.getItem(k)) ?? v; } catch { return v; } };
const scrivi = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
// un punto salvato male non deve bloccare la mappa
let miei = leggi('miei', []).filter(p => Number.isFinite(p?.lon) && Number.isFinite(p?.lat)), correzioni = leggi('correzioni', {});
// luoghi della mappa nella lingua scelta; 'cercabile' tiene anche i testi italiani, così la ricerca vale in entrambe le lingue
const tradotti = DATI.luoghi.map(p => ({ ...p, nome: T(p.nome), nota: T(p.nota || ''), orari: T(p.orari || ''), fonte: T(p.fonte || ''), altri: p.altri?.map(a => T(a)), ingressi: p.ingressi?.map(i => [i[0], i[1], T(i[2])]),
  cercabile: [p.nome, Lingua.EN[p.nome], ...(p.altri || []).flatMap(a => [a, Lingua.EN[a]]), p.nota, Lingua.EN[p.nota]].filter(Boolean).join(' ') }));
const originale = Object.fromEntries(DATI.luoghi.map(p => [p.id, p.nome]));
function corretto(p) {
  const c = correzioni[p.id]; if (!c) return p;
  const r = { ...p, ...(c.lat ? { ingressi: null } : {}), ...c };
  if (!c.nome || c.nome === originale[p.id] || c.nome === Lingua.EN[originale[p.id]]) r.nome = p.nome; // nome non cambiato dall'utente: resta tradotto
  return r;
}
const luoghi = () => [...miei, ...tradotti.map(corretto)];
const trova = id => luoghi().find(p => p.id === id);
const xy = p => [p.lon, p.lat];

const rete = Nav.crea(DATI.nodi, DATI.archi);
const s = { pos: null, prec: null, bussola: null, segui: false, manuale: false, scelgo: false, luogo: null, piano: null, naviga: false, arrivato: false, cat: '', aperta: false };
const CENTRO = [34.7885, 25.2548], RESORT = [[34.7848, 25.2500], [34.7922, 25.2602]];

// ---- mappa ----
const strato = (id, type, k, paint, extra) => ({ id, type, source: 'resort', filter: ['==', ['get', 'k'], k], paint, ...extra });
const largo = (a, b) => ['interpolate', ['exponential', 2], ['zoom'], 15, a, 20, b];
const tondo = { layout: { 'line-cap': 'round', 'line-join': 'round' } };
const vuota = { type: 'FeatureCollection', features: [] };
const mappa = new maplibregl.Map({
  container: 'mappa', bounds: RESORT, fitBoundsOptions: { padding: { top: 30, left: 24, right: 24, bottom: 30 } }, minZoom: 13.5, maxZoom: 20.5, maxPitch: 0,
  maxBounds: [[34.765, 25.235], [34.812, 25.275]], attributionControl: false,
  style: {
    version: 8, sources: {
      resort: { type: 'geojson', data: DATI.mappa, tolerance: 0.1 },
      rotta: { type: 'geojson', data: vuota }, cerchio: { type: 'geojson', data: vuota },
    },
    layers: [
      { id: 'terra', type: 'background', paint: { 'background-color': '#efe3c8' } },
      strato('mare', 'fill', 'mare', { 'fill-color': '#8fd0dd' }),
      strato('aiuola', 'fill', 'aiuola', { 'fill-color': '#b5d19a', 'fill-outline-color': '#8fb573' }),
      strato('campo', 'fill', 'campo', { 'fill-color': '#86bd7a' }),
      strato('statale', 'line', 'statale', { 'line-color': '#c9b48a', 'line-width': largo(4, 40) }, tondo),
      // bordo più scuro sotto, bianco sopra: i vialetti si leggono anche da lontano
      strato('bordo1', 'line', 'stradina', { 'line-color': '#c2a878', 'line-width': largo(2.8, 34) }, tondo),
      strato('bordo2', 'line', 'vialetto', { 'line-color': '#c2a878', 'line-width': largo(3.5, 43) }, tondo),
      strato('bordo3', 'line', 'strada', { 'line-color': '#c2a878', 'line-width': largo(5, 60) }, tondo),
      strato('stradina', 'line', 'stradina', { 'line-color': '#fff', 'line-width': largo(1.6, 26) }, tondo),
      strato('vialetto', 'line', 'vialetto', { 'line-color': '#fff', 'line-width': largo(2.2, 34) }, tondo),
      strato('strada', 'line', 'strada', { 'line-color': '#fff', 'line-width': largo(3.5, 50) }, tondo),
      // scale: tratteggio che ricorda i gradini
      strato('scala1', 'line', 'scala', { 'line-color': '#a5815a', 'line-width': largo(2.6, 34) }),
      strato('scala2', 'line', 'scala', { 'line-color': '#fff', 'line-width': largo(1.8, 28), 'line-dasharray': [0.25, 0.18] }),
      strato('edificio', 'fill', 'edificio', { 'fill-color': '#d6b98f', 'fill-outline-color': '#ab8a5c' }),
      strato('piscina', 'fill', 'piscina', { 'fill-color': '#3fb4d8' }),
      strato('pontile', 'fill', 'pontile', { 'fill-color': '#a5815a' }),
      { id: 'cerchio', type: 'fill', source: 'cerchio', paint: { 'fill-color': '#1a73e8', 'fill-opacity': 0.14 } },
      { id: 'rotta', type: 'line', source: 'rotta', paint: { 'line-color': '#d9480f', 'line-width': 7 }, ...tondo },
    ],
  },
});
mappa.addControl(new maplibregl.AttributionControl({ compact: false, customAttribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>, Esri' }), 'bottom-left');
const zoomCambiato = () => $('mappa').classList.toggle('lontano', mappa.getZoom() < 17);
mappa.on('zoom', zoomCambiato); zoomCambiato();
mappa.on('load', () => { disegnaPosizione(); aggiorna(); });
mappa.on('dragstart', () => { s.segui = false; $('segui').setAttribute('aria-pressed', false); });
mappa.on('click', e => {
  if (!s.scelgo) return;
  s.scelto = [e.lngLat.lng, e.lngLat.lat];
  if (s.scelgo === 'io') { s.pos = s.scelto; s.prec = 0; disegnaPosizione(); } else segna(s.scelto);
  testoScelta();
});
// Segnaposto provvisorio del punto che si sta aggiungendo o spostando.
const nuovoEl = document.createElement('div'); nuovoEl.className = 'pin meta'; nuovoEl.innerHTML = `<i>${icona('miei')}</i>`;
const nuovo = new maplibregl.Marker({ element: nuovoEl, anchor: 'top', offset: [0, -21] });
function segna(p) { s.nuovo = p; if (p) nuovo.setLngLat(p).addTo(mappa); else nuovo.remove(); }

let pin = {};
function disegnaPin() {
  Object.values(pin).forEach(m => m.remove()); pin = {};
  for (const p of luoghi()) {
    const el = document.createElement('div'); el.className = 'pin'; el.style.setProperty('--c', CAT[p.cat][1]);
    el.innerHTML = `<i>${icona(p.cat)}</i><span></span>`; el.lastChild.textContent = p.nome;
    el.addEventListener('click', e => { if (s.scelgo || s.naviga) return; e.stopPropagation(); apri(p.id); });
    pin[p.id] = new maplibregl.Marker({ element: el, anchor: 'top', offset: [0, -15] }).setLngLat(xy(p)).addTo(mappa);
  }
  filtraPin();
}
function filtraPin() {
  for (const p of luoghi()) {
    const c = pin[p.id].getElement().classList, meta = s.luogo === p.id;
    c.toggle('meta', meta); c.toggle('via', !meta && (s.naviga || (!!s.cat && s.cat !== p.cat)));
  }
}

// ---- posizione ----
let via = null; // percorso attuale
const ioEl = document.createElement('div'); ioEl.className = 'io';
const io = new maplibregl.Marker({ element: ioEl, rotationAlignment: 'map' });
function cerchio([x, y], r) {
  const a = [];
  for (let i = 0; i <= 40; i++) a.push([x + Math.cos(i * Math.PI / 20) * r / 100700, y + Math.sin(i * Math.PI / 20) * r / 110800]);
  return { type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [a] } };
}
// Durante la guida il pallino sta sul vialetto che si sta seguendo; se ci si allontana davvero torna alla posizione del GPS.
const dove = () => s.naviga && !s.scelgo && via?.agganciato ? via.linea[1] : s.pos;
function disegnaPosizione() {
  if (!s.pos) return;
  io.setLngLat(dove()).addTo(mappa); // l'alone resta sulla posizione vera del GPS
  mappa.getSource('cerchio')?.setData(s.prec > 4 ? cerchio(s.pos, s.prec) : vuota);
}
let primo = true;
function posizione(p, prec) {
  s.pos = p; s.prec = prec;
  const lontano = Nav.dist(p, CENTRO) > 2000;
  if (lontano && !s.manuale) avvisa(T('Il GPS ti vede fuori dal resort: la guida parte quando sei qui.'), true);
  else if (!s.manuale && prec > 40) avvisa(T('Segnale GPS debole: posizione precisa a circa {0} m. All\'aperto migliora.', Math.round(prec)), true);
  else if (!s.manuale) nascondiAvviso();
  if (primo && !lontano && !s.naviga) { primo = false; segui(true); }
  aggiorna(); inquadra();
}
let guarda = null;
const filtro = Gps.crea();
function avviaGps() {
  if (guarda !== null) return;
  if (!navigator.geolocation || !isSecureContext) return avvisa(T('Il GPS funziona solo aprendo la pagina da un indirizzo https.'), true);
  filtro.azzera();
  guarda = navigator.geolocation.watchPosition(g => {
    if (s.manuale || s.scelgo) return;
    const c = g.coords, v = filtro.leggi([c.longitude, c.latitude], c.accuracy, g.timestamp, c.speed, c.heading);
    if (!v) return;
    if (g.coords.speed > 0.7 && g.coords.heading != null && !Number.isNaN(g.coords.heading)) { s.moto = { h: g.coords.heading, t: Date.now() }; orienta(); }
    posizione(v.pos, v.prec);
  }, e => {
    if (s.manuale || s.scelgo) return;
    if (e.code === 1) { navigator.geolocation.clearWatch(guarda); guarda = null; }
    avvisa(e.code === 1 ? T('Permesso di posizione negato. Attivalo nelle impostazioni del browser per questo sito.') : T('Sto cercando il segnale GPS. Se sei al chiuso, esci all\'aperto.'), true);
  }, { enableHighAccuracy: true, maximumAge: 1000, timeout: 20000 });
}
// Verso: camminando vale la direzione del GPS, da fermi la bussola.
const verso = () => s.moto && Date.now() - s.moto.t < 4000 ? s.moto.h : s.bussola;
function orienta() {
  const h = verso(); ioEl.classList.toggle('dir', h != null);
  if (h == null) return;
  io.setRotation(h); freccia();
}
let ultimo = 0;
function bussola(e) {
  let h = e.webkitCompassHeading ?? (e.absolute && e.alpha != null ? 360 - e.alpha : null);
  if (h == null || Date.now() - ultimo < 150) return;
  ultimo = Date.now(); h += e.webkitCompassHeading == null ? (screen.orientation?.angle || 0) : 0;
  s.bussola = s.bussola == null ? h % 360 : (s.bussola + Nav.giro(s.bussola, h) * 0.35 + 360) % 360;
  orienta(); inquadra();
}
let bussolaAttiva = false;
async function avviaBussola() { // su iPhone il permesso va chiesto dopo un tocco
  if (bussolaAttiva) return; bussolaAttiva = true;
  try { if (window.DeviceOrientationEvent?.requestPermission && await DeviceOrientationEvent.requestPermission() !== 'granted') return; } catch { bussolaAttiva = false; return; }
  addEventListener('ondeviceorientationabsolute' in window ? 'deviceorientationabsolute' : 'deviceorientation', bussola);
}
function segui(si) { s.segui = si; $('segui').setAttribute('aria-pressed', si); if (si) inquadra(true); }
let inq = 0;
function inquadra(subito) {
  if (!s.segui || !s.pos || (!subito && Date.now() - inq < 400)) return;
  inq = Date.now();
  mappa.easeTo({ center: dove(), zoom: subito ? Math.max(mappa.getZoom(), s.naviga ? 18.3 : 17.2) : mappa.getZoom(), bearing: s.naviga && verso() != null ? verso() : mappa.getBearing(), offset: [0, s.naviga ? 40 : -$('foglio').offsetHeight / 3], duration: 380 });
}

function zoom(d) {
  inq = Date.now(); // non far interrompere lo zoom dall'inseguimento della posizione
  // con tocchi ravvicinati si somma allo zoom di arrivo, non a quello a metà animazione
  const z = Math.max(13.5, Math.min(20.5, Math.round(((s.zoomMeta ?? mappa.getZoom()) + d) * 2) / 2));
  mappa.easeTo({ zoom: z, duration: 280, ...(s.segui && s.pos ? { center: dove(), offset: [0, s.naviga ? 40 : -$('foglio').offsetHeight / 3] } : {}) });
  s.zoomMeta = z;
}
mappa.on('moveend', () => { s.zoomMeta = null; });
function vistaIntera() {
  segui(false);
  const h = innerHeight, sotto = Math.min($('foglio').offsetHeight + 20, h * 0.6);
  mappa.fitBounds(RESORT, { padding: { top: Math.min(s.naviga ? 100 : 30, h * 0.2), left: 24, right: 24, bottom: Math.max(30, sotto) }, bearing: 0, duration: 500 });
}
$('piu').onclick = () => zoom(1); $('meno').onclick = () => zoom(-1); $('intera').onclick = vistaIntera;

// ---- percorso ----
const metri = m => m < 1000 ? `${m < 100 ? Math.round(m) : Math.round(m / 10) * 10} m` : `${(m / 1000).toFixed(1).replace('.', Lingua.lingua === 'it' ? ',' : '.')} km`;
const minuti = sec => T('{0} min a piedi', Math.max(1, Math.round(sec / 60)));
function aggiorna() {
  via = null;
  const p = s.luogo && trova(s.luogo);
  if (p && s.pos && Nav.dist(s.pos, CENTRO) <= 2000) {
    if (!s.piano || s.piano.id !== p.id || Nav.dist(s.piano.dest, xy(p)) > 0) s.piano = { id: p.id, ...rete.verso(xy(p), p.ingressi) };
    via = rete.percorso(s.pos, s.piano, s.manuale ? null : s.prec ?? 10, Date.now(), s.moto && Date.now() - s.moto.t < 4000 ? s.moto.h : null);
  }
  disegnaPosizione();
  mappa.getSource('rotta')?.setData(via ? { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: s.naviga && via.agganciato ? cammino() : via.linea } } : vuota);
  if (p) {
    $('lDist').textContent = $('nDist').textContent = via ? `${metri(via.metri)}, ${minuti(via.secondi)}${via.gradini ? T(', con gradini') : ''}` : T('In attesa della tua posizione');
    if (s.naviga) istruzioni(p);
  } else if (s.aperta && Date.now() - ultimaLista > 5000) lista();
}
// Pochi metri fuori dal vialetto sono errore del GPS: le indicazioni partono dal vialetto.
const cammino = () => (via.agganciato || (via.fuori > 0 && via.fuori < 15)) && via.linea.length > 2 ? via.linea.slice(1) : via.linea;
function istruzioni(p) {
  if (!via) { $('g1').textContent = T('Cerco la tua posizione'); $('g2').textContent = p.nome; return; }
  const manca = Math.min(...s.piano.mete.map(m => Nav.dist(s.pos, m)));
  if (manca < (p.circa ? 25 : 15)) {
    if (!s.arrivato) { s.arrivato = true; navigator.vibrate?.([200, 100, 200]); Voce.arrivo(); }
  } else if (manca > 35) s.arrivato = false;
  const t = Nav.svolta(cammino()), h = verso();
  if (!s.arrivato) Voce.passo({ pos: s.pos, metri: via.metri, svolta: !via.agganciato && via.fuori > 20 ? null : t, ferma: s.manuale });
  let a;
  if (s.arrivato) a = T('Sei arrivato');
  else if (!via.agganciato && via.fuori > 20) a = T('Raggiungi il vialetto a {0}', metri(via.fuori));
  else if (h != null && Math.abs(Nav.giro(h, Nav.direzione(cammino()))) > 120) a = T('Girati e torna indietro');
  else if (!t) a = T('Dritto per {0}', metri(via.metri));
  else {
    const g = Math.abs(t.angolo) > 150 ? T('torna indietro') : T(t.angolo > 0 ? 'gira a destra' : 'gira a sinistra');
    a = t.metri < 12 ? g[0].toUpperCase() + g.slice(1) : T('Tra {0} {1}', metri(t.metri), g);
  }
  if ($('g1').textContent !== a) $('g1').textContent = a;
  $('g2').textContent = `${p.nome}${via.ingresso ? ` (${via.ingresso})` : ''}, ${metri(via.metri)}`;
  freccia();
}
// La freccia indica dove camminare rispetto a dove guarda il telefono (senza bussola: rispetto alla mappa).
function freccia() {
  if (!s.naviga || !via) return;
  $('guida').firstChild.style.transform = `rotate(${Nav.giro(0, Nav.direzione(cammino()) - (verso() ?? mappa.getBearing()))}deg)`;
}

// ---- pannelli ----
function mostra(id) {
  for (const x of ['scegli', 'luogo', 'modifica', 'naviga']) $(x).hidden = x !== id;
  $('guida').hidden = id !== 'naviga';
  document.body.classList.toggle('guida', id === 'naviga'); document.body.classList.toggle('scelta', id === 'scegli'); document.body.classList.toggle('scrive', id === 'modifica');
  s.pannello = id; foglio();
}
const foglio = () => { $('foglio').hidden = !s.pannello && $('avviso').hidden; };
const nascondiAvviso = () => { $('avviso').hidden = true; foglio(); };
function avvisa(t, bottone) { $('avvisoTesto').textContent = t; $('manuale').hidden = !bottone; $('avviso').hidden = false; foglio(); }
let ultimaLista = 0;
const pulito = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
function lista() {
  ultimaLista = Date.now();
  const q = pulito($('cerca').value.trim());
  if (!s.aperta) return;
  const v = luoghi().filter(p => (!s.cat || p.cat === s.cat) && pulito(`${p.nome} ${CAT[p.cat][0]} ${p.nota || ''} ${p.cercabile || ''}`).includes(q))
    .map(p => ({ p, m: s.pos ? Nav.dist(s.pos, xy(p)) : null })).sort((a, b) => a.m - b.m);
  $('lista').replaceChildren(...v.map(({ p, m }) => {
    const b = document.createElement('button'), t = document.createElement('span'), n = document.createElement('b'), o = document.createElement('small');
    n.textContent = p.nome; o.textContent = p.orari || CAT[p.cat][0]; t.append(n, o); b.append(t);
    if (m != null && m < 5000) { const d = document.createElement('span'); d.className = 'm'; d.textContent = metri(m); b.append(d); }
    b.onclick = () => apri(p.id); return b;
  }));
  // luoghi di cui si conosce il nome ma non il posto: compaiono solo cercandoli
  const persi = q.length > 2 ? DATI.ignoti.filter(p => pulito(`${p.nome} ${p.nota} ${T(p.nome)} ${T(p.nota)}`).includes(q)) : [];
  $('lista').append(...persi.map(p => {
    const d = document.createElement('p'), n = document.createElement('b'); d.className = 'ignoto'; n.textContent = T(p.nome);
    d.append(n, `${p.nota ? ` ${T(p.nota)}.` : ''} ${T('Posizione non nota: se lo trovi, salvalo con il pulsante +.')}`); return d;
  }));
  if (!v.length && !persi.length) $('lista').textContent = T('Nessun luogo trovato. Con il pulsante + puoi salvare il punto in cui sei.');
}
function categorie() {
  $('cat').replaceChildren(...[['', T('Tutti')], ...Object.entries(CAT).filter(([k]) => k !== 'miei' || miei.length).map(([k, v]) => [k, v[0]])].map(([k, n]) => {
    const b = document.createElement('button'); b.textContent = n; b.setAttribute('aria-pressed', s.cat === k);
    b.onclick = () => { s.cat = k; categorie(); lista(); filtraPin(); };
    return b;
  }));
  $('filtro').hidden = !s.cat; if (s.cat) $('filtro').textContent = `${CAT[s.cat][0]} ✕`;
}
function menu(si) {
  s.aperta = si; $('menu').hidden = $('velo').hidden = !si; $('panino').setAttribute('aria-expanded', si);
  if (si) { categorie(); lista(); $('lista').scrollTop = 0; $('chiudiMenu').focus(); }
}
// ---- posizione indicata a mano ----
const vicino = () => s.pos && Nav.dist(s.pos, CENTRO) <= 2000;
function testoScelta() {
  const io = s.scelgo === 'io';
  $('sIo').hidden = io || !vicino();
  $('sFatto').textContent = io ? T('Sono qui') : T('Va bene qui'); $('sFatto').hidden = !s.scelto;
  if (!io) {
    $('sTitolo').textContent = s.scelto ? T('È il punto giusto?') : T('Tocca la mappa dove si trova il punto');
    $('sTesto').textContent = s.scelto ? T('Se non è giusto, tocca un altro punto.') : T('Trascina o allarga la mappa per trovare il posto, poi toccalo.');
    return;
  }
  $('sTitolo').textContent = s.scelto ? T('Sei nel punto blu?') : T('Tocca la mappa dove ti trovi');
  $('sTesto').textContent = s.scelto ? T('Se non è giusto, tocca un altro punto.') : T('Trascina o allarga la mappa per trovare il posto, poi toccalo.');
}
// cosa: 'io' = dove sono, 'aggiungi' = nuovo punto personale, 'sposta' = cambia posto al luogo in modifica
function scegli(cosa) {
  menu(false); nascondiAvviso(); segui(false); primo = false;
  s.prima = { pos: s.pos, prec: s.prec, pannello: s.pannello, nuovo: s.nuovo }; s.scelgo = cosa; s.scelto = null;
  testoScelta(); mostra('scegli');
}
function fineScelta(ok) {
  if (!s.scelgo) return;
  const cosa = s.scelgo; s.scelgo = false;
  if (cosa !== 'io') {
    if (!ok) segna(s.prima.nuovo);
    if (ok && cosa === 'aggiungi') return modifica(null);
    return mostra(s.prima.pannello);
  }
  if (ok) s.manuale = true;
  else { s.pos = s.prima.pos; s.prec = s.prima.prec; if (s.pos) disegnaPosizione(); else io.remove(); }
  mostra(s.prima.pannello); aggiorna();
  if (s.naviga) segui(true);
  else if (s.luogo) apri(s.luogo);
}
function apri(id) {
  menu(false); segna(null);
  const p = trova(id); s.luogo = id; s.arrivato = false;
  $('lNome').textContent = $('nNome').textContent = p.nome;
  $('lOrari').textContent = p.orari ? T('Orari: {0}', p.orari) + (p.fonte ? T(' ({0}, da verificare)', p.fonte) : '') : T('Orari non disponibili');
  if (p.cat === 'miei') $('lOrari').textContent = p.orari;
  $('lNota').textContent = p.cat === 'miei' ? T('Lo vedi solo tu, su questo telefono.') : [p.nota, p.altri && T('Chiamato anche: {0}.', p.altri.join(', '))].filter(Boolean).join(p.nota?.endsWith('.') ? ' ' : '. '); $('lCirca').hidden = !p.circa;
  mostra('luogo'); filtraPin(); aggiorna(); segui(false);
  const b = new maplibregl.LngLatBounds(xy(p), xy(p)); if (via) via.linea.forEach(c => b.extend(c));
  mappa.fitBounds(b, { padding: { top: 70, left: 50, right: 70, bottom: $('foglio').offsetHeight + 40 }, maxZoom: 18, bearing: 0, duration: 500 });
}
function chiudi() { segna(null); s.luogo = null; s.naviga = false; s.piano = null; mostra(null); categorie(); filtraPin(); aggiorna(); }

let veglia = null;
async function sveglio() { try { if (s.naviga && !document.hidden) veglia = await navigator.wakeLock?.request('screen'); } catch { /* non supportato */ } }
document.addEventListener('visibilitychange', sveglio);

$('vai').onclick = () => { avviaGps(); avviaBussola(); s.naviga = true; mostra('naviga'); Voce.parti(trova(s.luogo).nome); filtraPin(); aggiorna(); istruzioni(trova(s.luogo)); segui(true); sveglio(); };
// Da fermi il GPS può non mandare aggiornamenti: un controllo periodico permette comunque le battute.
setInterval(() => { if (s.naviga && via && !s.scelgo) istruzioni(trova(s.luogo)); }, 5000);
Voce.alCambio(t => { $('nFrase').textContent = t; });
function voce(si) { Voce.accendi(si); $('voce').setAttribute('aria-pressed', si); $('voce').setAttribute('aria-label', T('Voce guida')); }
// il pulsante porta il nome dell'altra lingua; la pagina si ricarica per tradurre tutto
$('lingua').textContent = Lingua.lingua === 'it' ? 'English' : 'Italiano'; $('lingua').lang = Lingua.lingua === 'it' ? 'en' : 'it';
$('lingua').onclick = () => { if (scrivi('lingua', Lingua.lingua === 'it' ? 'en' : 'it')) location.reload(); else { menu(false); avvisa(T('Il browser non permette di salvare la lingua scelta.'), false); } };
$('voce').hidden = !Voce.disponibile; voce(leggi('voce', true));
$('voce').onclick = () => { const si = $('voce').getAttribute('aria-pressed') !== 'true'; scrivi('voce', si); voce(si); if (si) Voce.parla(T('Rieccomi!'), true); };
$('fine').onclick = () => { Voce.ferma(); veglia?.release(); veglia = null; mappa.easeTo({ bearing: 0 }); chiudi(); };
$('indietro').onclick = chiudi;
$('cerca').oninput = lista;
$('panino').onclick = () => menu(true);
$('chiudiMenu').onclick = $('velo').onclick = () => { menu(false); $('panino').focus(); };
addEventListener('keydown', e => { if (e.key === 'Escape' && s.aperta) $('chiudiMenu').click(); });
$('filtro').onclick = () => { s.cat = ''; categorie(); filtraPin(); };
$('aMano').onclick = $('manuale').onclick = () => scegli('io');
$('sIo').onclick = () => { s.scelto = s.pos; segna(s.pos); fineScelta(true); };
$('sFatto').onclick = () => fineScelta(true);
$('sAnnulla').onclick = () => fineScelta(false);
$('avvisoChiudi').onclick = nascondiAvviso;
$('salvaMenu').onclick = () => { menu(false); $('salva').click(); };
$('segui').onclick = () => { avviaBussola(); if (s.manuale) { s.manuale = false; s.pos = null; io.remove(); nascondiAvviso(); if (guarda !== null) { navigator.geolocation.clearWatch(guarda); guarda = null; } } avviaGps(); segui(true); };

// ---- punti personali e correzioni ----
let mod = null;
function modifica(id) {
  mod = id; const p = id && trova(id), mio = id && miei.some(m => m.id === id);
  $('mTitolo').textContent = mio ? T('Modifica il tuo punto') : id ? T('Correggi questo luogo') : T('Come si chiama?');
  $('mNome').value = p?.nome || ''; $('mNome').placeholder = id ? '' : T('Per esempio: la mia camera'); $('mOrari').value = p?.orari || '';
  $('mQui').checked = false; $('mSposta').hidden = !id; $('mQuiRiga').style.display = id && vicino() ? 'flex' : 'none';
  $('mElimina').hidden = !(mio || correzioni[id]); $('mElimina').textContent = mio ? T('Elimina') : T('Ripristina');
  mostra('modifica'); $('mNome').focus();
}
$('salva').onclick = () => {
  if (s.naviga) return;
  chiudi(); scegli('aggiungi');
};
$('correggi').onclick = () => modifica(s.luogo);
$('mSposta').onclick = () => scegli('sposta');
$('mAnnulla').onclick = () => mod ? apri(mod) : chiudi();
$('mElimina').onclick = () => {
  if (miei.some(m => m.id === mod)) { miei = miei.filter(m => m.id !== mod); scrivi('miei', miei); disegnaPin(); chiudi(); }
  else { delete correzioni[mod]; scrivi('correzioni', correzioni); disegnaPin(); apri(mod); }
};
$('modifica').onsubmit = e => {
  e.preventDefault();
  const nome = $('mNome').value.trim(), orari = $('mOrari').value.trim(); if (!nome) return;
  if (!mod && !s.nuovo) return scegli('aggiungi');
  const dove = mod && $('mQui').checked && vicino() ? s.pos : s.nuovo;
  const qui = dove ? { lon: dove[0], lat: dove[1], circa: false } : {};
  let id = mod, ok;
  const mio = miei.find(m => m.id === mod);
  if (!mod) { id = 'mio-' + Date.now(); miei.unshift({ id, nome, orari, cat: 'miei', ...qui }); ok = scrivi('miei', miei); }
  else if (mio) { Object.assign(mio, { nome, orari }, qui); ok = scrivi('miei', miei); }
  else {
    const p = trova(mod);
    correzioni[mod] = { ...correzioni[mod], ...(nome !== p.nome ? { nome } : {}), ...(orari !== p.orari ? { orari, fonte: '' } : {}), ...qui }; ok = scrivi('correzioni', correzioni);
  }
  s.cat = ''; disegnaPin(); categorie(); apri(id);
  if (!ok) avvisa(T('Il browser non permette di salvare: il punto si perderà alla chiusura.'), false);
};

new ResizeObserver(() => document.body.style.setProperty('--h', $('foglio').offsetHeight + 'px')).observe($('foglio'));
mostra(null); disegnaPin(); categorie(); avviaGps();
if ('serviceWorker' in navigator && isSecureContext) {
  // Versione nuova scaricata: ricarica da sola, ma mai mentre si sta usando un pannello o la guida.
  const aggiornamento = !!navigator.serviceWorker.controller;
  let fatto = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (aggiornamento && !fatto && !s.naviga && !s.pannello && !s.aperta) { fatto = true; location.reload(); }
  });
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
