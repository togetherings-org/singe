/* ==========================================================================
   MAP SETTINGS: Continents   (hand-edited; the shapes are made by tools/globe.py: maps/continents/shapes.js)
   --------------------------------------------------------------------------
   A GLOBE MAP: drawn on a globe that turns (js/globe.js). Its shapes are 15 PIECES of land (AFR Africa without
   Madagascar, MAD Madagascar, EUR Europe, ASIA the rest of Asia, IND the Indian subcontinent, ARA Arabia, SEA Southeast
   Asia, NAM the rest of North America, CAM Central America, CAR the Caribbean, GRL Greenland, SAM South America, AUS
   Oceania without Zealandia, ZEA Zealandia, ANT Antarctica; tools/globe.py says where each line runs).
   Settings of a globe map:
     learn_first    true: until the map has been played, its menu card has only Play, which opens the Learn page
     default_model  the model Play starts before any has been played
     rotate         [longitude, latitude] turned to the middle when the globe first shows (both negative: [-30, -20]
                    shows 30 deg E, 20 deg N)
     pass_accuracy  { regions: 100 }: every model counts towards the same board ("continents"), so the map is done
                    once any model is played with no mistakes (the owner's choice, 2026-11-30)
     learn          the Learn page's words: heading, intro, headings of the three parts of each text (a, b, c),
                    lanes (the slider's labels: col and lane like a model's), others_title and others (the ideas
                    that are not included, in a box that opens)
     groups         every place a model can have: its colour on the Learn page, and its three texts (a: the land,
                    b: the people, c: why some count it and some don't)
     models         the ways of counting, in the order of the slider:
                      id, label (in its circle), lane (0 the middle, 1 above, 2 below), col (its place from the
                      left), from (the circles a line joins it to), title, short (in "Play: ..."), add (the heading of
                      its step), a, b, c (its step's texts; a step that adds a place shows that place's texts), focus
                      (the place it adds: chosen on the Learn page), board (its scores; this map: one board), and
                      m: { piece: the place it belongs to } ('' = drawn grey, not asked about)
   Translations: maps/continents/lang/<code>.json ("regions" for the places, "models", "learn").
   ========================================================================== */
(function () {
  // The seven continents, and each model as changes to them.
  var SEVEN = { AFR: 'Africa', MAD: 'Africa', EUR: 'Europe', ASIA: 'Asia', IND: 'Asia', ARA: 'Asia', SEA: 'Asia',
                NAM: 'North America', CAM: 'North America', CAR: 'North America', GRL: 'North America',
                SAM: 'South America', AUS: 'Oceania', ZEA: 'Oceania', ANT: 'Antarctica' };
  function model(changes) {
    var m = {}, k;
    for (k in SEVEN) m[k] = SEVEN[k];
    for (var i = 0; i < arguments.length; i++) for (k in arguments[i]) m[k] = arguments[i][k];
    return m;
  }
  var AMERICA = { NAM: 'America', CAM: 'America', CAR: 'America', GRL: 'America', SAM: 'America' };
  var EURASIA = { EUR: 'Eurasia', ASIA: 'Eurasia', IND: 'Eurasia', ARA: 'Eurasia', SEA: 'Eurasia' };
  var AFRO_EURASIA = { AFR: 'Afro-Eurasia', MAD: 'Afro-Eurasia', EUR: 'Afro-Eurasia', ASIA: 'Afro-Eurasia',
                       IND: 'Afro-Eurasia', ARA: 'Afro-Eurasia', SEA: 'Afro-Eurasia' };
  var SUBS = [['IND', 'Indian subcontinent', 'one subcontinent'], ['ARA', 'Arabia', 'two subcontinents'],
              ['SEA', 'Southeast Asia', 'three subcontinents'], ['CAM', 'Central America', 'four subcontinents'],
              ['CAR', 'Caribbean', 'five subcontinents'], ['GRL', 'Greenland', 'six subcontinents'],
              ['MAD', 'Madagascar', 'seven subcontinents']];

  var models = [
    { id: '4', label: '4', lane: 0, col: 0, title: 'Four continents', short: 'four continents',
      add: 'Land you can walk across', m: model(AFRO_EURASIA, AMERICA),
      a: 'Africa, Europe, and Asia touch at Suez, and North and South America at Panama: four blocks of land, with Oceania and Antarctica.',
      b: 'Count this way and each continent is land you could, in theory, cross on foot.',
      c: 'Few schools teach it. Most split land that people see as different, even where it touches.' },
    { id: '5e', label: '5', lane: 1, col: 1, from: ['4'], title: 'Five continents, with Eurasia', short: 'five continents (Eurasia)',
      add: 'New: Africa', focus: 'Africa', m: model(EURASIA, AMERICA),
      a: 'Africa sits on its own plate. Only the narrow land at Suez joins it to Asia, and a canal cuts through that now.',
      b: 'The Sahara and the Mediterranean Sea have long set Africa apart in trade, languages, and history.',
      c: 'Nobody argues that Africa is not a continent. The question is only where to split next.' },
    { id: '6e', label: '6', lane: 1, col: 2, from: ['5e'], title: 'Six continents, with Eurasia', short: 'six continents (Eurasia)',
      add: 'New: North and South America', m: model(EURASIA),
      a: 'The two Americas were apart for millions of years: Panama joined them only about 3 million years ago.',
      b: 'Taught this way in Russia and some other countries of eastern Europe.',
      c: 'Europe and Asia stay one, because no sea or plate edge divides them.' },
    { id: '5o', label: '5', lane: 2, col: 1, from: ['4'], title: 'Five continents, the Olympic way', short: 'five continents (Olympic)',
      add: 'New: Europe and Asia', m: model(AMERICA, { ANT: '' }),
      a: 'No sea divides Europe from Asia. People drew the line, along the Ural Mountains, the Caspian Sea, and the Caucasus.',
      b: 'Europe is split from Asia by history and culture, not by the land. The five Olympic rings stand for the five continents where people live.',
      c: 'Antarctica is left out (grey on the globe) because nobody lives there for good.' },
    { id: '6o', label: '6', lane: 2, col: 2, from: ['5o'], title: 'Six continents, with one America', short: 'six continents (one America)',
      add: 'New: Antarctica', focus: 'Antarctica', m: model(AMERICA),
      a: 'Antarctica is clearly a continent: land under a thick sheet of ice, on its own plate.',
      b: 'Taught this way in much of Latin America and southern Europe.',
      c: 'America stays one continent, joined at Panama.' },
    { id: '7', label: '7', lane: 0, col: 3, from: ['6e', '6o'], title: 'Seven continents', short: 'seven continents',
      add: 'Both paths meet', m: model(),
      a: 'Africa, Antarctica, Asia, Europe, North America, Oceania, and South America.',
      b: 'The model taught in English-speaking countries, China, India, and many others. Oceania is sometimes just called Australia, mostly in older books; Oceania is more common today.',
      c: 'It mixes both reasons for a line: the Americas are split by the land, Europe and Asia by history and culture.' },
    { id: '8', label: '8', lane: 0, col: 4, from: ['7'], title: 'Eight continents', short: 'eight continents',
      add: 'New: Zealandia', focus: 'Zealandia', m: model({ ZEA: 'Zealandia' }) }
  ];
  var subs = { ZEA: 'Zealandia' };
  SUBS.forEach(function (s, k) {
    subs[s[0]] = s[1];
    models.push({ id: String(9 + k), label: '+' + (k + 1), lane: 0, col: 5 + k, from: [models[models.length - 1].id],
                  title: 'Eight continents and ' + s[2], short: 'eight continents and ' + s[2],
                  add: 'New: ' + s[1], focus: s[1], m: model(subs) });
  });

  (window.GeoMapSettings = window.GeoMapSettings || []).push({
    id: 'continents',
    name: 'Continents',
    blurb: 'Seven continents, or six, or eight? Learn the ways of counting them, then find them on the globe.',
    credit: 'Land: Natural Earth (public domain, naturalearthdata.com), drawn on a globe with d3-geo. The lines between the continents are SINGE\'s own choice: the Ural Mountains and River, the Caspian Sea and the Caucasus, the Suez Canal, the border of Panama and Colombia, and the Lydekker line between Asia and Oceania.',
    learn_first: true,
    default_model: '7',
    finish: { any: ['7', '6e', '6o'] },   // (Globe basics: seven continents, or either six, finishes this map)
    rotate: [-30, -20],
    pass_accuracy: { regions: 100 },
    skip: true,
    learn: {
      heading: 'Choose the continents',
      intro: 'Nobody agrees on one list of continents, so different countries teach different numbers. Seven and six are the most common. Choose the model you want to learn and play.',
      headings: { a: 'The land', b: 'The people', c: 'Why some count it and some don\'t' },
      lanes: [{ text: 'Eurasia', col: 1.5, lane: 1 }, { text: 'Europe and Asia', col: 1.5, lane: 2 }, { text: 'Subcontinents', col: 8, lane: 1 }],
      others_title: 'Other ideas for continents, and why they are not here',
      others: [
        { name: 'The Arctic', text: 'Not a continent: there is no land under the North Pole, only the Arctic Ocean, covered by floating sea ice. The lands around it belong to North America, Europe, and Asia.' },
        { name: 'The Horn of Africa (Somali Plate)', text: 'East Africa is slowly pulling apart along the East African Rift, and in millions of years the Horn may become its own landmass. Today it is still joined to Africa, the rift runs through the middle of countries, and people on both sides share their history.' },
        { name: 'Baja California', text: 'It rides on the Pacific Plate and is moving away from mainland Mexico, which opened the Gulf of California. It is a small peninsula, and its people are Mexican.' },
        { name: 'Eastern Siberia', text: 'Some geologists put it on the North American Plate, or on a small Okhotsk Plate. No sea or clear edge divides it from the rest of Asia, few people live there, and it is part of Russia.' }
      ]
    },
    groups: {
      'Afro-Eurasia': { colour: '#c9a227', centre: [45, 25],
        a: 'Africa, Europe, and Asia as one block of land, joined at Suez: the biggest landmass on Earth.',
        b: 'More than eight in ten of the world\'s people live here.',
        c: 'Geographers use the name for the land as a whole, but few schools count it as one continent.' },
      'Eurasia': { colour: '#d9822b', centre: [80, 45],
        a: 'Europe and Asia are one block of land: no sea divides them. Most of it is on the Eurasian Plate.',
        b: 'About two in three of the world\'s people live here.',
        c: 'Counted as one continent in Russia and some other countries. Most split it into Europe and Asia, for their history and culture.' },
      'Africa': { colour: '#d4b13f', centre: [20, 2],
        a: 'Most of it sits on the African Plate, with the Somali Plate in the east. The Sahara, the largest hot desert in the world, covers much of the north.',
        b: 'About 1.5 billion people in 54 countries, speaking more than 2,000 languages.',
        c: 'Every model counts Africa as a continent; only the four-continent model joins it to Europe and Asia.' },
      'Europe': { colour: '#5b7fc7', centre: [20, 52],
        a: 'The western end of Eurasia. Its eastern edge is usually drawn along the Ural Mountains, the Ural River, the Caspian Sea, and the Caucasus Mountains.',
        b: 'About 750 million people, with much of their history, languages, and religion in common.',
        c: 'Europe is a continent because of its history and culture, not its land: people drew the line with Asia, and it has moved over time.' },
      'Asia': { colour: '#e0703a', centre: [90, 40],
        a: 'The largest continent, with the highest mountains (the Himalayas) and the deepest lake (Baikal).',
        b: 'About 4.8 billion people: close to six in ten of all the people on Earth.',
        c: 'Asia is so big and varied that some split parts of it off as subcontinents.' },
      'America': { colour: '#4f9a5b', centre: [-80, 10],
        a: 'North and South America, joined by the narrow land of Panama.',
        b: 'About 1 billion people. Most speak Spanish, English, or Portuguese, brought by Europeans, and many Indigenous languages are still spoken.',
        c: 'Taught as one continent in much of Latin America and southern Europe, and as two in most other places.' },
      'North America': { colour: '#3f8f6a', centre: [-100, 45],
        a: 'From the Arctic islands of Canada to Panama, with the Caribbean islands and Greenland. Most of it sits on the North American Plate.',
        b: 'About 600 million people in 23 countries.',
        c: 'A continent in the seven-continent model; half of America in others.' },
      'South America': { colour: '#8bbf4a', centre: [-60, -15],
        a: 'Mostly on the South American Plate, with the Andes, the longest mountains on land, along its west side, and the Amazon rainforest.',
        b: 'About 440 million people in 12 countries; most speak Spanish or Portuguese.',
        c: 'It was an island continent for most of its history: it joined North America only about 3 million years ago.' },
      'Oceania': { colour: '#b5568f', centre: [150, -20],
        a: 'Australia, New Guinea, New Zealand, and thousands of Pacific islands. Australia and New Guinea sit on the same shallow shelf, and were joined by land in the ice ages.',
        b: 'About 45 million people: Aboriginal Australians, Papuans, Melanesians, Micronesians, Polynesians, and the people who came later.',
        c: 'Sometimes just called Australia, especially in the past. Oceania is more common today, because it includes the Pacific islands.' },
      'Antarctica': { colour: '#cfd8e0', centre: [0, -80],
        a: 'Land around the South Pole, under a sheet of ice almost 5 km thick in places. It sits on its own plate.',
        b: 'Nobody lives there for good: only scientists and the people who help them, a few thousand in summer.',
        c: 'Some leave it out because nobody lives there (as in the Olympic model). Most count it because it is so clearly a continent.' },
      'Zealandia': { colour: '#7a5bc7', centre: [168, -40],
        a: 'A slab of continental crust of about 4.9 million km², with about 94% of it under the sea. Geologists described it as a continent in 2017.',
        b: 'Its dry land is New Zealand and New Caledonia, with Norfolk Island and Lord Howe Island: home of the Māori and the Kanak peoples.',
        c: 'Some say a continent must be mostly dry land. Others say only the rock beneath it matters.' },
      'Indian subcontinent': { colour: '#d14f4f', centre: [78, 22],
        a: 'It rides on the Indian Plate, which broke away from the old southern continent, moved north, and hit Asia about 50 million years ago. The crash is still lifting the Himalayas.',
        b: 'Close to 2 billion people in India, Pakistan, Bangladesh, Nepal, Bhutan, Sri Lanka, and the Maldives, sharing a long history and many languages and faiths. Often called South Asia.',
        c: 'It is joined to Asia today, so most count it as part of Asia. Its own plate and history make it the best-known subcontinent.' },
      'Arabia': { colour: '#e8b65c', centre: [46, 23],
        a: 'It sits on its own Arabian Plate, which split from Africa along the Red Sea about 25 to 30 million years ago and now pushes into Asia, raising the Zagros Mountains.',
        b: 'Arabic is spoken almost everywhere, and the region shares a long history and way of life. Islam began here.',
        c: 'Most count it as part of Asia, in the Middle East. Its plate also carries Jordan and parts of Iraq and Syria, which this map leaves with Asia.' },
      'Southeast Asia': { colour: '#c0477a', centre: [112, 5],
        a: 'Much of it sits on the Sunda Plate, a minor plate. In the ice ages the shallow seas dried up and joined many of its islands to the mainland.',
        b: 'About 690 million people, whose countries work together in ASEAN: rice farming, monsoon rains, and a mix of Indian, Chinese, Islamic, and local cultures.',
        c: 'The Sunda Plate is small, and the Philippines and eastern Indonesia sit on other plates, so few call it more than a part of Asia.' },
      'Central America': { colour: '#2f9fa6', centre: [-85, 13],
        a: 'A narrow bridge of land that rose from the sea about 3 million years ago, joining North and South America. Much of it sits on the Caribbean Plate.',
        b: 'Seven countries with about 50 million people. Most speak Spanish (English in Belize), and the north has Maya roots.',
        c: 'Usually counted as part of North America. Some include Mexico in it; a few put it with South America.' },
      'Caribbean': { colour: '#4fb8d6', centre: [-72, 18],
        a: 'Chains of islands, many of them volcanoes, along the edges of the Caribbean Plate. Cuba and the Bahamas sit on the North American Plate.',
        b: 'About 44 million people, with a shared history of colonies and slavery, and of creole languages, music, and food.',
        c: 'These are islands, not one block of land, so most see the Caribbean as a region of North America rather than a subcontinent.' },
      'Greenland': { colour: '#9fb3c8', centre: [-42, 72],
        a: 'The largest island in the world, about four-fifths of it under an ice sheet. Its rock is part of North America.',
        b: 'About 57,000 people, most of them Inuit (Kalaallit). It governs itself within the Kingdom of Denmark, so its ties are with Europe.',
        c: 'The rock says North America, the history says Europe. Some call it a subcontinent because it fits neither well.' },
      'Madagascar': { colour: '#e07a5f', centre: [47, -19],
        a: 'It split from Africa about 160 million years ago, and from India about 90 million years ago. It is often called a microcontinent.',
        b: 'About 30 million people. The Malagasy language came with settlers from Borneo, mixed with African roots. Most of its plants and animals, like lemurs, live nowhere else.',
        c: 'It is one island close to Africa, on the Somali Plate (often counted as part of the African Plate), so most count it as part of Africa.' }
    },
    models: models
  });
})();
