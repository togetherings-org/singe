/* ==========================================================================
   MAP SETTINGS: Sierra Leone: land and mountains   (hand-edited; the shapes are made by tools/sierra_leone_land.py)
   --------------------------------------------------------------------------
   A flat map like the districts map (maps/sierra_leone/settings.js explains the settings). Its places are the four land
   regions, the nine mountain ranges (drawn over the regions), and three peaks (circles). The owner's choices
   (2026-12-03): one map with no steps; coastal swamps below 30 m and the interior plateau above 250 m; the Peninsula's
   mountains end at their foot west of Waterloo; all nine ranges, named "Mountains" or "Hills"; the peaks with their
   official heights. docs/SIERRA_LEONE_PHYSICAL.md explains how each is drawn and where the names come from.
   Translations: maps/sierra_leone_land/lang/<code>.json.
   ========================================================================== */
(window.GeoMapSettings = window.GeoMapSettings || []).push({
  id: 'sierra_leone_land',
  name: 'Sierra Leone: land and mountains',
  blurb: 'Find the land regions, the mountain ranges, and the highest peaks',
  credit: 'Elevation: Copernicus GLO-90 (Copernicus WorldDEM-90 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved). Mountain ranges checked against the GMBA Mountain Inventory v2 (Snethlage et al., 2022; CC BY 4.0). Coast: Sierra Leone - Subnational Administrative Boundaries (COD-AB), Government of Sierra Leone / OCHA / ITOS, via the Humanitarian Data Exchange. License: CC BY-IGO. Drawn by SINGE from the elevation data: the regions\' lines are smoothed and approximate.',
  orientation: 'vertical',
  zoom_levels: 4,
  marker_px: 16,
  pass_accuracy: { regions: 80 },
  skip: true,
  image: 'maps/sierra_leone/flag.svg',   // (on its menu card: the set's flag)
  group: 'review', required: ['regions'],   // (each of the set's two maps is needed to finish it)
  modes: { practice: true, regions: true, capitals: false, flags: false },
  mode_labels: { regions: 'mode.places' },
  regions: {
    'Coastal swamps': { info: 'The low land along the coast and the lower courses of the rivers, below about 30 m: mangrove swamps (part of the Guinean mangroves that line the coast of West Africa), beaches, and grassland that floods in the rainy season (the bolilands). Much of it is farmed for rice.' },
    'Interior plains': { info: 'Rolling land between the coastal swamps and the plateau, about 30 to 250 m high, with grassland, farmland, and forest.' },
    'Interior plateau': { info: 'The high land of the north and east, above about 250 m: part of the Guinea Highlands, which run on into Guinea and Liberia. Most of the mountain ranges rise from it. To the north, in Guinea, rises the Fouta Djallon, where the Scarcies rivers begin.' },
    'Sierra Leone Peninsula Mountains': { info: 'The mountains of the Freetown Peninsula, which gave Sierra Leone its name (Serra Leoa, the Lion Mountains). They rise steeply from the sea to Picket Hill. On this map they end at their foot on the east, west of Waterloo, and the Banana Islands are with them.' },
    'Loma Mountains': { info: 'The highest mountains in Sierra Leone, in the north-east, with Bintumani (Loma Mansa). They are protected as Loma Mountains National Park.' },
    'Tingi Hills': { info: 'Hills in the east, near the border with Guinea, with Sankanbiriwa, Sierra Leone\'s second-highest peak. A forest reserve.' },
    'Wara Wara Mountains': { info: 'Steep peaks just north of Kabala, in the north. Also called the Wara Wara Hills.' },
    'Sula Mountains': { info: 'A long chain of hills in the north, rich in gold and iron ore. Lake Sonfon lies in them. Some maps call them the Kunsulma Range.' },
    'Kangari Hills': { info: 'Forested hills in the middle of the country, between Makeni and Bo, protected as a forest reserve.' },
    'Kambui Hills': { info: 'Forested hills near Kenema, in the east, in three pieces, protected as a forest reserve.' },
    'Nimini Hills': { info: 'Hills in the east, between Kenema and Koidu, with the Gboi Hills and the Dodo Hills.' },
    'Gori Hills': { info: 'Hills in the far east, near Kailahun and the borders with Guinea and Liberia. Some maps call them the Kongotan Range.' },
    'Kuru Hills': { info: 'Hills in the north, near the border with Guinea, protected as a forest reserve.' },
    'Bintumani': { info: 'Also called Loma Mansa: the highest point in Sierra Leone, 1,945 m, in the Loma Mountains.' },
    'Sankanbiriwa': { info: 'The highest peak of the Tingi Hills, 1,850 m: the second-highest in Sierra Leone.' },
    'Picket Hill': { info: 'The highest point of the Freetown Peninsula, 888 m.' }
  }
});
