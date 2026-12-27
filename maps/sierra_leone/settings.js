/* ==========================================================================
   MAP SETTINGS: Sierra Leone   (hand-edited - the map SHAPES are in maps/sierra_leone/shapes.js)
   --------------------------------------------------------------------------
   This file can be edited freely; nothing needs to be regenerated.
   Each map has its own folder, maps/<map id>/, with shapes.js (made by the tools), this
   settings.js, its pictures, and lang/<code>.json for its translations. To add a map, make
   its folder, copy this file there and change it, then add the map to config.js and to a
   package in edugame.json (see docs/GUIDE.md). Game-wide settings are in config.js.

   LANGUAGE: the text in this file (name, blurb, credit, region and capital names, info) is in the
   game's default language (the first in edugame.json). Translations go in maps/<map id>/lang/<code>.json
   (see maps/sierra_leone/lang/fr.json), so this file never needs duplicating.

   MAP-LEVEL SETTINGS
     id            must match the id in the shapes file
     name, blurb   title and one-line description on the menu
     credit        data credit shown under the map (leave '' for none)
     image         optional picture shown at the right of this map's menu card (e.g. a flag),
                   as a path from index.html such as 'maps/sierra_leone/flag.svg'. It is scaled down
                   automatically to fit, so any size works. Leave out for no picture.
     orientation   'vertical' (default) or 'horizontal' (gives the map a wider page)
     zoom_levels   number of + presses from Full view to maximum zoom (default: config.js)
     zoom_step     optional: how much each + press zooms in (default: config.js)
     pass_accuracy accuracy goal (%) per scored mode: { regions: 80, capitals: 0, flags: 0 }.
                   Leave a mode out to use the default in config.js. 0 = no goal: every
                   finished round counts, and no goal is shown on the menu.
     group         'practice', 'review' or 'extra': puts the set's menu in groups, with this map in that one,
                   and gives Learn a page for each game (docs/GUIDE.md, "The menu in groups")
     required      the games of this map that finish the set, like ['regions']. When no map of the set has
                   it, any round that counts finishes the set (docs/GUIDE.md, "What finishes a set")
     mode_labels   other names for the modes, like { regions: 'mode.countries' } (a word in lang/)
     skip          true / false (default true), or per mode { regions: true, capitals: false }:
                   shows the arrow buttons that skip a prompt and go back to a skipped one.
                   config.js skip_enabled, if set to true or false, overrides this for all maps.
     modes         turn game modes on (true) or off (false); a mode left out uses the
                   default in config.js. practice, regions, capitals, flags.
                   (capitals needs capital data; flags needs a flag image on the regions.)

   REGION SETTINGS (inside "regions", keyed by the region's exact name)
     province      kept for future use
     capital       { name, lat, lon, info } - lat/lon as shown on Google Maps.
                   Optional hide_in_practice: true keeps it out of Practice mode.
     info          text shown in the Practice-mode information panel (optional)
     flag          path to a flag image, e.g. 'maps/sierra_leone/bo.png' (optional)
   Anything left empty ('') is simply not shown. Region names must match the
   shapes file exactly; the game logs a warning in the browser console if not.
   ========================================================================== */
(window.GeoMapSettings = window.GeoMapSettings || []).push({
  id: 'sierra_leone',
  name: 'Sierra Leone: districts',
  blurb: 'Find the 18 districts',
  image: 'maps/sierra_leone/flag.svg',
  credit: 'Boundaries: Sierra Leone - Subnational Administrative Boundaries (COD-AB), Government of Sierra Leone / OCHA / ITOS, via the Humanitarian Data Exchange (data.humdata.org/dataset/cod-ab-sle). License: CC BY-IGO. UNOFFICIAL, modified by SINGE from the best public data available: Karene, Bombali, Falaba, and Koinadugu districts redrawn for the split of Gbanti Kamaranka and Nieni chiefdoms; new Bandajuma and Kpanguima districts (with the new Jahn Chiefdom) added.',
  orientation: 'vertical',
  zoom_levels: 4,
  pass_accuracy: { regions: 80, capitals: 0, flags: 0 },
  skip: true,
  group: 'review', required: ['regions'],   // (its one map: Learn for each game, and its main game finishes the set; docs/GUIDE.md)
  modes: { practice: true, regions: true, capitals: true, flags: false },
  mode_labels: { regions: 'mode.districts' },

  regions: {
    'Kailahun': {
      province: 'Eastern',
      capital: { name: 'Kailahun', lat: 8.2778, lon: -10.5722, info: '' },
      info: '',
      flag: ''
    },
    'Kenema': {
      province: 'Eastern',
      capital: { name: 'Kenema', lat: 7.8767, lon: -11.1875, info: '' },
      info: '',
      flag: ''
    },
    'Kono': {
      province: 'Eastern',
      capital: { name: 'Koidu', lat: 8.6439, lon: -10.9714, info: '' },
      info: '',
      flag: ''
    },
    'Kpanguima': {
      province: 'Eastern',
      capital: { name: 'Panguma', lat: 8.186, lon: -11.135, info: 'Also spelled Kpanguma.' },
      info: 'A new district, established in 2026, also spelled Kpanguma or Panguma. It is made from the Lower Bambara, Malegohun (Kenema), Yawei, Penguia, Kpeje West, Kpeje Bongre (Kailahun) chiefdoms and the new Jahn Chiefdom, which was cut out of Njaluahun Chiefdom. Kpeje Bongre is now two chiefdoms (Kpeje and Bongre), shown here as one. Its boundary here is unofficial and drawn from the best public data available.',
      flag: ''
    },
    'Bombali': {
      province: 'Northern',
      capital: { name: 'Makeni', lat: 8.8833, lon: -12.05, info: '' },
      info: '',
      flag: ''
    },
    'Falaba': {
      province: 'Northern',
      capital: { name: 'Bendugu', lat: 9.53, lon: -10.96, info: '' },
      info: 'Established as a district in 2017.',
      flag: ''
    },
    'Koinadugu': {
      province: 'Northern',
      capital: { name: 'Kabala', lat: 9.5833, lon: -11.55, info: '' },
      info: '',
      flag: ''
    },
    'Tonkolili': {
      province: 'Northern',
      capital: { name: 'Magburaka', lat: 8.7167, lon: -11.95, info: '' },
      info: '',
      flag: ''
    },
    'Kambia': {
      province: 'North West',
      capital: { name: 'Kambia', lat: 9.126, lon: -12.9187, info: '' },
      info: '',
      flag: ''
    },
    'Karene': {
      province: 'North West',
      capital: { name: 'Kamakwie', lat: 9.5, lon: -12.25, info: '' },
      info: 'Established as a district in 2017.',
      flag: ''
    },
    'Port Loko': {
      province: 'North West',
      capital: { name: 'Port Loko', lat: 8.7667, lon: -12.7833, info: '' },
      info: '',
      flag: ''
    },
    'Bo': {
      province: 'Southern',
      capital: { name: 'Bo', lat: 7.9647, lon: -11.7383, info: '' },
      info: '',
      flag: ''
    },
    'Bonthe': {
      province: 'Southern',
      capital: { name: 'Mattru Jong', lat: 7.5997, lon: -12.1667, info: '' },
      info: 'Bonthe, on Sherbro Island, is the largest city in the district, and is sometimes mistaken for its capital. The capital is Mattru Jong.',
      flag: ''
    },
    'Moyamba': {
      province: 'Southern',
      capital: { name: 'Moyamba', lat: 8.1597, lon: -12.4331, info: '' },
      info: '',
      flag: ''
    },
    'Pujehun': {
      province: 'Southern',
      capital: { name: 'Pujehun', lat: 7.35, lon: -11.7167, info: '' },
      info: '',
      flag: ''
    },
    'Bandajuma': {
      province: 'Southern',
      capital: { name: 'Bandajuma', lat: 7.572, lon: -11.651, info: '' },
      info: 'A new district, established in 2026, made from the Wonde (Bo), Sowa, Pejeh (Futa Peje), Barri, Makpele, and Soro Gbema (Pujehun), and Langrama, Niawa, and Tunkia (Kenema) chiefdoms. Its boundary here is unofficial and drawn from the best public data available.',
      flag: ''
    },
    'Western Area Rural': {
      province: 'Western Area',
      capital: { name: 'Waterloo', lat: 8.3361, lon: -13.0714, info: '' },
      info: '',
      flag: ''
    },
    'Western Area Urban': {
      province: 'Western Area',
      capital: { name: 'Freetown', lat: 8.484, lon: -13.2299, info: '' },
      info: '',
      flag: ''
    }
  }
});
