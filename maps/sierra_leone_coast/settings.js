/* ==========================================================================
   MAP SETTINGS: Sierra Leone: coast, rivers, and lakes   (hand-edited; the shapes are made by tools/sierra_leone_coast.py)
   --------------------------------------------------------------------------
   A flat map like the districts map (maps/sierra_leone/settings.js explains the settings). Its places are estuaries and
   a bay (water), shores and peninsulas, islands, three capes (circles), the ten main rivers, and four lakes. The
   districts are grey behind them, and the main tributaries faint. Small islands, the capes, Lake Sonfon, and the
   Bumbuna reservoir have a circle while they are small on screen (as on the World map). The owner's choices: no beaches
   (places to visit, all on the Peninsula); Tiwai Island with the other islands, where it is (2026-11-30); the estuaries
   named as Sierra Leone's marine protected areas are; rivers named with their other names after a slash; lakes darker
   than rivers, the two small ones drawn wider (2026-12-03). docs/SIERRA_LEONE_PHYSICAL.md explains how each is drawn.
   Translations: maps/sierra_leone_coast/lang/<code>.json.
   ========================================================================== */
(window.GeoMapSettings = window.GeoMapSettings || []).push({
  id: 'sierra_leone_coast',
  name: 'Sierra Leone: coast, rivers, and lakes',
  blurb: 'Find the estuaries and bays, shores and peninsulas, islands and capes, and rivers and lakes',
  credit: 'Coast and islands: Sierra Leone - Subnational Administrative Boundaries (COD-AB), Government of Sierra Leone / OCHA / ITOS, via the Humanitarian Data Exchange. License: CC BY-IGO. Rivers: HydroRIVERS (Lehner and Grill, 2013; www.hydrosheds.org), simplified. Lake Mape and Lake Mabesi: HydroLAKES (Messager et al., 2016; CC BY 4.0). Lake Sonfon and the Bumbuna reservoir: drawn from the Copernicus GLO-90 elevation model (Copernicus WorldDEM-90 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved). Modified by SINGE: the estuaries\' mouths, Turner\'s Peninsula, and Tiwai Island are drawn by hand and are approximate, and Lake Sonfon and the Bumbuna reservoir are drawn wider than they are.',
  orientation: 'vertical',
  zoom_levels: 5,
  marker_px: 16,
  pass_accuracy: { regions: 80 },
  skip: true,
  image: 'maps/sierra_leone/flag.svg',   // (on its menu card: the set's flag)
  group: 'review', required: ['regions'],   // (each of the set's two maps is needed to finish it)
  modes: { practice: true, regions: true, capitals: false, flags: false },
  mode_labels: { regions: 'mode.places' },
  regions: {
    'Sierra Leone River Estuary': { info: 'The wide, salty mouth (estuary) of the Rokel River and the Bankasoka River (Port Loko Creek), 6 to 16 km across. Freetown lies on its south shore and Lungi on its north shore. It is one of the largest natural harbours in the world, and a protected wetland.' },
    'Scarcies River Estuary': { info: 'The estuary where the Great Scarcies and the Little Scarcies meet the sea, among mangrove islands. Its swamps are cleared for rice farming.' },
    'Yawri Bay': { info: 'The wide bay between the south end of the Freetown Peninsula and the Shenge Peninsula, lined with mangroves and rich in fish and birds.' },
    'Sherbro River Estuary': { info: 'The estuary behind Sherbro Island, where the Jong, the Sewa (as the Kittam), and other rivers reach the sea through creeks and mangroves.' },
    'Great Scarcies River/Kolenté River': { info: 'It rises in the Fouta Djallon in Guinea, where it is called the Kolenté, and forms part of the border with Guinea before it reaches the sea in the Scarcies River Estuary.' },
    'Little Scarcies River/Kaba River': { info: 'It rises in the Fouta Djallon in Guinea, where it is called the Kaba, and flows across northern Sierra Leone, through Outamba-Kilimi National Park, to the Scarcies River Estuary.' },
    'Rokel River/Seli River': { info: 'One of Sierra Leone\'s largest rivers. It rises in the Loma Mountains, where it is called the Seli, and fills the Bumbuna reservoir before it reaches the Sierra Leone River Estuary.' },
    'Jong River/Pampana River': { info: 'It starts at Lake Sonfon in the Sula Mountains, where it is called the Pampana; it is also called the Taia. It reaches the Sherbro River Estuary near Mattru Jong.' },
    'Sewa River/Kittam River': { info: 'It starts where the Bagbe and the Bafi meet, among the diamond fields of Kono District, and flows south-west, east of Bo. Near the coast it joins the Waanje and becomes the Kittam, which runs behind Turner\'s Peninsula to the Sherbro River Estuary.' },
    'Waanje River': { info: 'It rises near Kenema and flows south, then west along the coast, to join the Sewa. Short channels join it to Lake Mape and Lake Mabesi. With the Kittam, it forms the inland side of Turner\'s Peninsula.' },
    'Moa River/Makona River': { info: 'It rises in Guinea, where it is called the Makona, and forms part of Sierra Leone\'s border with Guinea. It flows past Tiwai Island and reaches the sea at Sulima.' },
    'Mano River': { info: 'It forms part of the border between Sierra Leone and Liberia. The Mano River Union of Sierra Leone, Liberia, Guinea, and Côte d\'Ivoire is named after it.' },
    'Meli River': { info: 'A tributary of the Moa in the far east. It forms part of the border with Guinea, down to where it meets the Moa (the Makona).' },
    'Morro River': { info: 'A tributary of the Mano in the south-east, also spelled Moro. It forms part of the border with Liberia; with the Mano, it makes up more than 145 km of that border.' },
    'Lake Sonfon': { info: 'A mountain lake in the Sula Mountains, about 550 m high, where the Pampana/Jong begins. In the dry season plants cover it. It is drawn a little larger here, so it shows.' },
    'Bumbuna reservoir': { info: 'The lake behind the Bumbuna Dam on the Seli/Rokel, Sierra Leone\'s first hydroelectric dam, finished in 2009. It is drawn a little wider here, so it shows.' },
    'Lake Mape': { info: 'A large, shallow lake near the coast in Pujehun District, in Lake Mape/Mabesi National Park. Its fish feed the villages around it.' },
    'Lake Mabesi': { info: 'A shallow lake next to Lake Mape, in the same national park, with a wooded island in its north that floods in the rainy season.' },
    'Freetown Peninsula': { info: 'Also called the Sierra Leone Peninsula. Its mountains, the Lion Mountains (Serra Leoa), gave the country its name. Freetown is at its northern tip.' },
    'Bullom Shore': { info: 'The low northern shore of the Sierra Leone River, opposite Freetown, where Lungi and the international airport are. It is named after the Bullom (Sherbro) people. On this map it is Kaffu Bullom chiefdom.' },
    'Shenge Peninsula': { info: 'A narrow peninsula at the south side of Yawri Bay, with the fishing town of Shenge at its tip.' },
    "Turner's Peninsula": { info: 'A long, narrow strip of land between the sea and the Kittam, the Waanje, and Lakes Mape and Mabesi, about 110 km from the Sherbro River Estuary to the Moa at Sulima, near the border with Liberia. Its east end is drawn by hand here: sources give its length but not where it ends.' },
    'Sherbro Island': { info: 'The largest island of Sierra Leone, about 600 km2. Bonthe, on its east side, was once an important port.' },
    'Banana Islands': { info: 'Three small islands off the south end of the Freetown Peninsula: Dublin, Ricketts, and Mes-Meheux.' },
    'Turtle Islands': { info: 'A group of small, low islands west of Sherbro Island, home to fishing communities.' },
    'Plantain Island': { info: 'A small island off Shenge, where an English slave-trading post stood in the 1700s.' },
    'Bunce Island': { info: 'A tiny island in the Sierra Leone River. From about 1670 to 1807 it was a British slave-trading fort; thousands of Africans were shipped from here to the Americas.' },
    'Tasso Island': { info: 'An island in the Sierra Leone River, near Bunce Island, and a chiefdom of its own.' },
    'Tiwai Island': { info: 'An island in the Moa River (inland, not on the coast), protected as a wildlife sanctuary: it has many kinds of monkeys, and pygmy hippos. Its outline here is approximate.' },
    'Cape Sierra Leone': { info: 'The north-west tip of the Freetown Peninsula, at the mouth of the Sierra Leone River, with a lighthouse.' },
    'Tagrin Point': { info: 'The tip of the Bullom Shore, across the mouth of the Sierra Leone River from Freetown.' },
    'Cape St Ann': { info: 'The west tip of Sherbro Island.' }
  }
});
