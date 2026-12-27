/* ==========================================================================
   MAP SETTINGS: The Guianas   (hand-edited - the shapes come from tools/guianas.py)
   --------------------------------------------------------------------------
   See maps/sierra_leone/settings.js for the settings every map has, and maps/africa/settings.js for those of a
   WINDOW map (in_game, insets: false, view): the five Guianas are asked about; the rest of Venezuela, Brazil, and
   Colombia, and Trinidad and Tobago, are grey and unnamed.
   The five Guianas, between the Orinoco and the Amazon, named today as they are now (their colonial names, by the
   language of the country that held each, are in the notes): Guayana (Venezuela's Guayana Region: Amazonas, Bolivar,
   and Delta Amacuro; Spanish Guiana), Guyana (British Guiana), Suriname (Dutch Guiana), French Guiana, and Amapa
   (Brazil's state; Portuguese Guiana). Guayana and Amapa are named with their country, "Guayana (Venezuela)" and
   "Amapá (Brazil)", so Guayana is not mistaken for Guyana. Guyana is drawn whole: Venezuela's claim to Essequibo is in Guayana's note.
   Modes: Regions, Capitals (the capital of each country, department, region, or state: the capital rule of the
   World maps, no capital for parts of countries, is not used on maps of a single country or region), Flags (the
   regional flags of the three that are not countries), and LANGUAGES ("language": each place's main official
   language; the game asks for the language and the player clicks the place).
   Flags: Guyana's, Suriname's, and French Guiana's are the World map's; Bolivar State's (for Guayana: CC BY-SA 3.0,
   see CREDITS.md; made smaller, its original in data/flag_sources/) and Amapa's are in maps/guianas/flags/.
   ========================================================================== */
(window.GeoMapSettings = window.GeoMapSettings || []).push({
  id: 'guianas',
  name: 'The Guianas',
  blurb: 'Find the five Guianas, between the Orinoco and the Amazon, their capitals, flags, and languages',
  credit: 'Boundaries: Natural Earth 5.1.2 (public domain, naturalearthdata.com), Guayana\'s three states joined. Flags: Wikipedia (public domain; Bolívar State\'s by its authors on Wikimedia Commons, CC BY-SA 3.0).',
  image: 'maps/guianas/flag.svg',   // the five Guianas' flags in upright stripes, west to east (made from their flag files)
  orientation: 'horizontal',
  insets: false,
  infinite_scroll: false,
  sheet: [-69, -3, -48.5, 12],   // [west, south, east, north]: what the shapes were cut to (AREA in tools/guianas.py): there is no map past it
  view: [-68.4, -1.9, -49.2, 11.0],
  marker_px: 16,
  zoom_levels: 4,
  skip: true,
  pass_accuracy: { regions: 80, capitals: 0, flags: 0, languages: 0 },
  group: 'review', required: ['regions'],   // (its one map: Learn for each game, and its main game finishes the set; docs/GUIDE.md)
  modes: { practice: true, regions: true, capitals: true, flags: true, languages: true },
  mode_labels: { regions: 'mode.guianas' },
  in_game: ['Guayana (Venezuela)', 'Guyana', 'Suriname', 'French Guiana', 'Amapá (Brazil)'],

  regions: {
    'Guayana (Venezuela)': {
      info: 'Venezuela\'s Guayana Region, south and east of the Orinoco: the states of Amazonas, Bolívar, and Delta Amacuro. Once the Spanish province of Guayana, it is the old "Spanish Guiana". Its main official language is Spanish; Indigenous languages such as Warao, Pemon, and Yanomami are spoken too.\n\nVenezuela also claims the land of Guyana west of the Essequibo River, about two thirds of Guyana, which it calls Guayana Esequiba. Guyana holds it, under an 1899 arbitration award, and took the case to the International Court of Justice in 2018. This map shows Guyana as it is governed.\n\nThe flag is Bolívar State\'s (adopted in 2000), the region\'s most populous state: the region has no flag of its own.',
      capital: { name: 'Ciudad Bolívar', lat: 8.1222, lon: -63.5497,
                 info: 'The capital of Bolívar State, and of Spanish Guayana when it was called Angostura. Ciudad Guayana is the region\'s biggest city.' },
      language: 'Spanish',
      flag: 'maps/guianas/flags/ve-b.svg'
    },
    'Guyana': {
      info: 'Formerly British Guiana (until 1966), made from the Dutch colonies of Essequibo, Demerara, and Berbice. Its official language is English, the only South American country where it is; most people also speak Guyanese Creole, and Indigenous languages and Caribbean Hindustani are spoken too.',
      capital: { name: 'Georgetown', lat: 6.8013, lon: -58.1551, info: 'The capital and biggest city of Guyana.' },
      language: 'English',
      flag: 'maps/world/flags/gy.svg'
    },
    'Suriname': {
      info: 'Formerly Dutch Guiana (until 1975). Its official language is Dutch; Sranan Tongo is spoken by most people, and Sarnami Hindustani, Javanese, and Maroon and Indigenous languages are spoken too.\n\nSuriname has two border disputes: with Guyana over the Tigri Area (New River Triangle), and with France over the land between the Litani and Marouini rivers in the south of French Guiana. This map shows the borders as they are governed.',
      capital: { name: 'Paramaribo', lat: 5.852, lon: -55.2038, info: 'The capital and biggest city of Suriname.' },
      language: 'Dutch',
      flag: 'maps/world/flags/sr.svg'
    },
    'French Guiana': {
      info: 'An overseas department and region of France, so part of France and of the European Union. Its official language is French; French Guianese Creole is widely spoken, and Maroon and Indigenous languages too. The flag shown is French Guiana\'s own; France\'s is its official one.',
      capital: { name: 'Cayenne', lat: 4.9224, lon: -52.3135, info: 'The capital of French Guiana. Saint-Laurent-du-Maroni, on the Suriname border, is nearly as big.' },
      language: 'French',
      flag: 'maps/world/flags/gf.svg'
    },
    'Amapá (Brazil)': {
      info: 'A state of Brazil, north of the Amazon\'s mouth: the old "Portuguese Guiana". France claimed much of it until an arbitration in 1900 gave it to Brazil. Its official language is Portuguese; Indigenous languages and Karipúna Creole (Kheuól) are spoken too.',
      capital: { name: 'Macapá', lat: 0.0349, lon: -51.0694, info: 'The capital and biggest city of Amapá, on the Equator and the Amazon.' },
      language: 'Portuguese',
      flag: 'maps/guianas/flags/br-ap.svg'
    }
  }
});
