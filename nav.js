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

  const PASSO = 1.25; // metri al secondo in piano
  // Quanto si allungano i tempi: 1 = gradini, 2 = sabbia.
  const FATICA = [1, 2, 1.4];

  function crea(nodi, archi) {
    const vicini = nodi.map(() => []);
    for (const [a, b, tipo] of archi) {
      const l = dist(nodi[a], nodi[b]), k = FATICA[tipo || 0];
      vicini[a].push([b, l * k, k]); vicini[b].push([a, l * k, k]);
    }
    const aggancia = p => archi.map(([a, b, tipo]) => ({ a, b, k: FATICA[tipo || 0], ...proietta(p, nodi[a], nodi[b]) }));

    // Costo da ogni nodo verso la destinazione, in metri equivalenti in piano: si calcola una volta sola.
    // ingressi: punti da cui si entra ([lon, lat, nome]), se si conoscono; altrimenti vale la posizione del luogo.
    function verso(dest, ingressi) {
      const fini = [];
      for (const g of ingressi?.length ? ingressi : [dest]) {
        // Gli edifici grandi si raggiungono da più lati: senza ingressi noti valgono tutti i vialetti distanti quasi quanto il più vicino.
        const tutti = aggancia(g), min = Math.min(...tutti.map(x => x.d)), entro = ingressi?.length ? 1 : 12;
        for (const x of tutti) if (x.d <= min + entro) fini.push({ ...x, meta: g });
      }
      const D = nodi.map(() => Infinity), succ = nodi.map(() => -1), fatica = nodi.map(() => 1), fine = nodi.map(() => null);
      const coda = [];
      const metti = (n, c) => { // coda di priorità (heap binario)
        let i = coda.push([c, n]) - 1;
        for (let p; i && coda[p = (i - 1) >> 1][0] > c; i = p) [coda[i], coda[p]] = [coda[p], coda[i]];
      };
      const togli = () => {
        const primo = coda[0], u = coda.pop();
        if (coda.length) {
          coda[0] = u;
          for (let i = 0, f; (f = 2 * i + 1) < coda.length; i = f) {
            if (f + 1 < coda.length && coda[f + 1][0] < coda[f][0]) f++;
            if (coda[i][0] <= coda[f][0]) break;
            [coda[i], coda[f]] = [coda[f], coda[i]];
          }
        }
        return primo;
      };
      for (const x of fini) for (const n of [x.a, x.b]) { const c = dist(nodi[n], x.q) * x.k + x.d; if (c < D[n]) { D[n] = c; fine[n] = x; fatica[n] = x.k; metti(n, c); } }
      while (coda.length) {
        const [c, u] = togli();
        if (c > D[u]) continue;
        for (const [v, l, k] of vicini[u]) if (c + l < D[v]) { D[v] = c + l; succ[v] = u; fatica[v] = k; fine[v] = null; metti(v, D[v]); }
      }
      return { dest, mete: fini.map(x => x.meta), fini, fine, D, succ, fatica };
    }

    // Percorso calcolato da zero a partire dal vialetto più vicino.
    function nuovo(p, piano) {
      const tutti = aggancia(p), min = Math.min(...tutti.map(x => x.d));
      let ok = null;
      for (const x of tutti) {
        if (x.d > min + 6) continue; // fra i vialetti ugualmente vicini scegli quello più comodo
        const prove = [[x.a, dist(x.q, nodi[x.a]) * x.k + piano.D[x.a]], [x.b, dist(x.q, nodi[x.b]) * x.k + piano.D[x.b]]];
        for (const f of piano.fini) if (x.a === f.a && x.b === f.b) prove.push([-1, dist(x.q, f.q) * x.k + f.d, f]);
        for (const [n, l, f] of prove) if (!ok || x.d * 2 + l < ok.costo) ok = { x, n, l, f, costo: x.d * 2 + l };
      }
      const linea = [ok.x.q], m = [0], c = [0];
      const passo = (q, k) => {
        const i = linea.length - 1, l = dist(linea[i], q);
        if (l > 0.3) { linea.push(q); m.push(m[i] + l); c.push(c[i] + l * k); }
      };
      let fine = ok.f, k = ok.x.k;
      for (let n = ok.n; n >= 0; n = piano.succ[n]) { passo(nodi[n], k); k = piano.fatica[n]; fine = piano.fine[n]; }
      passo(fine.q, k);
      return { linea, m, c, qui: 0, fine };
    }
    const costo = (t, x) => t.c[t.c.length - 1] - (t.linea.length > 1 ? t.c[x.i - 1] + (x.m - t.m[x.i - 1]) * (t.c[x.i] - t.c[x.i - 1]) / (t.m[x.i] - t.m[x.i - 1]) : 0) + t.fine.d;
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
    // o se da un po' ce n'è uno nettamente più veloce. prec = null: posizione indicata a mano, si ricalcola sempre.
    // marcia = direzione in cui si cammina (gradi), se nota: fa notare prima chi ha imboccato un'altra strada.
    function percorso(p, piano, prec = null, ora = Date.now(), marcia = null) {
      const f = fascia(prec);
      let t = piano.traccia;
      if (prec == null || !t) t = null;
      else {
        const x = lungo(p, t), lontano = x.d > f;
        t.fuoriDa = lontano ? t.fuoriDa ?? ora : null;
        const n = nuovo(p, piano);
        const corto = !lontano && n.c[n.c.length - 1] + n.fine.d + 40 < costo(t, x);
        t.cortoDa = corto ? t.cortoDa ?? ora : null;
        const altrove = marcia != null && x.d > 8 && scarto(t, x.i, marcia) > 50;
        t.altroveDa = altrove ? t.altroveDa ?? ora : null;
        if ((lontano && ora - t.fuoriDa >= 4000) || (altrove && ora - t.altroveDa >= 4000) || (corto && ora - t.cortoDa >= 8000)) t = n;
      }
      t = piano.traccia = t || nuovo(p, piano);
      const x = lungo(p, t), resto = t.m[t.m.length - 1] - x.m;
      if (x.d <= f) t.qui = x.m;
      // Ultimo tratto, oltre la fine del vialetto: si va diritti alla meta senza tornare indietro.
      const meta = piano.mete.reduce((a, b) => dist(p, b) < dist(p, a) ? b : a), diretta = dist(p, meta), metri = x.d + resto + t.fine.d;
      if (diretta <= t.fine.d + (piano.diritti ? 25 : 8) || (diretta < 25 && diretta < metri)) { piano.diritti = true; return { linea: [p, meta], metri: diretta, secondi: diretta / PASSO, ingresso: meta[2], fuori: 0, agganciato: false }; }
      piano.diritti = false;
      const agganciato = prec != null && x.d <= f, arrivo = t.fine.meta;
      const linea = [p, x.q, ...t.linea.slice(x.i), arrivo].filter((q, i, l) => i < 2 || dist(q, l[i - 1]) > 0.3);
      const secondi = (costo(t, x) + (agganciato ? 0 : x.d)) / PASSO;
      const gradini = t.m.some((m, i) => i && m > x.m + 1 && (t.c[i] - t.c[i - 1]) / (m - t.m[i - 1]) > FATICA[1] - 0.1);
      return { linea, metri: agganciato ? metri - x.d : metri, secondi, gradini, ingresso: arrivo[2], fuori: x.d, agganciato };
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
