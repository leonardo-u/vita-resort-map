// Italiano e inglese. I testi dell'app sono scritti in italiano; qui c'è la traduzione di ciascuno.
// Per correggere una traduzione basta cambiare la parte destra. Un testo senza traduzione resta in italiano.
(function (root) {
  const EN = {
    // ---- pagina ----
    'Mappa del resort': 'Resort map', 'Voce guida': 'Voice guidance', 'Apri il menu': 'Open the menu', 'Chiudi il menu': 'Close the menu', 'Ingrandisci': 'Zoom in', 'Rimpicciolisci': 'Zoom out',
    'Torna alla vista di tutto il resort': 'Back to the whole resort', 'Indica dove sono': 'Set my location', 'Aggiungi un mio punto': 'Add my own place', 'Dove vuoi andare?': 'Where do you want to go?',
    'Centra sulla mia posizione': 'Centre on my location', 'Chiudi': 'Close', 'Sono qui': "I'm here", 'Usa la mia posizione': 'Use my location', 'Annulla': 'Cancel', 'Portami qui': 'Take me here',
    'Correggi': 'Correct', 'Indietro': 'Back', 'Nome': 'Name', 'Orari o note': 'Opening hours or notes', 'Sono sul posto: usa la mia posizione': "I'm at this place: use my location",
    'Lo vedi solo tu: resta salvato su questo telefono.': 'Only you can see it: it stays saved on this phone.', 'Salva': 'Save', 'Sposta sulla mappa': 'Move on the map', 'Elimina': 'Delete', 'Termina': 'End',
    'Posizione approssimativa, ricavata dalla mappa Veratour. Quando sei sul posto puoi correggerla.': 'Approximate position, taken from the Veratour map. You can correct it when you are there.',
    // ---- informazioni ----
    "Informazioni sull'app": 'About this app', 'Progetto amatoriale, non ufficiale.': 'Amateur, unofficial project.',
    'Non siamo legati in alcun modo al resort, a Pickalbatros o a Veratour.': 'We are not connected in any way with the resort, Pickalbatros or Veratour.',
    'La mappa è gratuita e fatta per passione: non prendiamo soldi da nessuno per realizzarla.': 'The map is free and made for fun: nobody pays us to make it.',
    "Posizioni, percorsi e orari possono essere sbagliati o non aggiornati. Usala a tuo rischio: chi l'ha realizzata non si assume responsabilità per errori, disagi o danni.": 'Positions, routes and opening hours may be wrong or out of date. Use it at your own risk: its makers accept no liability for errors, inconvenience or damage.',
    'Guarda sempre dove cammini, segui la segnaletica e le indicazioni del personale. In caso di emergenza rivolgiti alla reception, non a questa mappa.': 'Always watch where you are walking and follow the signs and the staff. In an emergency contact reception, not this map.',
    'Fonti.': 'Sources.', 'Mappa:': 'Map:', 'collaboratori di OpenStreetMap': 'OpenStreetMap contributors', ', licenza ODbL.': ', ODbL licence.',
    'Vialetti ed edifici corretti confrontandoli con le immagini satellitari Esri World Imagery (© Esri, Vantor, Earthstar Geographics e la comunità GIS), riprese fino al 2022: le zone ricostruite dopo sono meno sicure. Le aiuole vengono da una foto precedente ai lavori: oggi alcune possono essere diverse.': 'Paths and buildings corrected against Esri World Imagery satellite pictures (© Esri, Vantor, Earthstar Geographics and the GIS User Community), taken up to 2022: areas rebuilt since then are less certain. Flowerbeds and lawns come from a picture taken before the works: some may be different today.',
    'Alcune stradine, nomi e orari vengono dalla mappa, dalle foto e dai siti pubblici di Pickalbatros e Veratour, e dalle recensioni degli ospiti.': 'Some paths, names and opening hours come from the maps, photos and public websites of Pickalbatros and Veratour, and from guest reviews.',
    'I punti che salvi restano solo sul tuo telefono.': 'The places you save stay on your phone only.',
    // ---- categorie ----
    'Tutti': 'All', 'Ristoranti': 'Restaurants', 'Bar': 'Bars', 'Piscine': 'Pools', 'Mare': 'Sea', 'Servizi': 'Services', 'Sport': 'Sports', 'Navetta': 'Shuttle', 'I miei punti': 'My places',
    // ---- avvisi e pannelli ----
    'Il GPS ti vede fuori dal resort: la guida parte quando sei qui.': 'GPS shows you outside the resort: guidance starts when you are here.',
    "Segnale GPS debole: posizione precisa a circa {0} m. All'aperto migliora.": 'Weak GPS signal: position accurate to about {0} m. It gets better outdoors.',
    'Il GPS funziona solo aprendo la pagina da un indirizzo https.': 'GPS only works when the page is opened from an https address.',
    'Permesso di posizione negato. Attivalo nelle impostazioni del browser per questo sito.': 'Location permission denied. Turn it on for this site in your browser settings.',
    "Sto cercando il segnale GPS. Se sei al chiuso, esci all'aperto.": 'Looking for a GPS signal. If you are indoors, step outside.',
    'In attesa della tua posizione': 'Waiting for your location', '{0} min a piedi': '{0} min walk', ', con gradini': ', with steps',
    'Cerco la tua posizione': 'Finding your location', 'Sei arrivato': 'You have arrived', 'Raggiungi il vialetto a {0}': 'Walk to the path, {0} away', 'Girati e torna indietro': 'Turn around and go back',
    'Dritto per {0}': 'Straight on for {0}', 'torna indietro': 'turn back', 'gira a destra': 'turn right', 'gira a sinistra': 'turn left', 'Tra {0} {1}': 'In {0} {1}',
    'Nessun luogo trovato. Con il pulsante + puoi salvare il punto in cui sei.': 'No places found. Use the + button to save the spot where you are.',
    'Posizione non nota: se lo trovi, salvalo con il pulsante +.': 'Position unknown: if you find it, save it with the + button.',
    'Va bene qui': 'This is right', 'È il punto giusto?': 'Is this the right spot?', 'Tocca la mappa dove si trova il punto': 'Tap the map where the place is',
    'Se non è giusto, tocca un altro punto.': 'If it is not right, tap another spot.', 'Trascina o allarga la mappa per trovare il posto, poi toccalo.': 'Drag or zoom the map to find the spot, then tap it.',
    'Sei nel punto blu?': 'Are you at the blue dot?', 'Tocca la mappa dove ti trovi': 'Tap the map where you are',
    'Orari: {0}': 'Opening hours: {0}', ' ({0}, da verificare)': ' ({0}, to be checked)', 'Orari non disponibili': 'Opening hours not available',
    'Lo vedi solo tu, su questo telefono.': 'Only you can see it, on this phone.', 'Chiamato anche: {0}.': 'Also called: {0}.',
    'Modifica il tuo punto': 'Edit your place', 'Correggi questo luogo': 'Correct this place', 'Come si chiama?': 'What is it called?', 'Per esempio: la mia camera': 'For example: my room', 'Ripristina': 'Restore',
    'Il browser non permette di salvare: il punto si perderà alla chiusura.': 'The browser does not allow saving: the place will be lost when you close it.',
    'Il browser non permette di salvare la lingua scelta.': 'The browser does not allow saving the chosen language.',
    // ---- voce ----
    'Destinazione: {0}.': 'Destination: {0}.', 'Ora {0}.': 'Now {0}.', 'Tra {0} metri {1}.': 'In {0} metres {1}.', 'Rieccomi!': "I'm back!",
    // ---- luoghi ----
    'Reception Veraclub': 'Veraclub Reception', 'Lobby Vita Resort': 'Vita Resort Lobby', 'Ristorante zona Villaggio': 'Villaggio area restaurant', 'Beach Club nord': 'North Beach Club', 'Beach Club sud': 'South Beach Club',
    'Beach Bar diving': 'Diving Beach Bar', 'Beach Bar nord': 'North Beach Bar', 'Pool bar centrale': 'Central pool bar', 'Pool bar Beach Club sud': 'South Beach Club pool bar', 'Snack bar Aqua Park': 'Aqua Park snack bar',
    'Snack bar El Khan': 'El Khan snack bar', 'Pool bar El Khan': 'El Khan pool bar', 'Pool bar Villaggio ovest': 'Villaggio west pool bar', 'Pool bar Villaggio mare': 'Villaggio seaside pool bar', 'Snack bar Soprano': 'Soprano snack bar',
    'Piscina Mediterranean': 'Mediterranean pool', 'Piscina nord-ovest': 'North-west pool', 'Piscina centrale': 'Central pool', 'Piscina centrale lato mare': 'Central pool, sea side', 'Piscina Beach Club sud': 'South Beach Club pool',
    'Piscina El Khan': 'El Khan pool', 'Piscine Villaggio ovest': 'Villaggio west pools', 'Pontile (inizio)': 'Jetty (start)', 'Bocce': 'Bocce (Italian bowls)', 'Centro diving': 'Diving centre', 'Teatro Veraclub': 'Veraclub Theatre',
    'Anfiteatro Villaggio': 'Villaggio Amphitheatre', "Kid's Club (zona El Khan)": "Kids' Club (El Khan area)", 'Spa e palestra': 'Spa and gym', 'Campo da calcio': 'Football pitch', 'Campo polivalente': 'Multi-sport court',
    'Campi da tennis': 'Tennis courts', 'Campi da padel': 'Padel courts', 'Navetta, fermata A': 'Shuttle, stop A', 'Navetta, fermata B': 'Shuttle, stop B', 'Navetta, fermata C': 'Shuttle, stop C', 'Navetta, fermata E': 'Shuttle, stop E',
    'ristorante Veraclub': 'Veraclub restaurant', 'Reception Vita': 'Vita Reception', 'teatro all’aperto': 'open-air theatre', 'parco giochi coperto': 'indoor playground',
    'Sala VR': 'VR room', 'Ping-pong': 'Table tennis', 'Biliardo': 'Billiards', 'Pista da corsa': 'Running track', 'Biciclette': 'Bicycles', 'Minigolf': 'Mini golf',
    // ---- ingressi ----
    'lato mare': 'sea side', 'lato strada': 'road side', 'scala dai vialetti alti': 'steps from the upper paths', 'lato piscina': 'pool side',
    // ---- orari e fonti ----
    'Lobby Bar: 24 ore su 24': 'Lobby Bar: open 24 hours', '07:00–11:00 e 18:30–21:30': '07:00–11:00 and 18:30–21:30', 'Solo la sera': 'Evenings only', '10:00–tramonto': '10:00–sunset', '10:00–12:30 e 15:00–17:00': '10:00–12:30 and 15:00–17:00', 'sito Pickalbatros': 'Pickalbatros website',
    // ---- note ----
    'Si entra dal lato strada e dal lato mare': 'Entrances on the road side and on the sea side', 'Al piano terra della reception, verso la piazza con la rotonda': 'On the ground floor of reception, facing the square with the roundabout',
    'Con il Lobby Bar, dove non si fuma': 'With the Lobby Bar, which is non-smoking', 'Ristorante del Veraclub: colazione, pranzo e cena, cucina italiana e internazionale': 'Veraclub restaurant: breakfast, lunch and dinner, Italian and international food',
    'Cena, cucina italiana e internazionale. È al piano sopra il pool bar: ci si arriva dai vialetti alti o dalla scala che sale dalla piscina.': 'Dinner, Italian and international food. It is on the floor above the pool bar: reach it from the upper paths or by the steps up from the pool.',
    'Cucina asiatica: orientale, indiana e cinese. Colazione e cena': 'Asian food: Middle Eastern, Indian and Chinese. Breakfast and dinner', 'Cucina orientale. Veratour indica solo la cena': 'Middle Eastern food. Veratour lists dinner only',
    'Su prenotazione. Per Veratour: pesce, una cena a settimana. Per Pickalbatros: cucina orientale, colazione e cena': 'Booking required. According to Veratour: fish, one dinner a week. According to Pickalbatros: Middle Eastern food, breakfast and dinner',
    'Su prenotazione. In terrazza, sopra la lobby': 'Booking required. On the terrace, above the lobby', 'Pesce, su prenotazione': 'Fish, booking required', 'Zona Villaggio, cena: cucina internazionale, italiana e pizza': 'Villaggio area, dinner: international and Italian food, pizza',
    'Nome non indicato dalle fonti: se lo scopri, puoi correggerlo': 'Our sources do not give its name: if you find out, you can correct it', 'Colazione': 'Breakfast', 'Pasta e pizza': 'Pasta and pizza',
    'Frullati, milkshake e gelati. Il nome viene dai siti, il posto da OpenStreetMap': 'Smoothies, milkshakes and ice cream. The name comes from the websites, the position from OpenStreetMap', 'Vista solo nelle foto aeree, oltre la strada': 'Seen only in aerial photos, across the road',
    'Accesso al mare oltre la barriera': 'Access to the sea beyond the reef', 'Dai 6 anni': 'From age 6', 'Sulla spiaggia, dai 6 anni': 'On the beach, from age 6', 'A pagamento': 'Paid', '3–11 anni. Orari in bacheca': 'Ages 3–11. Times on the notice board', '4–12 anni': 'Ages 4–12',
    'Spa a pagamento. Palestra dai 16 anni compiuti': 'Paid spa. Gym from age 16', 'Illuminazione a pagamento': 'Paid floodlights', 'Accanto ai campi da tennis. Illuminazione a pagamento': 'Next to the tennis courts. Paid floodlights',
    'Bar con shisha a pagamento': 'Bar with paid shisha', 'Bar con shisha': 'Bar with shisha', 'Terrazza circolare con vista': 'Round terrace with a view', 'Luna park con 18 giochi': 'Funfair with 18 games', 'Realtà virtuale': 'Virtual reality', 'Noleggio gratuito': 'Free hire',
    '12–16 anni, 09:30–18:00 e 19:30–21:30 (sito Veratour, da verificare)': 'Ages 12–16, 09:30–18:00 and 19:30–21:30 (Veratour website, to be checked)',
  };
  let scelta = null;
  try { scelta = JSON.parse(localStorage.getItem('lingua')); } catch { /* si usa quella del telefono */ }
  const lingua = scelta === 'it' || scelta === 'en' ? scelta : /^it\b/i.test(navigator.language || 'it') ? 'it' : 'en';
  // T('Tra {0} {1}', '20 m', ...) restituisce il testo nella lingua scelta, con i valori al loro posto.
  const T = (testo, ...v) => (lingua === 'en' && EN[testo] || testo).replace(/\{(\d)\}/g, (_, i) => v[i]);
  // Traduce i testi già scritti nella pagina.
  function pagina() {
    document.documentElement.lang = lingua; document.title = T('Mappa del resort');
    if (lingua === 'it') return;
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n; (n = w.nextNode());) { const t = n.data.trim(); if (EN[t]) n.data = n.data.replace(t, () => EN[t]); }
    for (const a of ['aria-label', 'placeholder']) for (const e of document.querySelectorAll(`[${a}]`)) e.setAttribute(a, T(e.getAttribute(a)));
  }
  root.Lingua = { lingua, T, pagina, EN };
})(window);
