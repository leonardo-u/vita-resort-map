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
      const fine = aggancia(dest).reduce((m, x) => x.d < m.d ? x : m);
      const D = nodi.map(() => Infinity), succ = nodi.map(() => -1), fatto = new Set();
      D[fine.a] = dist(nodi[fine.a], fine.q); D[fine.b] = dist(nodi[fine.b], fine.q);
      for (;;) {
        let u = -1;
        for (let i = 0; i < D.length; i++) if (!fatto.has(i) && D[i] < Infinity && (u < 0 || D[i] < D[u])) u = i;
        if (u < 0) break;
        fatto.add(u);
        for (const [v, l] of vicini[u]) if (D[u] + l < D[v]) { D[v] = D[u] + l; succ[v] = u; }
      }
      return { dest, fine, D, succ };
    }

    function percorso(p, piano) {
      const tutti = aggancia(p), min = Math.min(...tutti.map(x => x.d));
      let ok = null;
      for (const x of tutti) {
        if (x.d > min + 6) continue; // fra i vialetti ugualmente vicini scegli quello più comodo
        const prove = [[x.a, dist(x.q, nodi[x.a]) + piano.D[x.a]], [x.b, dist(x.q, nodi[x.b]) + piano.D[x.b]]];
        if (x.a === piano.fine.a && x.b === piano.fine.b) prove.push([-1, dist(x.q, piano.fine.q)]);
        for (const [n, l] of prove) if (!ok || x.d * 2 + l < ok.costo) ok = { x, n, l, costo: x.d * 2 + l };
      }
      const linea = [ok.x.q];
      for (let n = ok.n; n >= 0; n = piano.succ[n]) linea.push(nodi[n]);
      linea.push(piano.fine.q);
      const pulita = linea.filter((q, i) => !i || dist(q, linea[i - 1]) > 0.3);
      // Ultimo tratto, oltre la fine del vialetto: si va diritti alla meta senza tornare indietro.
      const diretta = dist(p, piano.dest);
      if (diretta <= piano.fine.d + 8 || (diretta < 25 && diretta < ok.x.d + ok.l + piano.fine.d)) return { linea: [p, piano.dest], metri: diretta, fuori: 0 };
      return { linea: [p, ...pulita, piano.dest], metri: ok.x.d + ok.l + piano.fine.d, fuori: ok.x.d };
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
