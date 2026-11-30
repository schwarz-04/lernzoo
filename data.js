// Lernzoo – Lernmaterial (Wörter, Fragen, Tiere).
// Neue Fragen können hier im gleichen Format ergänzt werden.
// Fragen-Format: [Stufe 1–3, 'Frage', 'richtige Antwort', ['falsch', 'falsch'], 'Bild (Emoji, optional)']

// Wörter: w = Wort, e = Bild, s = Silben (mit -), g = Geschlecht (m/f/n), a = 0 heißt: Anlaut nicht eindeutig (z. B. Sch, Ei, Au)
const WORDS = [
  { w: 'Affe', e: '🐒', s: 'Af-fe', g: 'm' },
  { w: 'Ameise', e: '🐜', s: 'A-mei-se', g: 'f' },
  { w: 'Ananas', e: '🍍', s: 'A-na-nas', g: 'f' },
  { w: 'Apfel', e: '🍎', s: 'Ap-fel', g: 'm' },
  { w: 'Auto', e: '🚗', s: 'Au-to', g: 'n', a: 0 },
  { w: 'Avocado', e: '🥑', s: 'A-vo-ca-do', g: 'f' },
  { w: 'Ball', e: '⚽', s: 'Ball', g: 'm' },
  { w: 'Banane', e: '🍌', s: 'Ba-na-ne', g: 'f' },
  { w: 'Bär', e: '🐻', s: 'Bär', g: 'm' },
  { w: 'Baum', e: '🌳', s: 'Baum', g: 'm' },
  { w: 'Bein', e: '🦵', s: 'Bein', g: 'n' },
  { w: 'Biene', e: '🐝', s: 'Bie-ne', g: 'f' },
  { w: 'Birne', e: '🍐', s: 'Bir-ne', g: 'f' },
  { w: 'Blume', e: '🌸', s: 'Blu-me', g: 'f' },
  { w: 'Brot', e: '🍞', s: 'Brot', g: 'n' },
  { w: 'Buch', e: '📕', s: 'Buch', g: 'n' },
  { w: 'Delfin', e: '🐬', s: 'Del-fin', g: 'm' },
  { w: 'Dino', e: '🦕', s: 'Di-no', g: 'm' },
  { w: 'Drache', e: '🐉', s: 'Dra-che', g: 'm' },
  { w: 'Ei', e: '🥚', s: 'Ei', g: 'n', a: 0 },
  { w: 'Eis', e: '🍦', s: 'Eis', g: 'n', a: 0 },
  { w: 'Elefant', e: '🐘', s: 'E-le-fant', g: 'm' },
  { w: 'Ente', e: '🦆', s: 'En-te', g: 'f' },
  { w: 'Erdbeere', e: '🍓', s: 'Erd-bee-re', g: 'f' },
  { w: 'Eule', e: '🦉', s: 'Eu-le', g: 'f', a: 0 },
  { w: 'Fahrrad', e: '🚲', s: 'Fahr-rad', g: 'n' },
  { w: 'Fisch', e: '🐟', s: 'Fisch', g: 'm' },
  { w: 'Flugzeug', e: '✈️', s: 'Flug-zeug', g: 'n' },
  { w: 'Frosch', e: '🐸', s: 'Frosch', g: 'm' },
  { w: 'Fuchs', e: '🦊', s: 'Fuchs', g: 'm' },
  { w: 'Geschenk', e: '🎁', s: 'Ge-schenk', g: 'n' },
  { w: 'Giraffe', e: '🦒', s: 'Gi-raf-fe', g: 'f' },
  { w: 'Gitarre', e: '🎸', s: 'Gi-tar-re', g: 'f' },
  { w: 'Glocke', e: '🔔', s: 'Glo-cke', g: 'f' },
  { w: 'Gurke', e: '🥒', s: 'Gur-ke', g: 'f' },
  { w: 'Hahn', e: '🐓', s: 'Hahn', g: 'm' },
  { w: 'Hamster', e: '🐹', s: 'Hams-ter', g: 'm' },
  { w: 'Hase', e: '🐰', s: 'Ha-se', g: 'm' },
  { w: 'Haus', e: '🏠', s: 'Haus', g: 'n' },
  { w: 'Herz', e: '❤️', s: 'Herz', g: 'n' },
  { w: 'Hose', e: '👖', s: 'Ho-se', g: 'f' },
  { w: 'Hubschrauber', e: '🚁', s: 'Hub-schrau-ber', g: 'm' },
  { w: 'Huhn', e: '🐔', s: 'Huhn', g: 'n' },
  { w: 'Hund', e: '🐶', s: 'Hund', g: 'm' },
  { w: 'Hut', e: '🎩', s: 'Hut', g: 'm' },
  { w: 'Igel', e: '🦔', s: 'I-gel', g: 'm' },
  { w: 'Insel', e: '🏝️', s: 'In-sel', g: 'f' },
  { w: 'Jacke', e: '🧥', s: 'Ja-cke', g: 'f' },
  { w: 'Kamel', e: '🐫', s: 'Ka-mel', g: 'n' },
  { w: 'Känguru', e: '🦘', s: 'Kän-gu-ru', g: 'n' },
  { w: 'Karotte', e: '🥕', s: 'Ka-rot-te', g: 'f' },
  { w: 'Kartoffel', e: '🥔', s: 'Kar-tof-fel', g: 'f' },
  { w: 'Käse', e: '🧀', s: 'Kä-se', g: 'm' },
  { w: 'Katze', e: '🐱', s: 'Kat-ze', g: 'f' },
  { w: 'Kerze', e: '🕯️', s: 'Ker-ze', g: 'f' },
  { w: 'Kirsche', e: '🍒', s: 'Kir-sche', g: 'f' },
  { w: 'Klee', e: '🍀', s: 'Klee', g: 'm' },
  { w: 'Koala', e: '🐨', s: 'Ko-a-la', g: 'm' },
  { w: 'Krokodil', e: '🐊', s: 'Kro-ko-dil', g: 'n' },
  { w: 'Krone', e: '👑', s: 'Kro-ne', g: 'f' },
  { w: 'Kuchen', e: '🍰', s: 'Ku-chen', g: 'm' },
  { w: 'Kuh', e: '🐮', s: 'Kuh', g: 'f' },
  { w: 'Lama', e: '🦙', s: 'La-ma', g: 'n' },
  { w: 'Löwe', e: '🦁', s: 'Lö-we', g: 'm' },
  { w: 'Mais', e: '🌽', s: 'Mais', g: 'm' },
  { w: 'Marienkäfer', e: '🐞', s: 'Ma-ri-en-kä-fer', g: 'm' },
  { w: 'Maus', e: '🐭', s: 'Maus', g: 'f' },
  { w: 'Melone', e: '🍉', s: 'Me-lo-ne', g: 'f' },
  { w: 'Mond', e: '🌙', s: 'Mond', g: 'm' },
  { w: 'Mund', e: '👄', s: 'Mund', g: 'm' },
  { w: 'Nase', e: '👃', s: 'Na-se', g: 'f' },
  { w: 'Nudeln', e: '🍝', s: 'Nu-deln', g: 'f' },
  { w: 'Nuss', e: '🥜', s: 'Nuss', g: 'f' },
  { w: 'Ohr', e: '👂', s: 'Ohr', g: 'n' },
  { w: 'Oma', e: '👵', s: 'O-ma', g: 'f' },
  { w: 'Opa', e: '👴', s: 'O-pa', g: 'm' },
  { w: 'Orange', e: '🍊', s: 'O-ran-ge', g: 'f' },
  { w: 'Papagei', e: '🦜', s: 'Pa-pa-gei', g: 'm' },
  { w: 'Pilz', e: '🍄', s: 'Pilz', g: 'm' },
  { w: 'Pinguin', e: '🐧', s: 'Pin-gu-in', g: 'm' },
  { w: 'Rakete', e: '🚀', s: 'Ra-ke-te', g: 'f' },
  { w: 'Regenbogen', e: '🌈', s: 'Re-gen-bo-gen', g: 'm' },
  { w: 'Ring', e: '💍', s: 'Ring', g: 'm' },
  { w: 'Rose', e: '🌹', s: 'Ro-se', g: 'f' },
  { w: 'Schal', e: '🧣', s: 'Schal', g: 'm', a: 0 },
  { w: 'Schildkröte', e: '🐢', s: 'Schild-krö-te', g: 'f', a: 0 },
  { w: 'Schmetterling', e: '🦋', s: 'Schmet-ter-ling', g: 'm', a: 0 },
  { w: 'Schnecke', e: '🐌', s: 'Schne-cke', g: 'f', a: 0 },
  { w: 'Schnee', e: '❄️', s: 'Schnee', g: 'm', a: 0 },
  { w: 'Schneemann', e: '⛄', s: 'Schnee-mann', g: 'm', a: 0 },
  { w: 'Schokolade', e: '🍫', s: 'Scho-ko-la-de', g: 'f', a: 0 },
  { w: 'Schuh', e: '👟', s: 'Schuh', g: 'm', a: 0 },
  { w: 'Schwein', e: '🐷', s: 'Schwein', g: 'n', a: 0 },
  { w: 'Socke', e: '🧦', s: 'So-cke', g: 'f' },
  { w: 'Sofa', e: '🛋️', s: 'So-fa', g: 'n' },
  { w: 'Sonne', e: '☀️', s: 'Son-ne', g: 'f' },
  { w: 'Stern', e: '⭐', s: 'Stern', g: 'm', a: 0 },
  { w: 'Tasse', e: '☕', s: 'Tas-se', g: 'f' },
  { w: 'Taube', e: '🕊️', s: 'Tau-be', g: 'f' },
  { w: 'Telefon', e: '☎️', s: 'Te-le-fon', g: 'n' },
  { w: 'Tiger', e: '🐯', s: 'Ti-ger', g: 'm' },
  { w: 'Tomate', e: '🍅', s: 'To-ma-te', g: 'f' },
  { w: 'Torte', e: '🎂', s: 'Tor-te', g: 'f' },
  { w: 'Traube', e: '🍇', s: 'Trau-be', g: 'f' },
  { w: 'Trommel', e: '🥁', s: 'Trom-mel', g: 'f' },
  { w: 'Ufo', e: '🛸', s: 'U-fo', g: 'n' },
  { w: 'Uhr', e: '⏰', s: 'Uhr', g: 'f' },
  { w: 'Vase', e: '🏺', s: 'Va-se', g: 'f', a: 0 },
  { w: 'Vogel', e: '🐦', s: 'Vo-gel', g: 'm' },
  { w: 'Wal', e: '🐳', s: 'Wal', g: 'm' },
  { w: 'Wolke', e: '☁️', s: 'Wol-ke', g: 'f' },
  { w: 'Wurm', e: '🪱', s: 'Wurm', g: 'm' },
  { w: 'Wurst', e: '🌭', s: 'Wurst', g: 'f' },
  { w: 'Zahn', e: '🦷', s: 'Zahn', g: 'm' },
  { w: 'Zebra', e: '🦓', s: 'Ze-bra', g: 'n' },
  { w: 'Zelt', e: '⛺', s: 'Zelt', g: 'n' },
  { w: 'Zitrone', e: '🍋', s: 'Zi-tro-ne', g: 'f' },
  { w: 'Zug', e: '🚂', s: 'Zug', g: 'm' },
];
const W = Object.fromEntries(WORDS.map(x => [x.w, x]));

// Reimgruppen (alle Wörter einer Gruppe reimen sich)
const RHYMES = [
  ['Maus', 'Haus'], ['Hase', 'Nase', 'Vase'], ['Bein', 'Schwein'], ['Rose', 'Hose'], ['Mais', 'Eis'],
  ['Schnee', 'Klee'], ['Zahn', 'Hahn'], ['Wal', 'Schal'], ['Socke', 'Glocke'], ['Kuh', 'Schuh'],
  ['Hund', 'Mund'], ['Taube', 'Traube'],
];

// Lesewörter nach Stufe
const READ_WORDS = {
  1: ['Ei', 'Eis', 'Oma', 'Opa', 'Hut', 'Zug', 'Wal', 'Kuh', 'Ohr', 'Uhr', 'Mais', 'Maus', 'Hund', 'Haus', 'Mond', 'Ball', 'Igel', 'Nase', 'Hase', 'Rose', 'Sofa', 'Lama', 'Ufo', 'Auto', 'Bär', 'Brot', 'Buch', 'Baum', 'Herz', 'Zelt', 'Pilz', 'Ring', 'Dino', 'Ente'],
  2: ['Banane', 'Tomate', 'Rakete', 'Tiger', 'Zebra', 'Katze', 'Sonne', 'Wolke', 'Kerze', 'Krone', 'Kuchen', 'Birne', 'Biene', 'Gurke', 'Löwe', 'Melone', 'Pinguin', 'Giraffe', 'Apfel', 'Fisch', 'Frosch', 'Vogel', 'Elefant', 'Blume'],
};
// Ähnliche Wörter für Stufe 3 (genau hinschauen)
const LOOKALIKE = [['Maus', 'Haus', 'Mais'], ['Hase', 'Nase', 'Hose', 'Rose'], ['Hund', 'Mund', 'Mond'], ['Kuh', 'Schuh', 'Hut'], ['Wal', 'Schal', 'Ball'], ['Bein', 'Schwein', 'Eis'], ['Taube', 'Traube', 'Tasse'], ['Socke', 'Glocke', 'Sofa'], ['Zahn', 'Hahn', 'Huhn'], ['Birne', 'Biene', 'Bär']];

// Wörter bauen nach Stufe
const BUILD_WORDS = {
  1: ['Ei', 'Eis', 'Oma', 'Opa', 'Hut', 'Zug', 'Wal', 'Kuh', 'Ohr', 'Uhr', 'Ufo'],
  2: ['Maus', 'Hund', 'Haus', 'Mond', 'Igel', 'Nase', 'Hase', 'Rose', 'Sofa', 'Lama', 'Auto', 'Brot', 'Baum', 'Zelt', 'Pilz', 'Ring', 'Dino', 'Ente', 'Mais', 'Herz'],
  3: ['Sonne', 'Tiger', 'Zebra', 'Katze', 'Wolke', 'Krone', 'Birne', 'Biene', 'Gurke', 'Banane', 'Tomate', 'Rakete', 'Apfel', 'Melone', 'Vogel'],
};

// Fehlender Selbstlaut: [Wort, Position]
const VOWEL_GAPS = [['Hase', 1], ['Nase', 1], ['Mond', 1], ['Hund', 1], ['Hut', 1], ['Fisch', 1], ['Pilz', 1], ['Ring', 1], ['Wal', 1], ['Zug', 1], ['Rose', 1], ['Sofa', 1], ['Lama', 1], ['Tiger', 1], ['Zebra', 1], ['Herz', 1], ['Zelt', 1], ['Kuh', 1], ['Brot', 2], ['Ball', 1], ['Dino', 1], ['Wurm', 1], ['Rakete', 1], ['Tomate', 1]];

// Schlüsselwörter zu Buchstaben
const LETTER_KEYS = { A: 'Affe', B: 'Ball', C: 'Clown', D: 'Dino', E: 'Elefant', F: 'Fisch', G: 'Giraffe', H: 'Hund', I: 'Igel', J: 'Jacke', K: 'Katze', L: 'Löwe', M: 'Maus', N: 'Nase', O: 'Oma', P: 'Pilz', Q: 'Qualle', R: 'Rakete', S: 'Sonne', T: 'Tiger', U: 'Uhr', V: 'Vogel', W: 'Wal', X: 'Xylofon', Y: 'Yak', Z: 'Zebra' };
const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

// Sätze: Stimmt das?
const FACTS = [
  ['Der Fisch kann schwimmen.', 1, '🐟'], ['Der Elefant ist klein.', 0, '🐘'], ['Die Sonne ist gelb.', 1, '☀️'],
  ['Der Hund kann fliegen.', 0, '🐶'], ['Die Banane ist blau.', 0, '🍌'], ['Der Vogel hat Federn.', 1, '🐦'],
  ['Das Eis ist heiß.', 0, '🍦'], ['Die Maus ist klein.', 1, '🐭'], ['Der Schnee ist weiß.', 1, '❄️'],
  ['Die Kuh gibt Milch.', 1, '🐮'], ['Die Schnecke ist schnell.', 0, '🐌'], ['Der Frosch ist grün.', 1, '🐸'],
  ['Die Katze kann bellen.', 0, '🐱'], ['Der Apfel ist rot.', 1, '🍎'], ['Das Auto hat vier Räder.', 1, '🚗'],
  ['Die Giraffe hat einen kurzen Hals.', 0, '🦒'], ['Der Löwe brüllt laut.', 1, '🦁'], ['Die Biene macht Honig.', 1, '🐝'],
  ['Der Mond scheint in der Nacht.', 1, '🌙'], ['Der Wal lebt im Wald.', 0, '🐳'], ['Der Igel hat Stacheln.', 1, '🦔'],
  ['Die Ente kann Rad fahren.', 0, '🦆'], ['Der Bär schläft im Winter viel.', 1, '🐻'], ['Die Rakete fliegt ins Meer.', 0, '🚀'],
];
// Lückensätze: [Satz mit ___, richtig, [falsch, falsch]]
const GAPS = [
  ['Die Sonne ist ___.', 'gelb', ['nass', 'leise']], ['Der Hund kann ___.', 'bellen', ['fliegen', 'miauen']],
  ['Im Winter ist es ___.', 'kalt', ['heiß', 'grün']], ['Die Kuh frisst ___.', 'Gras', ['Steine', 'Wurst']],
  ['Der Vogel sitzt im ___.', 'Nest', ['Topf', 'Schuh']], ['Ich putze meine ___.', 'Zähne', ['Wolken', 'Sterne']],
  ['Der Fisch schwimmt im ___.', 'Wasser', ['Sand', 'Bett']], ['Nachts scheint der ___.', 'Mond', ['Ball', 'Kuchen']],
  ['Die Biene fliegt zur ___.', 'Blume', ['Schule', 'Tür']], ['Der Ball ist ___.', 'rund', ['eckig', 'traurig']],
  ['Ich schlafe in meinem ___.', 'Bett', ['Teller', 'Baum']], ['Die Maus frisst ___.', 'Käse', ['Nägel', 'Seife']],
  ['Im Sommer ist es ___.', 'warm', ['eisig', 'blau']], ['Ich male mit dem ___.', 'Stift', ['Löffel', 'Kissen']],
];

// Tiere zum Zählen und Rechnen: e, Einzahl, Mehrzahl, Geschlecht
const ANIMALS = [
  { e: '🐞', s: 'Marienkäfer', p: 'Marienkäfer', g: 'm' }, { e: '🐸', s: 'Frosch', p: 'Frösche', g: 'm' },
  { e: '🐟', s: 'Fisch', p: 'Fische', g: 'm' }, { e: '🐥', s: 'Küken', p: 'Küken', g: 'n' },
  { e: '🐰', s: 'Hase', p: 'Hasen', g: 'm' }, { e: '🐝', s: 'Biene', p: 'Bienen', g: 'f' },
  { e: '🦋', s: 'Schmetterling', p: 'Schmetterlinge', g: 'm' }, { e: '🐢', s: 'Schildkröte', p: 'Schildkröten', g: 'f' },
  { e: '🐌', s: 'Schnecke', p: 'Schnecken', g: 'f' }, { e: '🐭', s: 'Maus', p: 'Mäuse', g: 'f' },
  { e: '🐧', s: 'Pinguin', p: 'Pinguine', g: 'm' }, { e: '🦔', s: 'Igel', p: 'Igel', g: 'm' },
  { e: '🐷', s: 'Schwein', p: 'Schweine', g: 'n' }, { e: '🐑', s: 'Schaf', p: 'Schafe', g: 'n' },
  { e: '🦆', s: 'Ente', p: 'Enten', g: 'f' }, { e: '🐦', s: 'Vogel', p: 'Vögel', g: 'm' },
];
const FRUITS = [
  { e: '🍎', s: 'Apfel', p: 'Äpfel', g: 'm' }, { e: '🍐', s: 'Birne', p: 'Birnen', g: 'f' },
  { e: '🍓', s: 'Erdbeere', p: 'Erdbeeren', g: 'f' }, { e: '🍒', s: 'Kirsche', p: 'Kirschen', g: 'f' },
  { e: '🍌', s: 'Banane', p: 'Bananen', g: 'f' }, { e: '🍋', s: 'Zitrone', p: 'Zitronen', g: 'f' },
  { e: '🍊', s: 'Orange', p: 'Orangen', g: 'f' }, { e: '🍑', s: 'Pfirsich', p: 'Pfirsiche', g: 'm' },
  { e: '🥝', s: 'Kiwi', p: 'Kiwis', g: 'f' }, { e: '🍇', s: 'Traube', p: 'Trauben', g: 'f' },
];
// Rechengeschichten: wo die Tiere sind, wie sie dazukommen und weggehen
const STORIES = [
  { e: '🐰', p: 'Hasen', ort: 'Auf der Wiese hoppeln', dazu: 'hoppeln dazu', weg: 'hoppeln weg' },
  { e: '🦆', p: 'Enten', ort: 'Im Teich schwimmen', dazu: 'schwimmen dazu', weg: 'schwimmen weg' },
  { e: '🐦', p: 'Vögel', ort: 'Auf dem Baum sitzen', dazu: 'fliegen dazu', weg: 'fliegen weg' },
  { e: '🐟', p: 'Fische', ort: 'Im Aquarium schwimmen', dazu: 'kommen dazu', weg: 'schwimmen weg' },
  { e: '🐸', p: 'Frösche', ort: 'Am Teich quaken', dazu: 'hüpfen dazu', weg: 'hüpfen weg' },
  { e: '🐑', p: 'Schafe', ort: 'Auf der Weide stehen', dazu: 'kommen dazu', weg: 'gehen in den Stall' },
  { e: '🐝', p: 'Bienen', ort: 'Auf der Blumenwiese summen', dazu: 'summen dazu', weg: 'fliegen weg' },
  { e: '🐧', p: 'Pinguine', ort: 'Auf dem Eis watscheln', dazu: 'rutschen dazu', weg: 'springen ins Wasser' },
  { e: '🐌', p: 'Schnecken', ort: 'Im Garten kriechen', dazu: 'kriechen dazu', weg: 'kriechen weg' },
  { e: '🐞', p: 'Marienkäfer', ort: 'Auf dem Blatt krabbeln', dazu: 'krabbeln dazu', weg: 'fliegen weg' },
  { e: '🐭', p: 'Mäuse', ort: 'In der Scheune flitzen', dazu: 'flitzen dazu', weg: 'flitzen weg' },
  { e: '🐢', p: 'Schildkröten', ort: 'Im Sand liegen', dazu: 'krabbeln dazu', weg: 'krabbeln weg' },
];

// Heimat- und Sachunterricht
const HSU = {
  verkehr: [
    [1, 'Die Fußgänger-Ampel ist rot. Was machst du?', '🛑 Stehen bleiben', ['🏃 Schnell rennen', '🚶 Losgehen'], '🚦'],
    [1, 'Die Ampel wird grün. Was machst du, bevor du gehst?', '👀 Nach links und rechts schauen', ['🙈 Augen zumachen', '📱 Aufs Handy schauen'], '🚦'],
    [1, 'Wo gehst du am sichersten über die Straße?', '🦓 Am Zebrastreifen oder an der Ampel', ['🚗 Zwischen parkenden Autos', '↩️ In einer Kurve']],
    [1, 'Welche Farbe hat das obere Licht der Ampel?', '🔴 Rot', ['🟢 Grün', '🔵 Blau'], '🚦'],
    [1, 'Wo laufen Fußgänger?', '🚶 Auf dem Gehweg', ['🚗 Auf der Fahrbahn', '🚂 Auf den Schienen']],
    [2, 'Wie oft schaust du am Bordstein?', '👀 Links, rechts und noch mal links', ['🙈 Gar nicht', '👆 Nur nach oben']],
    [2, 'Welche Kleidung sieht man im Dunkeln gut?', '🦺 Helle Kleidung mit Leuchtstreifen', ['🖤 Schwarze Kleidung', '🟫 Dunkelbraune Kleidung']],
    [2, 'Wo sitzen Kinder sicher im Auto?', '💺 Angeschnallt im Kindersitz', ['🧍 Stehend zwischen den Sitzen', '🧳 Im Kofferraum']],
    [2, 'Was setzt du beim Radfahren immer auf?', '⛑️ Einen Helm', ['🎩 Einen Zylinder', '👑 Eine Krone'], '🚲'],
    [2, 'Ein Auto hält am Zebrastreifen. Was machst du?', '👋 Blickkontakt mit dem Fahrer, dann gehen', ['🏃 Ohne zu schauen losrennen', '⚽ Mit dem Ball spielen']],
    [3, 'Welche Nummer rufst du bei Feuer oder einem Unfall an?', '📞 112', ['📞 123', '📞 555'], '🚒'],
    [3, 'Was bedeutet dieses Schild?', '🚸 Achtung, hier gehen Kinder!', ['🏎️ Hier darf man rasen', '🅿️ Hier ist ein Parkplatz'], '🚸'],
    [3, 'Die Ampel wird rot, während du schon auf der Straße bist. Was tust du?', '🚶 Zügig weitergehen', ['🛑 Mitten auf der Straße stehen bleiben', '🔙 Zurückrennen']],
    [3, 'Dein Ball rollt auf die Straße. Was machst du?', '✋ Stehen bleiben und einen Erwachsenen holen', ['🏃 Sofort hinterherrennen', '⚽ Auf der Straße weiterspielen'], '⚽'],
    [3, 'Was bedeutet ein rotes, rundes Schild mit weißem Balken?', '⛔ Hier darf man nicht hineinfahren', ['🍦 Hier gibt es Eis', '🏊 Hier ist ein Schwimmbad'], '⛔'],
  ],
  koerper: [
    [1, 'Womit siehst du?', '👁️ Mit den Augen', ['👂 Mit den Ohren', '👃 Mit der Nase']],
    [1, 'Womit hörst du?', '👂 Mit den Ohren', ['👅 Mit der Zunge', '✋ Mit den Händen']],
    [1, 'Womit riechst du?', '👃 Mit der Nase', ['👁️ Mit den Augen', '🦶 Mit den Füßen']],
    [1, 'Womit schmeckst du?', '👅 Mit der Zunge', ['👂 Mit den Ohren', '🦵 Mit dem Bein']],
    [1, 'Womit fühlst du, ob etwas weich ist?', '✋ Mit der Haut, zum Beispiel an den Fingern', ['👁️ Mit den Augen', '👂 Mit den Ohren']],
    [2, 'Wie viele Sinne hat der Mensch?', '5️⃣ Fünf', ['3️⃣ Drei', '🔟 Zehn']],
    [2, 'Wie viele Finger hast du an einer Hand?', '🖐️ Fünf', ['Vier', 'Sechs']],
    [2, 'Wie heißt dieser Körperteil?', '🦶 Fuß', ['✋ Hand', '👂 Ohr'], '🦶'],
    [2, 'Wie heißt dieser Körperteil?', '🦵 Bein', ['💪 Arm', '👃 Nase'], '🦵'],
    [2, 'Wie heißt dieser Körperteil?', '💪 Arm', ['🦶 Fuß', '👅 Zunge'], '💪'],
    [3, 'Wo ist dein Ellenbogen?', '💪 In der Mitte vom Arm', ['🦵 Am Bein', '🗣️ Am Kopf']],
    [3, 'Wo ist dein Knie?', '🦵 In der Mitte vom Bein', ['💪 Am Arm', '👂 Am Ohr']],
    [3, 'Was schützt deine Augen vor greller Sonne?', '🕶️ Eine Sonnenbrille', ['🧤 Handschuhe', '🧣 Ein Schal']],
    [3, 'Wann putzt du die Zähne?', '🪥 Morgens und abends', ['📅 Einmal in der Woche', '🚫 Nie']],
    [3, 'Was tust du vor dem Essen?', '🧼 Hände waschen', ['🎮 Spielen', '😴 Schlafen']],
    [3, 'Was brauchst du, damit du gesund und fit bleibst?', '🛌 Genug Schlaf und Bewegung', ['📺 Viel Fernsehen', '🍬 Viele Süßigkeiten']],
  ],
  essen: [
    [1, 'Was ist gesund?', '🍎 Apfel', ['🍭 Lutscher', '🍟 Pommes']],
    [1, 'Was ist am besten gegen Durst?', '💧 Wasser', ['🥤 Limo', '🧋 Milchshake']],
    [1, 'Was ist gesund?', '🥕 Karotte', ['🍩 Donut', '🍬 Bonbon']],
    [1, 'Was ist gesund?', '🥦 Brokkoli', ['🍫 Schokolade', '🎂 Torte']],
    [1, 'Was ist gesund?', '🍌 Banane', ['🍪 Keks', '🍦 Eis']],
    [2, 'Was ist ein gesundes Pausenbrot?', '🥪 Vollkornbrot mit Gurke', ['🍰 Ein Stück Kuchen', '🍬 Eine Tüte Gummibärchen']],
    [2, 'Wovon darfst du am meisten essen und trinken?', '💧 Wasser, Obst und Gemüse', ['🍬 Süßigkeiten', '🍟 Pommes und Chips']],
    [2, 'Was ist schlecht für die Zähne?', '🍬 Viele Süßigkeiten', ['🥕 Karotten', '💧 Wasser']],
    [2, 'Was isst du am besten zum Frühstück?', '🥣 Müsli mit Obst', ['🍭 Lutscher', '🍟 Pommes']],
    [3, 'Woraus wird Käse gemacht?', '🥛 Aus Milch', ['🌾 Aus Getreide', '🍎 Aus Äpfeln'], '🧀'],
    [3, 'Woraus wird Brot gebacken?', '🌾 Aus Mehl vom Getreide', ['🥛 Aus Milch', '🍓 Aus Erdbeeren'], '🍞'],
    [3, 'Wer legt die Eier, die wir essen?', '🐔 Das Huhn', ['🐄 Die Kuh', '🐷 Das Schwein'], '🥚'],
    [3, 'Was bekommen wir von der Kuh?', '🥛 Milch', ['🥚 Eier', '🍯 Honig'], '🐄'],
    [3, 'Wer macht den Honig?', '🐝 Die Biene', ['🦋 Der Schmetterling', '🐞 Der Marienkäfer'], '🍯'],
    [3, 'Woraus werden Pommes gemacht?', '🥔 Aus Kartoffeln', ['🍎 Aus Äpfeln', '🌽 Aus Mais'], '🍟'],
  ],
  gefuehle: [
    [1, 'Wie fühlt sich das Kind?', '😄 Fröhlich', ['😢 Traurig', '😠 Wütend'], '😄'],
    [1, 'Wie fühlt sich das Kind?', '😢 Traurig', ['😄 Fröhlich', '😴 Müde'], '😢'],
    [1, 'Wie fühlt sich das Kind?', '😠 Wütend', ['😄 Fröhlich', '😢 Traurig'], '😠'],
    [1, 'Wie fühlt sich das Kind?', '😨 Ängstlich', ['😄 Fröhlich', '😠 Wütend'], '😨'],
    [1, 'Wie fühlt sich das Kind?', '😴 Müde', ['😠 Wütend', '😄 Fröhlich'], '😴'],
    [2, 'Ein Kind weint auf dem Pausenhof. Was machst du?', '🤗 Ich frage, was los ist, und tröste es', ['😂 Ich lache es aus', '🙈 Ich schaue weg']],
    [2, 'Du möchtest etwas sagen, aber die Lehrerin spricht. Was tust du?', '✋ Ich melde mich und warte', ['📢 Ich rufe laut dazwischen', '🪑 Ich stehe auf und gehe']],
    [2, 'Ein Kind hat keinen Stift. Was machst du?', '✏️ Ich leihe ihm meinen', ['😝 Ich lache es aus', '🗑️ Ich werfe seinen Block weg']],
    [2, 'Was sagst du, wenn dir jemand hilft?', '🙏 Danke!', ['🙄 Na und?', '🤐 Gar nichts']],
    [3, 'Du hast aus Versehen den Turm von einem Kind umgeworfen. Was tust du?', '🙇 Mich entschuldigen und beim Aufbauen helfen', ['🏃 Schnell weglaufen', '😂 Lachen']],
    [3, 'Zwei Kinder wollen das gleiche Spielzeug. Was ist eine gute Idee?', '⏳ Abwechseln oder zusammen spielen', ['💥 Darum raufen', '😭 Laut schreien']],
    [3, 'Ein fremder Erwachsener will dich im Auto mitnehmen. Was tust du?', '🙅 Nein sagen und weggehen', ['🚗 Einsteigen', '🍬 Süßigkeiten annehmen']],
    [3, 'Was hilft, wenn du sehr wütend bist?', '😮‍💨 Tief durchatmen und bis zehn zählen', ['👊 Jemanden hauen', '🗑️ Etwas kaputt machen']],
  ],
  jahreszeiten: [
    [1, 'Welche Jahreszeit ist das?', '❄️ Winter', ['🌷 Frühling', '☀️ Sommer'], '⛄'],
    [1, 'Welche Jahreszeit ist das?', '🍂 Herbst', ['❄️ Winter', '🌷 Frühling'], '🍁'],
    [1, 'Welche Jahreszeit ist das?', '🌷 Frühling', ['🍂 Herbst', '❄️ Winter'], '🌷'],
    [1, 'Welche Jahreszeit ist das?', '☀️ Sommer', ['❄️ Winter', '🍂 Herbst'], '🏖️'],
    [1, 'Was ziehst du an, wenn es schneit?', '🧤 Mütze, Schal und Handschuhe', ['🩳 Kurze Hose', '👙 Badeanzug'], '❄️'],
    [1, 'Was brauchst du, wenn es regnet?', '☂️ Regenschirm und Gummistiefel', ['🕶️ Sonnenbrille', '🩴 Badelatschen'], '🌧️'],
    [2, 'Wie viele Jahreszeiten gibt es?', '4️⃣ Vier', ['2️⃣ Zwei', '🔟 Zehn']],
    [2, 'In welcher Jahreszeit fallen die bunten Blätter von den Bäumen?', '🍂 Im Herbst', ['🌷 Im Frühling', '☀️ Im Sommer']],
    [2, 'In welcher Jahreszeit blühen die ersten Blumen?', '🌷 Im Frühling', ['🍂 Im Herbst', '❄️ Im Winter']],
    [2, 'In welcher Jahreszeit ist Weihnachten?', '❄️ Im Winter', ['☀️ Im Sommer', '🌷 Im Frühling'], '🎄'],
    [2, 'Was ist das für ein Wetter?', '⛈️ Gewitter', ['☀️ Sonnenschein', '❄️ Schnee'], '⛈️'],
    [3, 'Welche Jahreszeit kommt nach dem Winter?', '🌷 Frühling', ['☀️ Sommer', '🍂 Herbst']],
    [3, 'Welche Jahreszeit kommt nach dem Sommer?', '🍂 Herbst', ['🌷 Frühling', '❄️ Winter']],
    [3, 'Was machst du bei einem Gewitter?', '🏠 Ins Haus gehen', ['🌳 Unter einen Baum stellen', '🏊 Schwimmen gehen'], '⛈️'],
    [3, 'Wann ist es draußen am wärmsten?', '☀️ Im Sommer', ['❄️ Im Winter', '🍂 Im Herbst']],
    [3, 'Was misst ein Thermometer?', '🌡️ Wie warm oder kalt es ist', ['⏰ Wie spät es ist', '📏 Wie lang etwas ist'], '🌡️'],
  ],
  heimat: [
    [1, 'Welche Farben hat die Fahne von Bayern?', '🔷 Weiß und Blau', ['🟥 Rot und Gelb', '🟩 Grün und Schwarz']],
    [1, 'Wie heißt die Hauptstadt von Bayern?', '🏙️ München', ['Berlin', 'Hamburg']],
    [1, 'In welchem Land liegt Bayern?', 'Deutschland', ['Italien', 'Frankreich']],
    [2, 'Wie heißt das bayerische Gebäck mit dem Knoten?', '🥨 Breze', ['🥐 Croissant', '🧁 Muffin'], '🥨'],
    [2, 'Welches Tier ist auf dem Wappen von Bayern?', '🦁 Ein Löwe', ['🐘 Ein Elefant', '🐧 Ein Pinguin']],
    [2, 'Wie heißt der höchste Berg Deutschlands? Er steht in Bayern.', '🏔️ Die Zugspitze', ['Der Brocken', 'Der Feldberg'], '🏔️'],
    [3, 'Wie heißt der große Fluss, der durch Bayern fließt?', '🌊 Die Donau', ['Der Nil', 'Der Amazonas']],
    [3, 'Wie heißen die hohen Berge im Süden von Bayern?', '🏔️ Die Alpen', ['Die Anden', 'Die Pyrenäen']],
    [3, 'Wie heißt das berühmte Märchenschloss in Bayern?', '🏰 Schloss Neuschwanstein', ['Schloss Versailles', 'Der Eiffelturm'], '🏰'],
    [3, 'Wie heißt das große Volksfest in München?', '🎡 Das Oktoberfest', ['Der Karneval in Rio', 'Das Halloween-Fest'], '🎡'],
  ],
  zeit: [
    [1, 'Was machst du am Morgen?', '🌅 Aufstehen und frühstücken', ['🌙 Schlafen gehen', '🦉 Sterne anschauen']],
    [1, 'Wann schläfst du?', '🌙 In der Nacht', ['☀️ Am Mittag', '🌅 Am Morgen']],
    [1, 'Wann gehst du in die Schule?', '🌅 Am Vormittag', ['🌙 In der Nacht', '🌆 Am späten Abend']],
    [1, 'Wann ist es draußen dunkel?', '🌙 In der Nacht', ['☀️ Am Mittag', '🌅 Am Morgen']],
    [2, 'Wie viele Tage hat eine Woche?', '7️⃣ Sieben', ['5️⃣ Fünf', '🔟 Zehn']],
    [2, 'Welche Tage sind Wochenende?', '🎉 Samstag und Sonntag', ['Montag und Dienstag', 'Mittwoch und Donnerstag']],
    [3, 'Heute ist Mittwoch. Welcher Tag war gestern?', 'Dienstag', ['Donnerstag', 'Freitag']],
    [3, 'Heute ist Freitag. Welcher Tag ist morgen?', 'Samstag', ['Donnerstag', 'Montag']],
    [3, 'Wie viele Monate hat ein Jahr?', '1️⃣2️⃣ Zwölf', ['7️⃣ Sieben', '4️⃣ Vier']],
    [3, 'Welcher Monat ist der erste im Jahr?', 'Januar', ['Dezember', 'Mai']],
  ],
};
const WEEKDAYS = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];
const DAYTIMES = [['🌅', 'Aufstehen'], ['🥣', 'Frühstücken'], ['🏫', 'Schule'], ['🍝', 'Mittagessen'], ['⚽', 'Spielen'], ['🍞', 'Abendessen'], ['🛁', 'Baden'], ['🛌', 'Schlafen']];
const SEASONS = [['🌷', 'Frühling'], ['☀️', 'Sommer'], ['🍂', 'Herbst'], ['❄️', 'Winter']];

// Tierkinder: [Tier, Bild, Kind, Papa]
const BABIES = [
  ['Kuh', '🐮', 'Kalb', 'Stier', 1], ['Huhn', '🐔', 'Küken', 'Hahn', 1], ['Hund', '🐶', 'Welpe', '', 1],
  ['Katze', '🐱', 'Kätzchen', 'Kater', 1], ['Schaf', '🐑', 'Lamm', 'Widder', 1], ['Pferd', '🐴', 'Fohlen', 'Hengst', 2],
  ['Schwein', '🐷', 'Ferkel', 'Eber', 2], ['Ziege', '🐐', 'Zicklein', 'Bock', 2], ['Reh', '🦌', 'Kitz', 'Rehbock', 2],
  ['Frosch', '🐸', 'Kaulquappe', '', 3], ['Schmetterling', '🦋', 'Raupe', '', 3],
];
// Wo leben die Tiere?
const HABITATS = {
  'Bauernhof': { e: '🚜', a: [['Kuh', '🐮'], ['Schwein', '🐷'], ['Huhn', '🐔'], ['Pferd', '🐴'], ['Schaf', '🐑'], ['Ziege', '🐐']] },
  'Wald': { e: '🌲', a: [['Fuchs', '🦊'], ['Reh', '🦌'], ['Eichhörnchen', '🐿️'], ['Igel', '🦔'], ['Wildschwein', '🐗'], ['Eule', '🦉']] },
  'Wasser': { e: '🌊', a: [['Fisch', '🐟'], ['Wal', '🐳'], ['Delfin', '🐬'], ['Krake', '🐙'], ['Krebs', '🦀'], ['Seepferdchen', '🐠']] },
  'Zuhause': { e: '🏠', a: [['Hund', '🐶'], ['Katze', '🐱'], ['Hamster', '🐹'], ['Wellensittich', '🦜'], ['Hase', '🐰']] },
};
const HABITAT_EXTRA = [
  [3, 'Was macht der Igel im Winter?', '😴 Er hält Winterschlaf', ['⛷️ Er fährt Ski', '🏊 Er geht schwimmen'], '🦔'],
  [3, 'Was frisst der Igel gerne?', '🐛 Käfer, Würmer und Schnecken', ['🍫 Schokolade', '🍕 Pizza'], '🦔'],
  [3, 'Was sammelt das Eichhörnchen im Herbst?', '🌰 Nüsse und Samen', ['🪨 Steine', '🍬 Bonbons'], '🐿️'],
  [3, 'Wohin fliegen viele Vögel im Herbst?', '☀️ In den warmen Süden', ['🧊 An den Nordpol', '🌙 Zum Mond'], '🐦'],
  [3, 'Wo schläft der Igel im Winter?', '🍂 In einem Laubhaufen', ['🌊 Im Wasser', '🌳 Ganz oben im Baum'], '🦔'],
  [3, 'Wann ist die Eule wach und geht auf Jagd?', '🌙 In der Nacht', ['☀️ Am Mittag', '🌅 Am Morgen'], '🦉'],
  [3, 'Wie atmet der Fisch unter Wasser?', '🐟 Mit Kiemen', ['👃 Mit der Nase', '🫁 Er hält die Luft an'], '🐟'],
];
// Obst und Gemüse
const OBST = [['Apfel', '🍎'], ['Birne', '🍐'], ['Kirsche', '🍒'], ['Erdbeere', '🍓'], ['Banane', '🍌'], ['Traube', '🍇'], ['Zitrone', '🍋'], ['Orange', '🍊'], ['Kiwi', '🥝'], ['Pfirsich', '🍑'], ['Ananas', '🍍'], ['Melone', '🍉']];
const GEMUESE = [['Karotte', '🥕'], ['Gurke', '🥒'], ['Brokkoli', '🥦'], ['Kartoffel', '🥔'], ['Mais', '🌽'], ['Paprika', '🫑'], ['Salat', '🥬'], ['Zwiebel', '🧅'], ['Knoblauch', '🧄'], ['Aubergine', '🍆']];
const UNTER_ERDE = ['Karotte', 'Kartoffel', 'Zwiebel', 'Knoblauch'];
const AM_BAUM = ['Apfel', 'Birne', 'Kirsche', 'Pfirsich', 'Zitrone', 'Orange'];
// Müll trennen
const BINS = { bio: '🟫 Biotonne', papier: '🟦 Papiertonne', gelb: '🟨 Gelbe Tonne', glas: '🟩 Glascontainer', rest: '⬛ Restmüll' };
const TRASH = [
  ['die Bananenschale', '🍌', 'bio', 1], ['den Apfelrest', '🍎', 'bio', 1], ['die Eierschale', '🥚', 'bio', 2], ['das Herbstlaub', '🍂', 'bio', 2],
  ['die Zeitung', '📰', 'papier', 1], ['den Karton', '📦', 'papier', 1], ['den Briefumschlag', '✉️', 'papier', 2],
  ['die Konservendose', '🥫', 'gelb', 2], ['den Saftkarton', '🧃', 'gelb', 2], ['die Shampooflasche', '🧴', 'gelb', 2],
  ['die leere Glasflasche', '🍾', 'glas', 1], ['das leere Marmeladenglas', '🍯', 'glas', 2],
  ['den alten Schwamm', '🧽', 'rest', 3], ['das benutzte Pflaster', '🩹', 'rest', 3], ['die alte Zahnbürste', '🪥', 'rest', 3],
];

// Zoo: Tiere, die man mit Münzen (c) oder Kristallen (k) kaufen kann.
// p = Mehrzahl, f = Futter, das das Tier mag, w = 1 lebt im Wasser, w = 2 mag Land und Wasser, s = Größe
const ZOO = [
  { id: 'hase', e: '🐰', n: 'Hase', p: 'Hasen', c: 10, f: ['gemuese', 'blaetter'], s: 34 },
  { id: 'kueken', e: '🐥', n: 'Küken', p: 'Küken', c: 10, f: ['koerner', 'insekten'], s: 30 },
  { id: 'frosch', e: '🐸', n: 'Frosch', p: 'Frösche', c: 15, f: ['insekten'], w: 2, s: 30 },
  { id: 'schildkroete', e: '🐢', n: 'Schildkröte', p: 'Schildkröten', c: 15, f: ['gemuese', 'blaetter', 'obst'], w: 2, s: 34 },
  { id: 'igel', e: '🦔', n: 'Igel', p: 'Igel', c: 20, f: ['insekten'], s: 32 },
  { id: 'pinguin', e: '🐧', n: 'Pinguin', p: 'Pinguine', c: 20, f: ['fisch'], w: 2, s: 38 },
  { id: 'fuchs', e: '🦊', n: 'Fuchs', p: 'Füchse', c: 25, f: ['fleisch', 'insekten', 'obst'], s: 40 },
  { id: 'papagei', e: '🦜', n: 'Papagei', p: 'Papageien', c: 25, f: ['obst', 'koerner'], s: 36 },
  { id: 'flamingo', e: '🦩', n: 'Flamingo', p: 'Flamingos', c: 25, f: ['fisch'], w: 2, s: 44 },
  { id: 'koala', e: '🐨', n: 'Koala', p: 'Koalas', c: 30, f: ['blaetter'], s: 38 },
  { id: 'panda', e: '🐼', n: 'Panda', p: 'Pandas', c: 30, f: ['blaetter'], s: 44 },
  { id: 'kaenguru', e: '🦘', n: 'Känguru', p: 'Kängurus', c: 30, f: ['blaetter'], s: 46 },
  { id: 'affe', e: '🐒', n: 'Affe', p: 'Affen', c: 30, f: ['obst', 'insekten'], s: 40 },
  { id: 'krake', e: '🐙', n: 'Krake', p: 'Kraken', c: 30, f: ['fisch'], w: 1, s: 38 },
  { id: 'zebra', e: '🦓', n: 'Zebra', p: 'Zebras', c: 35, f: ['blaetter'], s: 50 },
  { id: 'giraffe', e: '🦒', n: 'Giraffe', p: 'Giraffen', c: 35, f: ['blaetter'], s: 60 },
  { id: 'krokodil', e: '🐊', n: 'Krokodil', p: 'Krokodile', c: 40, f: ['fleisch', 'fisch'], w: 2, s: 50 },
  { id: 'nilpferd', e: '🦛', n: 'Nilpferd', p: 'Nilpferde', c: 40, f: ['blaetter'], w: 2, s: 54 },
  { id: 'elefant', e: '🐘', n: 'Elefant', p: 'Elefanten', c: 40, f: ['blaetter', 'obst', 'gemuese'], s: 62 },
  { id: 'tiger', e: '🐯', n: 'Tiger', p: 'Tiger', c: 45, f: ['fleisch'], s: 46 },
  { id: 'loewe', e: '🦁', n: 'Löwe', p: 'Löwen', c: 45, f: ['fleisch'], s: 48 },
  { id: 'delfin', e: '🐬', n: 'Delfin', p: 'Delfine', c: 50, f: ['fisch'], w: 1, s: 44 },
  { id: 'wal', e: '🐳', n: 'Wal', p: 'Wale', c: 50, f: ['fisch'], w: 1, s: 50 },
  { id: 'pfau', e: '🦚', n: 'Pfau', p: 'Pfaue', k: 2, f: ['koerner', 'insekten'], s: 48 },
  { id: 'dino', e: '🦖', n: 'Dino', p: 'Dinos', k: 3, f: ['fleisch'], s: 58 },
  { id: 'einhorn', e: '🦄', n: 'Einhorn', p: 'Einhörner', k: 4, f: ['obst', 'gemuese'], s: 50 },
  { id: 'drache', e: '🐉', n: 'Drache', p: 'Drachen', k: 5, f: ['fleisch', 'fisch'], s: 58 },
];
// Futter: Preis in Münzen
const FOODS = [
  { id: 'gemuese', e: '🥕', n: 'Gemüse', c: 2 }, { id: 'blaetter', e: '🌿', n: 'Blätter und Heu', c: 2 }, { id: 'obst', e: '🍎', n: 'Obst', c: 2 },
  { id: 'koerner', e: '🌾', n: 'Körner', c: 2 }, { id: 'insekten', e: '🐛', n: 'Insekten', c: 3 }, { id: 'fisch', e: '🐟', n: 'Fisch', c: 3 }, { id: 'fleisch', e: '🍖', n: 'Fleisch', c: 4 },
];
// Gegenstände für den Zoo; a = was die Tiere damit machen
const ZOO_ITEMS = [
  { id: 'ball', e: '⚽', n: 'Spielball', c: 15, a: 'ball', s: 30 },
  { id: 'teddy', e: '🧸', n: 'Kuscheltier', c: 20, a: 'cuddle', s: 34 },
  { id: 'huette', e: '🛖', n: 'Hundehütte', c: 30, a: 'sleep', s: 56 },
  { id: 'baum', e: '🌳', n: 'Kletterbaum', c: 35, a: 'climb', s: 84 },
  { id: 'napf', e: '🥣', n: 'Futternapf', c: 10, a: 'eat', s: 30 },
  { id: 'blumen', e: '🌻', n: 'Blumenbeet', c: 10, a: 'smell', s: 34 },
  { id: 'stamm', e: '🪵', n: 'Baumstamm', c: 12, a: 'sit', s: 40 },
  { id: 'zelt', e: '⛺', n: 'Schlafzelt', c: 25, a: 'sleep', s: 54 },
  { id: 'brunnen', e: '⛲', n: 'Brunnen', c: 40, a: 'drink', s: 58 },
  { id: 'ballons', e: '🎈', n: 'Luftballons', c: 12, a: 'smell', s: 34 },
  { id: 'karussell', e: '🎠', n: 'Karussell', c: 50, a: 'ride', s: 60 },
  { id: 'burg', e: '🏰', n: 'Spielburg', c: 60, a: 'sleep', s: 70 },
];
const BUDDIES = [
  { id: 'fuchs', e: '🦊', n: 'Fuchs Finn' }, { id: 'baer', e: '🐻', n: 'Bär Bruno' }, { id: 'hase', e: '🐰', n: 'Hase Hoppel' },
  { id: 'panda', e: '🐼', n: 'Panda Pia' }, { id: 'loewe', e: '🦁', n: 'Löwe Leo' }, { id: 'eule', e: '🦉', n: 'Eule Emma' },
];
const PRAISE = ['Super!', 'Toll gemacht!', 'Klasse!', 'Spitze!', 'Prima!', 'Richtig!', 'Sehr gut!', 'Wunderbar!', 'Genau!', 'Stark!'];
const RETRY = ['Fast! Versuch es noch einmal.', 'Noch nicht ganz. Probier es nochmal!', 'Hmm, schau noch mal genau hin.'];
