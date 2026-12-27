// Ripulisce la posizione del GPS: scarta salti e letture vecchie o pessime, smorza il tremolio senza restare indietro.
// Filtro di Kalman a velocità costante, separato per i due assi, in metri. La velocità misurata dal GPS (effetto Doppler)
// è molto più precisa della posizione: quando c'è, tiene il pallino al passo e lo fa stare fermo se si è fermi.
(function (root) {
  const KX = 100700, KY = 110800;
  function crea() {
    let st = null, scartate = 0;
    const da = (p, sp, v, t, prec) => { st = { x: p, v, P: [sp * sp, 0, 1], t, prec }; scartate = 0; };
    // aggiorna un asse (0 = x, 1 = y) con una misura di posizione o di velocità; P = [var pos, covarianza, var vel]
    function misura(asse, P, z, r, vel) {
      const [a, b, c] = P, S = (vel ? c : a) + r, k0 = (vel ? b : a) / S, k1 = (vel ? c : b) / S, e = z - (vel ? st.v[asse] : st.x[asse]);
      st.x[asse] += k0 * e; st.v[asse] += k1 * e;
      return vel ? [a - k0 * b, b - k0 * c, c - k1 * c] : [a - k0 * a, b - k0 * b, c - k1 * b];
    }
    // pos [lon, lat], prec in metri, t in millisecondi, vel m/s e dir in gradi (null se il telefono non li dà).
    // Restituisce { pos, prec }, oppure null se la lettura va ignorata.
    function leggi(pos, prec, t, vel = null, dir = null) {
      const z = [pos[0] * KX, pos[1] * KY], sp = Math.max(3, prec || 10) / 1.5; // prec è un raggio: 1,5 lo riporta al singolo asse
      const esce = () => ({ pos: [st.x[0] / KX, st.x[1] / KY], prec });
      const v = vel != null && vel >= 0 && vel < 4 ? (vel < 0.3 ? [0, 0] : dir != null && !Number.isNaN(dir) ? [vel * Math.sin(dir * Math.PI / 180), vel * Math.cos(dir * Math.PI / 180)] : null) : null;
      // anche se l'orologio del telefono è stato rimesso indietro si riparte da capo
      if (!st || t - st.t > 15000 || t - st.t < -5000) { da(z, sp, v || [0, 0], t, prec); return esce(); }
      const dt = (t - st.t) / 1000;
      if (dt <= 0) return null;
      // letture molto peggiori delle ultime (antenne telefoniche, Wi-Fi): si aspetta che torni il GPS
      if (prec > 40 && prec > st.prec * 3 && dt < 10) return null;
      // salto impossibile a piedi: si crede solo se si ripete
      const [a, b, c] = st.P, salto = Math.hypot(z[0] - st.x[0] - st.v[0] * dt, z[1] - st.x[1] - st.v[1] * dt);
      if (salto > Math.max(12, 3 * Math.sqrt(a + sp * sp)) + 2.5 * dt && ++scartate < 4) return null;
      if (scartate >= 4) { da(z, sp, v || [0, 0], t, prec); return esce(); }
      scartate = 0;
      const q = 0.35; // quanto può cambiare il passo (m/s²)²
      st.x = [st.x[0] + st.v[0] * dt, st.x[1] + st.v[1] * dt]; st.t = t; st.prec = prec;
      let P = [a + 2 * b * dt + c * dt * dt + q * dt ** 3 / 3, b + c * dt + q * dt * dt / 2, c + q * dt], Q = P;
      // alcuni telefoni danno velocità 0 anche camminando: lo zero esatto pesa poco e, se la posizione lo smentisce, non conta
      if (v && salto < Math.max(6, prec * 0.8)) { const r = vel === 0 ? 4 : 0.16; P = misura(0, P, v[0], r, true); Q = misura(1, Q, v[1], r, true); }
      P = misura(0, P, z[0], sp * sp); misura(1, Q, z[1], sp * sp);
      st.P = P;
      return esce();
    }
    return { leggi, azzera: () => { st = null; } };
  }
  root.Gps = { crea };
})(window);
