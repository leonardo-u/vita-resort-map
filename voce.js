// Voce guida: usa la voce predefinita del telefono, senza scaricare nulla.
// Dà le indicazioni e, ogni tanto, una battuta scelta in base a come si sta andando.
// Per cambiare le battute basta modificare gli elenchi qui sotto.
(function (root) {
  const FRASI = {
    partenza: ['Si parte!', 'Andiamo!', 'Pronti, ciabatte, via!', 'Seguimi, so la strada. Più o meno.'],
    bene: ['Stai andando bene!', 'Ce la puoi fare, tranquillo!', 'Continua così, sei una bussola umana.', 'Ottimo passo!', 'Vai alla grande!', 'Vedi di non perderti, eh.', 'Così si fa!', 'Di questo passo ti meriti un gelato.', 'Che senso dell\'orientamento! Merito mio, ovviamente.'],
    fermo: ['Non gironzolare troppo!', 'Pausa foto? Fai pure, ti aspetto.', 'Ehi, ci sei ancora?', 'Guarda che la meta non viene da te.', 'Sosta abbronzatura?'],
    indietro: ['Mmh, sicuro che sia di qua?', 'Ti stai allontanando, guarda la freccia!', 'Vedi di non perderti! La meta è dall\'altra parte.', 'Giro panoramico? Va bene, ma poi torniamo sul percorso.'],
    quasi: ['Ci sei quasi!', 'Ultimo sforzo!', 'Dai che si vede il traguardo!'],
    arrivo: ['Eccoci arrivati! Visto? Era facile.', 'Eccoci arrivati! Missione compiuta.', 'Arrivo! E senza nemmeno perdersi.'],
  };
  const sacchi = {};
  function pesca(tipo) { // tutte le frasi di un elenco prima di ripeterne una
    if (!sacchi[tipo]?.length) sacchi[tipo] = FRASI[tipo].map(f => [Math.random(), f]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    return sacchi[tipo].pop();
  }
  const sintesi = root.speechSynthesis;
  let accesa = true, suFrase = () => {}, st = null, turno = 0;

  function parla(testo, urgente) {
    const occupata = accesa && sintesi && (sintesi.speaking || sintesi.pending);
    if (occupata && !urgente) return; // una battuta non copre mai un'indicazione
    suFrase(testo);
    if (!accesa || !sintesi) return;
    const u = new SpeechSynthesisUtterance(testo), mio = ++turno;
    u.lang = 'it-IT';
    if (!occupata) return sintesi.speak(u);
    sintesi.cancel();
    setTimeout(() => { if (accesa && mio === turno) sintesi.speak(u); }, 80);
  }
  const attesa = () => 45000 + Math.random() * 35000;

  function parti(nome) {
    st = { prossima: Date.now() + 25000, ultima: Date.now(), svolta: null, metri: null, arrivato: false, quasi: false };
    parla(`${pesca('partenza')} Destinazione: ${nome}.`, true);
  }
  // A ogni aggiornamento: pos [lon, lat], metri mancanti, prossima svolta, ferma = posizione messa a mano.
  function passo({ pos, metri, svolta, ferma }) {
    if (!st || st.arrivato) return;
    const ora = Date.now();
    if (st.metri == null) { st.metri = st.inizio = metri; st.sosta = pos; st.da = ora; }
    // sosta = ultimo punto da cui ci si è mossi davvero (12 m: sotto è solo tremolio del GPS)
    if (Nav.dist(st.sosta, pos) > 12) { st.sosta = pos; st.da = ora; }
    if (svolta && svolta.metri <= 22 && (!st.svolta || Nav.dist(st.svolta, svolta.punto) > 12)) {
      st.svolta = svolta.punto;
      const verso = Math.abs(svolta.angolo) > 150 ? 'torna indietro' : `gira a ${svolta.angolo > 0 ? 'destra' : 'sinistra'}`;
      parla(svolta.metri < 9 ? `Ora ${verso}.` : `Tra ${Math.round(svolta.metri / 5) * 5} metri ${verso}.`, true);
      st.prossima = Math.max(st.prossima, ora + 8000);
      return;
    }
    const battuta = tipo => { parla(pesca(tipo)); st.metri = metri; st.ultima = ora; st.prossima = ora + attesa(); };
    if (!ferma && ora - st.da > 35000) { if (ora - st.ultima > 40000) battuta('fermo'); return; }
    if (svolta && svolta.metri < 30) return; // vicino a una svolta niente distrazioni
    if (!ferma && !st.quasi && metri < 45 && st.inizio > 80) { st.quasi = true; return battuta('quasi'); }
    if (ora < st.prossima) return;
    battuta(!ferma && st.metri - metri < -20 ? 'indietro' : 'bene');
  }
  function arrivo() { if (st && !st.arrivato) { st.arrivato = true; parla(pesca('arrivo'), true); } }
  function zitta() { turno++; sintesi?.cancel(); }
  function ferma() { st = null; zitta(); suFrase(''); }
  function accendi(si) { accesa = si; if (!si) zitta(); }
  root.Voce = { FRASI, parti, passo, arrivo, ferma, accendi, parla, disponibile: !!sintesi, alCambio: f => { suFrase = f; } };
})(window);
