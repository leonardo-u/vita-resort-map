// Calcolo dei percorsi a piedi. Coordinate [lon, lat], distanze in metri.
(function (root) {
  const KX = 100700, KY = 110800; // metri per grado a 25,25° N
  const dist = (a, b) => Math.hypot((a[0] - b[0]) * KX, (a[1] - b[1]) * KY);
  const rotta = (a, b) => (Math.atan2((b[0] - a[0]) * KX, (b[1] - a[1]) * KY) * 180 / Math.PI + 360) % 360;
  const giro = (a, b) => ((b - a + 540) % 360) - 180;

  function proietta(p, a, b) {
    const dx = (b[0] - a[0]) * KX, dy = (b[1] - a[1]) * KY;
    const l2 = dx * dx + dy * dy;
    let t = l2 ? (((p[0] - a[0]) * KX) * dx + ((p[1] - a[1]) * KY) * dy) / l2 : 0;
    t = Math.max(0, Math.min(1, t));
    const q = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    return { q, d: dist(p, q) };
  }

  function crea(nodi, archi) {
    const vicini = nodi.map(() => []);
    for (const [a, b] of archi) {
      const l = dist(nodi[a], nodi[b]);
      vicini[a].push([b, l]); vicini[b].push([a, l]);
    }
    const aggancia = p => archi.map(([a, b]) => ({ a, b, ...proietta(p, nodi[a], nodi[b]) }));

    // Distanze da ogni nodo verso la destinazione: si calcolano una volta sola.
    function verso(dest) {
      // Gli edifici grandi si raggiungono da più lati: valgono tutti i vialetti distanti quasi quanto il più vicino.
      const tutti = aggancia(dest), min = Math.min(...tutti.map(x => x.d)), fini = tutti.filter(x => x.d <= min + 12);
      const D = nodi.map(() => Infinity), succ = nodi.map(() => -1), fine = nodi.map(() => null), fatto = new Set();
      for (const x of fini) for (const n of [x.a, x.b]) { const l = dist(nodi[n], x.q) + x.d; if (l < D[n]) { D[n] = l; fine[n] = x; } }
      for (;;) {
        let u = -1;
        for (let i = 0; i < D.length; i++) if (!fatto.has(i) && D[i] < Infinity && (u < 0 || D[i] < D[u])) u = i;
        if (u < 0) break;
        fatto.add(u);
        for (const [v, l] of vicini[u]) if (D[u] + l < D[v]) { D[v] = D[u] + l; succ[v] = u; }
      }
      return { dest, fini, fine, D, succ };
    }

    // Percorso calcolato da zero a partire dal vialetto più vicino.
    function nuovo(p, piano) {
      const tutti = aggancia(p), min = Math.min(...tutti.map(x => x.d));
      let ok = null;
      for (const x of tutti) {
        if (x.d > min + 6) continue; // fra i vialetti ugualmente vicini scegli quello più comodo
        const prove = [[x.a, dist(x.q, nodi[x.a]) + piano.D[x.a]], [x.b, dist(x.q, nodi[x.b]) + piano.D[x.b]]];
        for (const f of piano.fini) if (x.a === f.a && x.b === f.b) prove.push([-1, dist(x.q, f.q) + f.d, f]);
        for (const [n, l, f] of prove) if (!ok || x.d * 2 + l < ok.costo) ok = { x, n, l, f, costo: x.d * 2 + l };
      }
      const linea = [ok.x.q];
      let fine = ok.f;
      for (let n = ok.n; n >= 0; n = piano.succ[n]) { linea.push(nodi[n]); fine = piano.fine[n]; }
      linea.push(fine.q);
      const pulita = linea.filter((q, i) => !i || dist(q, linea[i - 1]) > 0.3);
      const m = [0];
      for (let i = 1; i < pulita.length; i++) m.push(m[i - 1] + dist(pulita[i - 1], pulita[i]));
      return { linea: pulita, m, qui: 0, fine };
    }
    // Punto del percorso t più vicino a p, cercato solo attorno a dove si era: così non salta su un tratto successivo che passa vicino.
    function lungo(p, t) {
      let ok = { q: t.linea[0], d: dist(p, t.linea[0]), i: 1, m: 0 };
      if (t.qui > 0) ok.d = Infinity;
      for (let i = 1; i < t.linea.length; i++) {
        if (t.m[i] < t.qui - 25 || t.m[i - 1] > t.qui + 40) continue;
        const x = proietta(p, t.linea[i - 1], t.linea[i]);
        if (x.d < ok.d) ok = { ...x, i, m: t.m[i - 1] + dist(t.linea[i - 1], x.q) };
      }
      return ok;
    }
    // Differenza fra la marcia e il percorso attorno al tratto i (anche quelli accanto: in curva la direzione cambia).
    function scarto(t, i, marcia) {
      let k = 180;
      for (let j = Math.max(1, i - 1); j <= Math.min(t.linea.length - 1, i + 1); j++) k = Math.min(k, Math.abs(giro(rotta(t.linea[j - 1], t.linea[j]), marcia)));
      return k;
    }
    // Quanto ci si può scostare dal percorso prima di essere considerati fuori: dipende dalla precisione del GPS.
    const fascia = prec => Math.max(15, Math.min(25, 10 + (prec || 0)));

    // Tiene il percorso già scelto finché ci si resta vicino; lo rifà se si sta fuori fascia per qualche secondo
    // o se da un po' ce n'è uno nettamente più corto. prec = null: posizione indicata a mano, si ricalcola sempre.
    // marcia = direzione in cui si cammina (gradi), se nota: fa notare prima chi ha imboccato un'altra strada.
    function percorso(p, piano, prec = null, ora = Date.now(), marcia = null) {
      const f = fascia(prec);
      let t = piano.traccia;
      if (prec == null || !t) t = null;
      else {
        const x = lungo(p, t), lontano = x.d > f;
        t.fuoriDa = lontano ? t.fuoriDa ?? ora : null;
        const n = nuovo(p, piano), restano = t.m[t.m.length - 1] - x.m + t.fine.d;
        const corto = !lontano && n.m[n.m.length - 1] + n.fine.d + 40 < restano;
        t.cortoDa = corto ? t.cortoDa ?? ora : null;
        const altrove = marcia != null && x.d > 8 && scarto(t, x.i, marcia) > 50;
        t.altroveDa = altrove ? t.altroveDa ?? ora : null;
        if ((lontano && ora - t.fuoriDa >= 4000) || (altrove && ora - t.altroveDa >= 4000) || (corto && ora - t.cortoDa >= 8000)) t = n;
      }
      t = piano.traccia = t || nuovo(p, piano);
      const x = lungo(p, t), resto = t.m[t.m.length - 1] - x.m;
      if (x.d <= f) t.qui = x.m;
      // Ultimo tratto, oltre la fine del vialetto: si va diritti alla meta senza tornare indietro.
      const diretta = dist(p, piano.dest), metri = x.d + resto + t.fine.d;
      if (diretta <= t.fine.d + (piano.diritti ? 25 : 8) || (diretta < 25 && diretta < metri)) { piano.diritti = true; return { linea: [p, piano.dest], metri: diretta, fuori: 0, agganciato: false }; }
      piano.diritti = false;
      const agganciato = prec != null && x.d <= f;
      const linea = [p, x.q, ...t.linea.slice(x.i), piano.dest].filter((q, i, l) => i < 2 || dist(q, l[i - 1]) > 0.3);
      return { linea, metri: agganciato ? metri - x.d : metri, fuori: x.d, agganciato };
    }
    return { verso, percorso };
  }

  function semplifica(l, tol) {
    if (l.length < 3) return l;
    let m = 0, k = 0;
    for (let i = 1; i < l.length - 1; i++) {
      const d = proietta(l[i], l[0], l[l.length - 1]).d;
      if (d > m) { m = d; k = i; }
    }
    if (m <= tol) return [l[0], l[l.length - 1]];
    return [...semplifica(l.slice(0, k + 1), tol).slice(0, -1), ...semplifica(l.slice(k), tol)];
  }

  // Prossima svolta: {angolo, metri}, oppure null se si va dritti fino alla meta.
  function svolta(linea) {
    const s = semplifica(linea, 4);
    let m = 0;
    for (let i = 1; i < s.length - 1; i++) {
      m += dist(s[i - 1], s[i]);
      const angolo = giro(rotta(s[i - 1], s[i]), rotta(s[i], s[i + 1]));
      if (Math.abs(angolo) > 35 && m > 4) return { angolo, metri: m, punto: s[i] };
    }
    return null;
  }
  // Direzione da tenere: guarda una dozzina di metri avanti.
  function direzione(linea) {
    let m = 0;
    for (let i = 1; i < linea.length; i++) {
      m += dist(linea[i - 1], linea[i]);
      if (m > 12) return rotta(linea[0], linea[i]);
    }
    return rotta(linea[0], linea[linea.length - 1]);
  }
  root.Nav = { crea, dist, rotta, giro, svolta, direzione };
})(window);
