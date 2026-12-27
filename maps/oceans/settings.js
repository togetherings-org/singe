/* ==========================================================================
   MAP SETTINGS: Oceans   (hand-edited; the shapes are made by tools/globe.py: maps/oceans/shapes.js, which the Seas
   map draws too)
   --------------------------------------------------------------------------
   A GLOBE MAP like the Continents map (maps/continents/settings.js explains the settings). Its pieces are water: the
   20 major seas (the Seas map's places), the other seas closed off by them (OTH_PAC), and the oceans with every
   other sea in them (ATL, PAC, IND, ARC, and the
   Southern Ocean cut into three sectors, SOU_A, SOU_I, SOU_P, at Cape Horn, Cape Agulhas and Tasmania). The land is
   drawn over the water (grey; a click on it does nothing). Here each sea belongs to its ocean.
   Models (the owner's choice, 2026-11-30): one world ocean, then three (the Arctic counted with the Atlantic, the
   Southern Ocean's sectors with the ocean to their north), four (the Arctic) and five (the Southern Ocean). One board
   and one goal, 100%, for every model.
   Translations: maps/oceans/lang/<code>.json.
   ========================================================================== */
(function () {
  var SEAS = { ATL: ['MED', 'BLK', 'BAL', 'NTH', 'CAR', 'GOM', 'HUD', 'GUI'], IND: ['RED', 'PER', 'ARB', 'BEN'],
               PAC: ['SCS', 'ECS', 'JPN', 'PHI', 'BER', 'OKH', 'COR', 'TAS'] };
  var NAME = { ATL: 'Atlantic Ocean', IND: 'Indian Ocean', PAC: 'Pacific Ocean' };
  function model(arctic, southern) {
    var m = {};
    Object.keys(SEAS).forEach(function (o) {
      m[o] = NAME[o];
      SEAS[o].forEach(function (s) { m[s] = NAME[o]; });
    });
    m.ARC = arctic ? 'Arctic Ocean' : NAME.ATL;
    m.SOU_A = southern ? 'Southern Ocean' : NAME.ATL;
    m.SOU_I = southern ? 'Southern Ocean' : NAME.IND;
    m.SOU_P = southern ? 'Southern Ocean' : NAME.PAC;
    m.OTH_PAC = NAME.PAC;                          // (the Pacific's other seas, closed off by its major seas: the Yellow Sea...)
    m.OTH_IND = NAME.IND;                          // (the Andaman Sea, with the straits of Malacca and Singapore)
    return m;
  }
  var one = model(false, false);
  Object.keys(one).forEach(function (p) { one[p] = 'World Ocean'; });

  (window.GeoMapSettings = window.GeoMapSettings || []).push({
    id: 'oceans',
    name: 'Oceans',
    blurb: 'One ocean, or three, four, or five? Learn the ways of dividing the world\'s water, then find the oceans on the globe.',
    credit: 'Limits of the seas and oceans: International Hydrographic Organization, Limits of Oceans and Seas (1953), digitized by Rainer Sieger, PANGAEA (CC BY 3.0). Land: Natural Earth (public domain). Drawn on a globe with d3-geo. The Southern Ocean is the water south of 60° S. Where the Southern Ocean is not counted, its water goes to the ocean north of it, divided at Cape Horn, Cape Agulhas, and Tasmania.',
    learn_first: true,
    default_model: '5',
    finish: { any: ['5'] },   // (Globe basics: five oceans finishes this map)
    rotate: [-20, -10],
    pass_accuracy: { regions: 100 },
    skip: true,
    learn: {
      heading: 'Choose the oceans',
      intro: 'All the oceans are joined, so where one ends and the next begins is a human choice. Some count one world ocean, others three, four, or five; five is the most common today. Choose the model you want to learn and play.',
      headings: { a: 'Where it is', b: 'About it', c: 'Why some count it and some don\'t' },
      others_title: 'Other ideas for oceans and seas, and why they are not here',
      others: [
        { name: 'The seven seas', text: 'An old saying for all the seas of the world. Which seven changed over time and from place to place: it was never a real count.' },
        { name: 'The Caspian Sea', text: 'The largest lake in the world. It is called a sea because its water is salty, but it is not joined to the ocean.' },
        { name: 'The Dead Sea', text: 'Another salt lake, not joined to the ocean. Its shore is the lowest land on Earth, about 430 m below sea level.' }
      ]
    },
    groups: {
      'World Ocean': { colour: '#4a90c8', centre: [-30, 0],
        a: 'All the oceans joined together: one body of salt water around the continents.',
        b: 'It covers about 71% of the Earth\'s surface and holds about 97% of its water.',
        c: 'Scientists often speak of one world ocean, because water, heat, and life move freely between its parts. Dividing it into oceans is a human choice.' },
      'Pacific Ocean': { colour: '#3f7fd0', centre: [-160, 0],
        a: 'Between Asia and Oceania in the west and the Americas in the east.',
        b: 'The largest and deepest ocean: it covers about a third of the Earth, more than all the land together, and holds the Mariana Trench, almost 11 km deep.',
        c: 'Every model counts it. Magellan named it "peaceful" in 1520.' },
      'Atlantic Ocean': { colour: '#2fa39b', centre: [-30, 10],
        a: 'Between the Americas in the west and Europe and Africa in the east.',
        b: 'The second largest ocean. The Mid-Atlantic Ridge runs down its middle, where new sea floor forms and the ocean slowly gets wider.',
        c: 'Every model counts it. In the three-ocean model it includes the Arctic Ocean too.' },
      'Indian Ocean': { colour: '#7a6fd0', centre: [75, -15],
        a: 'Between Africa, Asia, and Australia.',
        b: 'The third largest and the warmest ocean. Its monsoon winds have carried traders between Africa, Arabia, India, and Southeast Asia for thousands of years.',
        c: 'Every model counts it. It is the only ocean named after a country.' },
      'Arctic Ocean': { colour: '#9cd0e6', centre: [0, 80],
        a: 'Around the North Pole, between North America, Europe, and Asia.',
        b: 'The smallest and shallowest ocean, covered by floating sea ice for much of the year. The ice is shrinking as the climate warms.',
        c: 'Some older lists count it as a sea of the Atlantic, because it is small and nearly surrounded by land.' },
      'Southern Ocean': { colour: '#5fa9c4', centre: [30, -65],
        a: 'Around Antarctica, south of about 60° S.',
        b: 'The Antarctic Circumpolar Current, the strongest current on Earth, flows all the way round it from west to east.',
        c: 'Long counted as the southern parts of the Atlantic, Indian, and Pacific Oceans. The International Hydrographic Organization proposed it in 2000, and National Geographic has recognised it since 2021.' }
    },
    models: [
      { id: '1', label: '1', col: 0, title: 'One world ocean', short: 'one world ocean', add: 'One world ocean', focus: 'World Ocean', m: one },
      { id: '3', label: '3', col: 1, from: ['1'], title: 'Three oceans', short: 'three oceans', add: 'New: the Pacific, Atlantic, and Indian Oceans', m: model(false, false),
        a: 'The three great basins between the continents: the Pacific, the Atlantic, and the Indian Ocean.',
        b: 'The water around Antarctica is shared between them, and the Arctic is counted with the Atlantic.',
        c: 'How many older books and maps divided the oceans.' },
      { id: '4', label: '4', col: 2, from: ['3'], title: 'Four oceans', short: 'four oceans', add: 'New: the Arctic Ocean', focus: 'Arctic Ocean', m: model(true, false) },
      { id: '5', label: '5', col: 3, from: ['4'], title: 'Five oceans', short: 'five oceans', add: 'New: the Southern Ocean', focus: 'Southern Ocean', m: model(true, true) }
    ]
  });
})();
