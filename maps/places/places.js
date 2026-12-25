/* ==========================================================================
   THE PLACE CATALOGUE   (hand-edited)
   --------------------------------------------------------------------------
   One entry per place of the World-type maps (the World maps and the continent maps): every country, territory,
   part, and disputed place, with its capital, note, flag, and claims. Every map that draws the World map's shapes
   uses these, so a place's note or capital is written once. A map's own settings (maps/<map>/settings.js "regions")
   only add to an entry or change it for that map: a note about how that map shows the place ("This map is cut off
   at 59° E"). docs/PLACES.md explains how places are chosen.

   Fields: capital { name, lat, lon, info, and optional twin, hide_in_practice } (lat/lon as on Google Maps),
   info (the note in Learn mode), flag (a path to its flag), claimed_by (the countries that claim a place).
   Translations: maps/places/lang/<code>.json, with each place's name, info, capital, and capital_info.
   tools/geodata.py makes the published geodata (data/geodata/) from this file and the World map's shapes.
   ========================================================================== */
window.GeoPlaces = {
  'Prince Edward Island': {
    info: 'Canada\'s smallest province, an island in the Gulf of Saint Lawrence. The Confederation Bridge, about 13 km long, joins it to the mainland.',
    flag: ''
  },
  'Jeju': {
    info: 'An island province of South Korea, south of the Korean Peninsula, with Hallasan, the country\'s highest mountain. It has a special self-governing status.',
    flag: ''
  },
  'Hainan': {
    info: 'An island province of China in the South China Sea: China\'s most southern province.',
    flag: ''
  },
  'Lakshadweep': {
    info: 'India\'s smallest union territory: coral islands in the Arabian Sea, off the south-west coast of India.',
    flag: ''
  },
  'Socotra Archipelago': {
    info: 'Islands of Yemen in the Arabian Sea, off the Horn of Africa. Many of its plants and animals live nowhere else, like the dragon\'s blood tree.',
    flag: ''
  },
  'Cabinda': {
    info: 'An exclave of Angola, between the Republic of the Congo and the Democratic Republic of the Congo, rich in oil. A separatist movement wants it to be independent. It has no flag of its own other than the separatists\'.',
    flag: ''
  },
  'Bougainville': {
    info: 'Bougainville and Buka islands, an autonomous region of Papua New Guinea since a peace agreement in 2001 ended a war there. In a referendum in 2019, almost 98% voted for independence; talks with Papua New Guinea\'s government continue.',
    flag: 'maps/world/flags/pg-nsb.svg'
  },
  'Zanzibar': {
    info: 'The islands of Unguja (often itself called Zanzibar) and Pemba. Zanzibar united with Tanganyika in 1964 to form Tanzania, and it has its own president and parliament for its own affairs.',
    flag: 'maps/world/flags/tz-zanzibar.svg'
  },
  'Bangsamoro': {
    info: 'The Bangsamoro Autonomous Region in Muslim Mindanao, in the south of the Philippines, set up in 2019 after a peace agreement with the Moro Islamic Liberation Front. It elected its first parliament in September 2026. Its capital is Cotabato City. Sulu left the region in 2024 after a Supreme Court ruling.',
    flag: 'maps/world/flags/ph-14.svg'
  },
  'Gagauzia': {
    info: 'An autonomous region in southern Moldova, home of the Gagauz, a Turkic-speaking Christian people, with its own assembly and an elected leader, the Bașkan. Its capital is Comrat, and its land is in several pieces.',
    flag: 'maps/world/flags/md-ga.svg'
  },
  'Karakalpakstan': {
    info: 'An autonomous republic in western Uzbekistan, home of the Karakalpak people, with its own parliament and constitution. Its capital is Nukus, and its land reaches the shrinking Aral Sea.',
    flag: 'maps/world/flags/uz-qr.svg'
  },
  'Kurdistan Region': {
    info: 'The autonomous region of Iraq\'s Kurds, with its own parliament and president, recognised in Iraq\'s constitution of 2005. Its capital is Erbil. Kirkuk and other areas that both the Kurdistan Region and Iraq\'s government claim are not part of it here.',
    flag: 'maps/world/flags/iq-kr.svg'
  },
  'Kashmir': {
    info: 'A region in the Himalayas and the Karakoram that India, Pakistan, and China claim, in whole or in part. India holds the largest part, in the south and east (Jammu and Kashmir, and Ladakh), Pakistan the north-west (Azad Kashmir and Gilgit-Baltistan), and China the far east (Aksai Chin) and a valley in the north (the Shaksgam Valley). On the maps of UN countries, each part is with the country that holds it.',
    flag: ''
  },
  'Arctic Archipelago': {
    info: 'The islands of northern Canada, north of the mainland: Baffin Island, Ellesmere Island, Victoria Island, and thousands more. Most are in Nunavut, some in the Northwest Territories. Few people live there, most of them Inuit.',
    flag: ''
  },
  'Aruba': {
    info: 'A country within the Kingdom of the Netherlands, off the coast of Venezuela, one of the Lesser Antilles.',
    flag: 'maps/world/flags/aw.svg'
  },
  'Afghanistan': {
    capital: { name: 'Kabul', lat: 34.5186, lon: 69.1813, info: '' },
    info: '',
    flag: 'maps/world/flags/af.svg'
  },
  'Angola': {
    capital: { name: 'Luanda', lat: -8.8363, lon: 13.2325, info: '' },
    info: 'Cabinda, its exclave, is a separate place on the maps of all countries and territories.',
    flag: 'maps/world/flags/ao.svg'
  },
  'Anguilla': {
    info: '',
    flag: 'maps/world/flags/ai.svg'
  },
  'Albania': {
    capital: { name: 'Tirana', lat: 41.3275, lon: 19.8189, info: '' },
    info: '',
    flag: 'maps/world/flags/al.svg'
  },
  'Åland Islands': {
    info: '',
    flag: 'maps/world/flags/ax.svg'
  },
  'Andorra': {
    capital: { name: 'Andorra la Vella', lat: 42.5108, lon: 1.5266, info: '' },
    info: '',
    flag: 'maps/world/flags/ad.svg'
  },
  'United Arab Emirates': {
    capital: { name: 'Abu Dhabi', lat: 24.4667, lon: 54.3666, info: '' },
    info: '',
    flag: 'maps/world/flags/ae.svg'
  },
  'Argentina': {
    capital: { name: 'Buenos Aires', lat: -34.6107, lon: -58.4325, info: '' },
    info: 'Its part of Tierra del Fuego is, together with Chile\'s, a separate place on the maps of all countries and territories. Argentina claims the Falkland Islands, which it calls the Islas Malvinas.',
    flag: 'maps/world/flags/ar.svg'
  },
  'Armenia': {
    capital: { name: 'Yerevan', lat: 40.1831, lon: 44.5116, info: '' },
    info: 'All of Armenia lies south of the Caucasus mountains, so it is in Asia, but it is a member of the Council of Europe and is often counted in Europe too.',
    flag: 'maps/world/flags/am.svg'
  },
  'American Samoa': {
    info: 'A territory of the United States.',
    flag: 'maps/world/flags/as.svg'
  },
  'Antigua and Barbuda': {
    capital: { name: 'Saint John\'s', lat: 17.118, lon: -61.85, info: '' },
    info: '',
    flag: 'maps/world/flags/ag.svg'
  },
  'Australia': {
    capital: { name: 'Canberra', lat: -35.283, lon: 149.129, info: '' },
    info: 'Christmas Island, Cocos (Keeling) Islands, Norfolk Island, and Tasmania are separate places on the maps of all countries and territories.',
    flag: 'maps/world/flags/au.svg'
  },
  'Austria': {
    capital: { name: 'Vienna', lat: 48.202, lon: 16.3647, info: '' },
    info: '',
    flag: 'maps/world/flags/at.svg'
  },
  'Azerbaijan': {
    capital: { name: 'Baku', lat: 40.3972, lon: 49.8603, info: '' },
    info: 'Nakhchivan is a separate place on the maps of all countries and territories.',
    flag: 'maps/world/flags/az.svg'
  },
  'Burundi': {
    capital: { name: 'Gitega', lat: -3.4271, lon: 29.9246, info: '' },
    info: 'Gitega has been the capital since 2019; Bujumbura, the former capital, is the largest city.',
    flag: 'maps/world/flags/bi.svg'
  },
  'Belgium': {
    capital: { name: 'Brussels', lat: 50.8353, lon: 4.3314, info: '' },
    info: '',
    flag: 'maps/world/flags/be.svg'
  },
  'Benin': {
    capital: { name: 'Porto-Novo', lat: 6.4969, lon: 2.6289, info: '' },
    info: 'Formerly called Dahomey (until 1975). Porto-Novo is the official capital; Cotonou, the largest city, is the seat of government.',
    flag: 'maps/world/flags/bj.svg'
  },
  'Burkina Faso': {
    capital: { name: 'Ouagadougou', lat: 12.3723, lon: -1.5267, info: '' },
    info: 'Formerly called Upper Volta (until 1984).',
    flag: 'maps/world/flags/bf.svg'
  },
  'Bangladesh': {
    capital: { name: 'Dhaka', lat: 23.725, lon: 90.4066, info: '' },
    info: 'Formerly East Pakistan (until 1971).',
    flag: 'maps/world/flags/bd.svg'
  },
  'Bulgaria': {
    capital: { name: 'Sofia', lat: 42.6853, lon: 23.3147, info: '' },
    info: '',
    flag: 'maps/world/flags/bg.svg'
  },
  'Bahrain': {
    capital: { name: 'Manama', lat: 26.2361, lon: 50.5831, info: '' },
    info: '',
    flag: 'maps/world/flags/bh.svg'
  },
  'The Bahamas': {
    capital: { name: 'Nassau', lat: 25.0834, lon: -77.35, info: '' },
    info: '',
    flag: 'maps/world/flags/bs.svg'
  },
  'Bosnia and Herzegovina': {
    capital: { name: 'Sarajevo', lat: 43.85, lon: 18.383, info: '' },
    info: 'The country is made of two parts (entities), each with its own government: the Federation of Bosnia and Herzegovina and Republika Srpska. The Brčko District belongs to both and governs itself.',
    flag: 'maps/world/flags/ba.svg'
  },
  'Saint Barthélemy': {
    info: '',
    flag: 'maps/world/flags/bl.svg'
  },
  'Belarus': {
    capital: { name: 'Minsk', lat: 53.9019, lon: 27.5647, info: '' },
    info: 'Formerly called Byelorussia (until 1991).',
    flag: 'maps/world/flags/by.svg'
  },
  'Belize': {
    capital: { name: 'Belmopan', lat: 17.252, lon: -88.7671, info: '' },
    info: 'Formerly called British Honduras (until 1973).',
    flag: 'maps/world/flags/bz.svg'
  },
  'Bermuda': {
    info: '',
    flag: 'maps/world/flags/bm.svg'
  },
  'Bolivia': {
    capital: { name: 'La Paz', lat: -16.496, lon: -68.1519, info: '' },
    info: 'La Paz is the seat of government; Sucre is the constitutional capital.',
    flag: 'maps/world/flags/bo.svg'
  },
  'Brazil': {
    capital: { name: 'Brasília', lat: -15.7814, lon: -47.918, info: '' },
    info: '',
    flag: 'maps/world/flags/br.svg'
  },
  'Barbados': {
    capital: { name: 'Bridgetown', lat: 13.102, lon: -59.6165, info: '' },
    info: '',
    flag: 'maps/world/flags/bb.svg'
  },
  'Brunei': {
    capital: { name: 'Bandar Seri Begawan', lat: 4.8833, lon: 114.9333, info: '' },
    info: '',
    flag: 'maps/world/flags/bn.svg'
  },
  'Bhutan': {
    capital: { name: 'Thimphu', lat: 27.473, lon: 89.639, info: '' },
    info: '',
    flag: 'maps/world/flags/bt.svg'
  },
  'Botswana': {
    capital: { name: 'Gaborone', lat: -24.6463, lon: 25.9119, info: '' },
    info: 'Formerly called Bechuanaland (until 1966).',
    flag: 'maps/world/flags/bw.svg'
  },
  'Central African Republic': {
    capital: { name: 'Bangui', lat: 4.3666, lon: 18.5583, info: '' },
    info: 'Formerly called Ubangi-Shari (until 1958).',
    flag: 'maps/world/flags/cf.svg'
  },
  'Canada': {
    capital: { name: 'Ottawa', lat: 45.4186, lon: -75.702, info: '' },
    info: 'The Arctic Archipelago, Newfoundland, and Prince Edward Island are separate places on the maps of all countries and territories.',
    flag: 'maps/world/flags/ca.svg'
  },
  'Switzerland': {
    capital: { name: 'Bern', lat: 46.9167, lon: 7.467, info: '' },
    info: '',
    flag: 'maps/world/flags/ch.svg'
  },
  'Chile': {
    capital: { name: 'Santiago', lat: -33.4402, lon: -70.6505, info: '' },
    info: 'Easter Island/Rapa Nui and its part of Tierra del Fuego (together with Argentina\'s) are separate places on the maps of all countries and territories. Easter Island/Rapa Nui is on the Oceania maps.',
    flag: 'maps/world/flags/cl.svg'
  },
  'China': {
    capital: { name: 'Beijing', lat: 39.9017, lon: 116.3942, info: '' },
    info: 'Hong Kong, Macau, and Hainan are separate places on the maps of all countries and territories. There, Kashmir is one place, with the parts that India, Pakistan, and China hold. Tibet, in the south-west, is one of China\'s five autonomous regions.',
    flag: 'maps/world/flags/cn.svg'
  },
  'Côte d\'Ivoire': {
    capital: { name: 'Yamoussoukro', lat: 6.8276, lon: -5.2893, info: '' },
    info: 'Also known in English as Ivory Coast. Yamoussoukro has been the official capital since 1983; Abidjan, the largest city, is still where most of the government works.',
    flag: 'maps/world/flags/ci.svg'
  },
  'Cameroon': {
    capital: { name: 'Yaoundé', lat: 3.8686, lon: 11.5147, info: '' },
    info: '',
    flag: 'maps/world/flags/cm.svg'
  },
  'Democratic Republic of the Congo': {
    capital: { name: 'Kinshasa', lat: -4.3278, lon: 15.313, info: '' },
    info: 'Called Zaire from 1971 to 1997.',
    flag: 'maps/world/flags/cd.svg'
  },
  'Republic of the Congo': {
    capital: { name: 'Brazzaville', lat: -4.2572, lon: 15.2827, info: '' },
    info: '',
    flag: 'maps/world/flags/cg.svg'
  },
  'Cook Islands': {
    info: 'Self-governing in free association with New Zealand.',
    flag: 'maps/world/flags/ck.svg'
  },
  'Colombia': {
    capital: { name: 'Bogotá', lat: 4.5984, lon: -74.0853, info: '' },
    info: 'San Andrés and Providencia, islands off Nicaragua, are a separate place on the maps of all countries and territories, and on the North America maps.',
    flag: 'maps/world/flags/co.svg'
  },
  'Comoros': {
    capital: { name: 'Moroni', lat: -11.7042, lon: 43.2402, info: '' },
    info: 'The Comoros claim Mayotte, which is French.',
    flag: 'maps/world/flags/km.svg'
  },
  'Cabo Verde': {
    capital: { name: 'Praia', lat: 14.9167, lon: -23.5167, info: '' },
    info: 'Also called Cape Verde in English.',
    flag: 'maps/world/flags/cv.svg'
  },
  'Costa Rica': {
    capital: { name: 'San José', lat: 9.9304, lon: -84.0788, info: '' },
    info: '',
    flag: 'maps/world/flags/cr.svg'
  },
  'Cuba': {
    capital: { name: 'Havana', lat: 23.1339, lon: -82.3661, info: '' },
    info: '',
    flag: 'maps/world/flags/cu.svg'
  },
  'Curaçao': {
    info: 'A country within the Kingdom of the Netherlands, off the coast of Venezuela, one of the Lesser Antilles.',
    flag: 'maps/world/flags/cw.svg'
  },
  'Cayman Islands': {
    info: '',
    flag: 'maps/world/flags/ky.svg'
  },
  'Northern Cyprus': {
    capital: { name: 'North Nicosia', lat: 35.1856, lon: 33.3823, info: '' },
    info: 'The north of the island of Cyprus, which declared itself independent in 1983. Only Türkiye recognises it, and Cyprus claims it.',
    flag: 'maps/world/flags/northern-cyprus.svg',
    claimed_by: ['Cyprus']
  },
  'Cyprus': {
    capital: { name: 'Nicosia', lat: 35.1667, lon: 33.3666, info: '' },
    info: 'The island of Cyprus is in Asia, south of Türkiye, but Cyprus is a member of the European Union and is usually counted in Europe too.',
    flag: 'maps/world/flags/cy.svg'
  },
  'Czechia': {
    capital: { name: 'Prague', lat: 50.087, lon: 14.4229, info: '' },
    info: 'Also called the Czech Republic.',
    flag: 'maps/world/flags/cz.svg'
  },
  'Germany': {
    capital: { name: 'Berlin', lat: 52.5238, lon: 13.3996, info: '' },
    info: '',
    flag: 'maps/world/flags/de.svg'
  },
  'Djibouti': {
    capital: { name: 'Djibouti', lat: 11.595, lon: 43.148, info: '' },
    info: 'Formerly called French Somaliland, then the French Territory of the Afars and the Issas (until 1977).',
    flag: 'maps/world/flags/dj.svg'
  },
  'Dominica': {
    capital: { name: 'Roseau', lat: 15.301, lon: -61.387, info: '' },
    info: '',
    flag: 'maps/world/flags/dm.svg'
  },
  'Denmark': {
    capital: { name: 'Copenhagen', lat: 55.6805, lon: 12.5615, info: '' },
    info: 'The Faroe Islands and Greenland are separate places on the maps of all countries and territories. Greenland, the largest island in the world, is part of the Kingdom of Denmark but governs itself; geographically it is part of North America. The Faroe Islands govern themselves too.',
    flag: 'maps/world/flags/dk.svg'
  },
  'Dominican Republic': {
    capital: { name: 'Santo Domingo', lat: 18.4707, lon: -69.9297, info: '' },
    info: '',
    flag: 'maps/world/flags/do.svg'
  },
  'Algeria': {
    capital: { name: 'Algiers', lat: 36.765, lon: 3.0486, info: '' },
    info: '',
    flag: 'maps/world/flags/dz.svg'
  },
  'Ecuador': {
    capital: { name: 'Quito', lat: -0.213, lon: -78.502, info: '' },
    info: 'The Galápagos Islands are a separate place on the maps of all countries and territories.',
    flag: 'maps/world/flags/ec.svg'
  },
  'Egypt': {
    capital: { name: 'Cairo', lat: 30.0519, lon: 31.248, info: '' },
    info: 'Cairo is the capital. A planned New Capital is being built to the east of Cairo, and much of the government has moved there.',
    flag: 'maps/world/flags/eg.svg'
  },
  'Eritrea': {
    capital: { name: 'Asmara', lat: 15.3333, lon: 38.9333, info: '' },
    info: '',
    flag: 'maps/world/flags/er.svg'
  },
  'Spain': {
    capital: { name: 'Madrid', lat: 40.402, lon: -3.6853, info: '' },
    info: 'The Balearic Islands, the Canary Islands, Ceuta, and Melilla are separate places on the maps of all countries and territories.',
    flag: 'maps/world/flags/es.svg'
  },
  'Estonia': {
    capital: { name: 'Tallinn', lat: 59.4339, lon: 24.728, info: '' },
    info: '',
    flag: 'maps/world/flags/ee.svg'
  },
  'Ethiopia': {
    capital: { name: 'Addis Ababa', lat: 9.0353, lon: 38.6981, info: '' },
    info: '',
    flag: 'maps/world/flags/et.svg'
  },
  'Finland': {
    capital: { name: 'Helsinki', lat: 60.1638, lon: 24.9325, info: '' },
    info: 'The Åland Islands are a separate place on the maps of all countries and territories.',
    flag: 'maps/world/flags/fi.svg'
  },
  'Fiji': {
    capital: { name: 'Suva', lat: -18.133, lon: 178.4417, info: '' },
    info: '',
    flag: 'maps/world/flags/fj.svg'
  },
  'Falkland Islands': {
    info: 'A British overseas territory in the South Atlantic. Argentina claims the islands, which it calls the Islas Malvinas; the two countries fought a war over them in 1982.',
    flag: 'maps/world/flags/fk.svg',
    claimed_by: ['United Kingdom', 'Argentina']
  },
  'France': {
    capital: { name: 'Paris', lat: 48.8581, lon: 2.353, info: '' },
    info: 'Corsica, French Guiana, French Polynesia, Guadeloupe, Martinique, Mayotte, New Caledonia, Réunion, Saint Barthélemy, Saint Martin, Saint Pierre and Miquelon, and Wallis and Futuna are separate places on the maps of all countries and territories.',
    flag: 'maps/world/flags/fr.svg'
  },
  'Faroe Islands': {
    info: '',
    flag: 'maps/world/flags/fo.svg'
  },
  'Micronesia': {
    capital: { name: 'Palikir', lat: 6.9166, lon: 158.15, info: '' },
    info: '',
    flag: 'maps/world/flags/fm.svg'
  },
  'Gabon': {
    capital: { name: 'Libreville', lat: 0.3854, lon: 9.458, info: '' },
    info: '',
    flag: 'maps/world/flags/ga.svg'
  },
  'United Kingdom': {
    capital: { name: 'London', lat: 51.5019, lon: -0.1187, info: '' },
    info: 'Anguilla, Bermuda, the British Virgin Islands, the Cayman Islands, the Falkland Islands, Gibraltar, Guernsey, the Outer Hebrides, the Isle of Man, Jersey, Montserrat, the Orkney Islands, the Pitcairn Islands, Saint Helena, the Shetland Islands, Tristan da Cunha, and the Turks and Caicos Islands are separate places on the maps of all countries and territories.',
    flag: 'maps/world/flags/gb.svg'
  },
  'Georgia': {
    capital: { name: 'Tbilisi', lat: 41.727, lon: 44.7888, info: '' },
    info: 'On the maps of UN countries, Abkhazia and South Ossetia are part of Georgia; on the maps of all countries and territories they are separate places.',
    flag: 'maps/world/flags/ge.svg'
  },
  'Guernsey': {
    info: '',
    flag: 'maps/world/flags/gg.svg'
  },
  'Ghana': {
    capital: { name: 'Accra', lat: 5.552, lon: -0.2187, info: '' },
    info: 'Formerly called the Gold Coast (until 1957).',
    flag: 'maps/world/flags/gh.svg'
  },
  'Gibraltar': {
    info: 'A British overseas territory at the southern tip of Spain. Spain claims it.',
    flag: 'maps/world/flags/gi.svg',
    claimed_by: ['United Kingdom', 'Spain']
  },
  'Guinea': {
    capital: { name: 'Conakry', lat: 9.5335, lon: -13.6822, info: '' },
    info: '',
    flag: 'maps/world/flags/gn.svg'
  },
  'The Gambia': {
    capital: { name: 'Banjul', lat: 13.4539, lon: -16.5917, info: '' },
    info: '',
    flag: 'maps/world/flags/gm.svg'
  },
  'Guinea-Bissau': {
    capital: { name: 'Bissau', lat: 11.865, lon: -15.5984, info: '' },
    info: '',
    flag: 'maps/world/flags/gw.svg'
  },
  'Equatorial Guinea': {
    capital: { name: 'Ciudad de la Paz', lat: 1.5889, lon: 10.8225, info: '' },
    info: 'Formerly called Spanish Guinea (until 1968). Ciudad de la Paz, also known as Djibloho or Oyala, became the capital in January 2026 and is still being built; the previous capital was Malabo.',
    flag: 'maps/world/flags/gq.svg'
  },
  'Greece': {
    capital: { name: 'Athens', lat: 37.9853, lon: 23.7314, info: '' },
    info: 'Crete is a separate place on the maps of all countries and territories.',
    flag: 'maps/world/flags/gr.svg'
  },
  'Grenada': {
    capital: { name: 'Saint George\'s', lat: 12.0526, lon: -61.7416, info: '' },
    info: '',
    flag: 'maps/world/flags/gd.svg'
  },
  'Greenland': {
    info: 'An autonomous territory of Denmark. Geographically it is part of North America.',
    flag: 'maps/world/flags/gl.svg'
  },
  'Guatemala': {
    capital: { name: 'Guatemala City', lat: 14.6231, lon: -90.5289, info: '' },
    info: '',
    flag: 'maps/world/flags/gt.svg'
  },
  'Guam': {
    info: 'A territory of the United States.',
    flag: 'maps/world/flags/gu.svg'
  },
  'Guyana': {
    capital: { name: 'Georgetown', lat: 6.802, lon: -58.167, info: '' },
    info: 'Formerly called British Guiana (until 1966).',
    flag: 'maps/world/flags/gy.svg'
  },
  'Hong Kong': {
    info: '',
    flag: 'maps/world/flags/hk.svg'
  },
  'Honduras': {
    capital: { name: 'Tegucigalpa', lat: 14.104, lon: -87.2195, info: '' },
    info: '',
    flag: 'maps/world/flags/hn.svg'
  },
  'Croatia': {
    capital: { name: 'Zagreb', lat: 45.8, lon: 16, info: '' },
    info: '',
    flag: 'maps/world/flags/hr.svg'
  },
  'Haiti': {
    capital: { name: 'Port-au-Prince', lat: 18.543, lon: -72.338, info: '' },
    info: '',
    flag: 'maps/world/flags/ht.svg'
  },
  'Hungary': {
    capital: { name: 'Budapest', lat: 47.502, lon: 19.0814, info: '' },
    info: '',
    flag: 'maps/world/flags/hu.svg'
  },
  'Indonesia': {
    capital: { name: 'Jakarta', lat: -6.1725, lon: 106.8275, info: '' },
    info: 'Jakarta is the capital. A new capital, Nusantara, is being built on Borneo; the move is planned but hasn\'t happened yet.',
    flag: 'maps/world/flags/id.svg'
  },
  'Isle of Man': {
    info: '',
    flag: 'maps/world/flags/im.svg'
  },
  'India': {
    capital: { name: 'New Delhi', lat: 28.6, lon: 77.2, info: '' },
    info: 'The Andaman and Nicobar Islands and Lakshadweep are separate places on the maps of all countries and territories. There, Kashmir is one place, with the parts that India, Pakistan, and China hold.',
    flag: 'maps/world/flags/in.svg'
  },
  'Ireland': {
    capital: { name: 'Dublin', lat: 53.3467, lon: -6.257, info: '' },
    info: '',
    flag: 'maps/world/flags/ie.svg'
  },
  'Iran': {
    capital: { name: 'Tehran', lat: 35.6739, lon: 51.4224, info: '' },
    info: 'Called Persia in English until 1935. Tehran is the capital; the government has proposed moving it to the Makran coast in the south, but no move has begun.',
    flag: 'maps/world/flags/ir.svg'
  },
  'Iraq': {
    capital: { name: 'Baghdad', lat: 33.3406, lon: 44.3919, info: '' },
    info: 'The Kurdistan Region is a separate place on the maps of all countries and territories. Kirkuk and some other areas are claimed by both the Kurdistan Region and Iraq\'s government; on these maps they are part of Iraq.',
    flag: 'maps/world/flags/iq.svg'
  },
  'Iceland': {
    capital: { name: 'Reykjavík', lat: 64.1435, lon: -21.9365, info: '' },
    info: '',
    flag: 'maps/world/flags/is.svg'
  },
  'Israel': {
    capital: { name: 'West Jerusalem', lat: 31.7767, lon: 35.2059, info: '' },
    info: 'Israel considers all of Jerusalem its capital; its government and parliament sit in West Jerusalem. Israel has occupied East Jerusalem since 1967, and its annexation of it is not recognised internationally; most countries keep their embassies in Tel Aviv. The Golan Heights, which Israel holds and Syria claims, are a separate place on the maps of all countries and territories.',
    flag: 'maps/world/flags/il.svg'
  },
  'Italy': {
    capital: { name: 'Rome', lat: 41.8979, lon: 12.4813, info: '' },
    info: 'Sardinia and Sicily are separate places on the maps of all countries and territories.',
    flag: 'maps/world/flags/it.svg'
  },
  'Jamaica': {
    capital: { name: 'Kingston', lat: 17.9771, lon: -76.7674, info: '' },
    info: '',
    flag: 'maps/world/flags/jm.svg'
  },
  'Jersey': {
    info: '',
    flag: 'maps/world/flags/je.svg'
  },
  'Jordan': {
    capital: { name: 'Amman', lat: 31.952, lon: 35.9314, info: '' },
    info: '',
    flag: 'maps/world/flags/jo.svg'
  },
  'Japan': {
    capital: { name: 'Tokyo', lat: 35.687, lon: 139.7495, info: '' },
    info: 'The Ryukyu Islands are a separate place on the maps of all countries and territories. The Ogasawara (Bonin) Islands are a separate place on the maps of all countries and territories, and on the Oceania maps. Japan claims the four southern Kuril Islands (its Northern Territories), which Russia holds.',
    flag: 'maps/world/flags/jp.svg'
  },
  'Kazakhstan': {
    capital: { name: 'Astana', lat: 51.1694, lon: 71.4491, info: '' },
    info: 'Astana has been the capital since 1997 (before that it was Almaty); it was called Nur-Sultan from 2019 to 2022.',
    flag: 'maps/world/flags/kz.svg'
  },
  'Kenya': {
    capital: { name: 'Nairobi', lat: -1.2814, lon: 36.8147, info: '' },
    info: '',
    flag: 'maps/world/flags/ke.svg'
  },
  'Kyrgyzstan': {
    capital: { name: 'Bishkek', lat: 42.875, lon: 74.5833, info: '' },
    info: 'Formerly called Kirghizia (until 1991).',
    flag: 'maps/world/flags/kg.svg'
  },
  'Cambodia': {
    capital: { name: 'Phnom Penh', lat: 11.552, lon: 104.9147, info: '' },
    info: 'Called Kampuchea from 1975 to 1989.',
    flag: 'maps/world/flags/kh.svg'
  },
  'Kiribati': {
    capital: { name: 'Tarawa', lat: 1.3382, lon: 173.0176, info: '' },
    info: 'Formerly the Gilbert Islands (until 1979).',
    flag: 'maps/world/flags/ki.svg'
  },
  'Saint Kitts and Nevis': {
    capital: { name: 'Basseterre', lat: 17.302, lon: -62.717, info: '' },
    info: '',
    flag: 'maps/world/flags/kn.svg'
  },
  'South Korea': {
    capital: { name: 'Seoul', lat: 37.5683, lon: 126.9978, info: '' },
    info: 'Seoul is the capital. Many government ministries have moved to Sejong, a city built to be the administrative capital. Jeju is a separate place on the maps of all countries and territories.',
    flag: 'maps/world/flags/kr.svg'
  },
  'Kosovo': {
    capital: { name: 'Pristina', lat: 42.6667, lon: 21.166, info: '' },
    info: 'It declared independence from Serbia in 2008. Many countries recognise it; Serbia does not, and claims it.',
    flag: 'maps/world/flags/xk.svg',
    claimed_by: ['Serbia']
  },
  'Kuwait': {
    capital: { name: 'Kuwait City', lat: 29.3717, lon: 47.9764, info: '' },
    info: '',
    flag: 'maps/world/flags/kw.svg'
  },
  'Laos': {
    capital: { name: 'Vientiane', lat: 17.9667, lon: 102.6, info: '' },
    info: '',
    flag: 'maps/world/flags/la.svg'
  },
  'Lebanon': {
    capital: { name: 'Beirut', lat: 33.8739, lon: 35.5078, info: '' },
    info: '',
    flag: 'maps/world/flags/lb.svg'
  },
  'Liberia': {
    capital: { name: 'Monrovia', lat: 6.3146, lon: -10.7997, info: '' },
    info: '',
    flag: 'maps/world/flags/lr.svg'
  },
  'Libya': {
    capital: { name: 'Tripoli', lat: 32.8925, lon: 13.18, info: '' },
    info: '',
    flag: 'maps/world/flags/ly.svg'
  },
  'Saint Lucia': {
    capital: { name: 'Castries', lat: 14.0079, lon: -60.9929, info: '' },
    info: '',
    flag: 'maps/world/flags/lc.svg'
  },
  'Liechtenstein': {
    capital: { name: 'Vaduz', lat: 47.1337, lon: 9.5167, info: '' },
    info: '',
    flag: 'maps/world/flags/li.svg'
  },
  'Sri Lanka': {
    capital: { name: 'Sri Jayawardenepura Kotte', lat: 6.9108, lon: 79.8878, info: '' },
    info: 'Formerly called Ceylon (until 1972). Sri Jayawardenepura Kotte is the official capital, where parliament meets; Colombo, next to it, is the largest city and where most of the government works.',
    flag: 'maps/world/flags/lk.svg'
  },
  'Lesotho': {
    capital: { name: 'Maseru', lat: -29.3167, lon: 27.4833, info: '' },
    info: 'Formerly called Basutoland (until 1966).',
    flag: 'maps/world/flags/ls.svg'
  },
  'Lithuania': {
    capital: { name: 'Vilnius', lat: 54.6834, lon: 25.3166, info: '' },
    info: '',
    flag: 'maps/world/flags/lt.svg'
  },
  'Luxembourg': {
    capital: { name: 'Luxembourg', lat: 49.6117, lon: 6.13, info: '' },
    info: '',
    flag: 'maps/world/flags/lu.svg'
  },
  'Latvia': {
    capital: { name: 'Riga', lat: 56.95, lon: 24.1, info: '' },
    info: '',
    flag: 'maps/world/flags/lv.svg'
  },
  'Macau': {
    info: '',
    flag: 'maps/world/flags/mo.svg'
  },
  'Saint Martin': {
    info: 'The northern part of the island of Saint Martin, a French overseas collectivity. The island is shared with Sint Maarten, in the south, which is part of the Kingdom of the Netherlands.',
    flag: ''
  },
  'Morocco': {
    capital: { name: 'Rabat', lat: 34.0253, lon: -6.8364, info: '' },
    info: '',
    flag: 'maps/world/flags/ma.svg'
  },
  'Monaco': {
    capital: { name: 'Monaco', lat: 43.7396, lon: 7.4069, info: '' },
    info: '',
    flag: 'maps/world/flags/mc.svg'
  },
  'Moldova': {
    capital: { name: 'Chișinău', lat: 47.005, lon: 28.8577, info: '' },
    info: 'Formerly called Moldavia (until 1991). Gagauzia is a separate place on the maps of all countries and territories. On the maps of UN countries, Transnistria is part of Moldova; on the maps of all countries and territories it is a separate place.',
    flag: 'maps/world/flags/md.svg'
  },
  'Madagascar': {
    capital: { name: 'Antananarivo', lat: -18.9147, lon: 47.5147, info: '' },
    info: 'Called the Malagasy Republic from 1958 to 1975.',
    flag: 'maps/world/flags/mg.svg'
  },
  'Maldives': {
    capital: { name: 'Malé', lat: 4.172, lon: 73.5089, info: '' },
    info: '',
    flag: 'maps/world/flags/mv.svg'
  },
  'Mexico': {
    capital: { name: 'Mexico City', lat: 19.4444, lon: -99.1329, info: '' },
    info: '',
    flag: 'maps/world/flags/mx.svg'
  },
  'Marshall Islands': {
    capital: { name: 'Majuro', lat: 7.103, lon: 171.38, info: '' },
    info: '',
    flag: 'maps/world/flags/mh.svg'
  },
  'North Macedonia': {
    capital: { name: 'Skopje', lat: 42, lon: 21.4335, info: '' },
    info: 'Called Macedonia until 2019.',
    flag: 'maps/world/flags/mk.svg'
  },
  'Mali': {
    capital: { name: 'Bamako', lat: 12.652, lon: -8.002, info: '' },
    info: 'Formerly called French Sudan (until 1960).',
    flag: 'maps/world/flags/ml.svg'
  },
  'Malta': {
    capital: { name: 'Valletta', lat: 35.8997, lon: 14.5147, info: '' },
    info: '',
    flag: 'maps/world/flags/mt.svg'
  },
  'Myanmar': {
    capital: { name: 'Naypyidaw', lat: 19.745, lon: 96.1297, info: '' },
    info: 'Formerly called Burma (the name changed in 1989, and some countries still use it). Naypyidaw has been the capital since 2005; before that it was Yangon (Rangoon), the largest city.',
    flag: 'maps/world/flags/mm.svg'
  },
  'Montenegro': {
    capital: { name: 'Podgorica', lat: 42.466, lon: 19.2663, info: '' },
    info: 'Podgorica is the capital; Cetinje, the old royal capital, still has the president\'s official residence.',
    flag: 'maps/world/flags/me.svg'
  },
  'Mongolia': {
    capital: { name: 'Ulaanbaatar', lat: 47.9186, lon: 106.9147, info: '' },
    info: '',
    flag: 'maps/world/flags/mn.svg'
  },
  'Northern Mariana Islands': {
    info: 'A territory of the United States.',
    flag: 'maps/world/flags/mp.svg'
  },
  'Mozambique': {
    capital: { name: 'Maputo', lat: -25.9533, lon: 32.5872, info: '' },
    info: '',
    flag: 'maps/world/flags/mz.svg'
  },
  'Mauritania': {
    capital: { name: 'Nouakchott', lat: 18.0864, lon: -15.9753, info: '' },
    info: '',
    flag: 'maps/world/flags/mr.svg'
  },
  'Montserrat': {
    info: '',
    flag: 'maps/world/flags/ms.svg'
  },
  'Mauritius': {
    capital: { name: 'Port Louis', lat: -20.1666, lon: 57.5, info: '' },
    info: '',
    flag: 'maps/world/flags/mu.svg'
  },
  'Malawi': {
    capital: { name: 'Lilongwe', lat: -13.9833, lon: 33.7833, info: '' },
    info: 'Formerly called Nyasaland (until 1964).',
    flag: 'maps/world/flags/mw.svg'
  },
  'Malaysia': {
    capital: { name: 'Kuala Lumpur', lat: 3.1398, lon: 101.6887, info: '' },
    info: 'Kuala Lumpur is the capital; most of the government has moved to Putrajaya, nearby.',
    flag: 'maps/world/flags/my.svg'
  },
  'Namibia': {
    capital: { name: 'Windhoek', lat: -22.57, lon: 17.0835, info: '' },
    info: 'Formerly called South West Africa (until 1990).',
    flag: 'maps/world/flags/na.svg'
  },
  'New Caledonia': {
    info: 'A French overseas collectivity.',
    flag: 'maps/world/flags/nc.svg'
  },
  'Niger': {
    capital: { name: 'Niamey', lat: 13.5187, lon: 2.1147, info: '' },
    info: '',
    flag: 'maps/world/flags/ne.svg'
  },
  'Norfolk Island': {
    info: 'An external territory of Australia.',
    flag: 'maps/world/flags/nf.svg'
  },
  'Nigeria': {
    capital: { name: 'Abuja', lat: 9.0833, lon: 7.5333, info: '' },
    info: '',
    flag: 'maps/world/flags/ng.svg'
  },
  'Nicaragua': {
    capital: { name: 'Managua', lat: 12.155, lon: -86.2704, info: '' },
    info: '',
    flag: 'maps/world/flags/ni.svg'
  },
  'Niue': {
    info: 'Self-governing in free association with New Zealand.',
    flag: 'maps/world/flags/nu.svg'
  },
  'Netherlands': {
    capital: { name: 'Amsterdam', lat: 52.3676, lon: 4.9041, info: '' },
    info: 'Often called Holland, which is really the name of two of its provinces; since 2020 the government uses only "the Netherlands" for the whole country. Amsterdam is the capital; the government, the parliament, and the king work in The Hague. Aruba, Bonaire, Curaçao, Saba, Sint Eustatius, and Sint Maarten are separate places on the maps of all countries and territories.',
    flag: 'maps/world/flags/nl.svg'
  },
  'Norway': {
    capital: { name: 'Oslo', lat: 59.9186, lon: 10.748, info: '' },
    info: 'Svalbard is a separate place on the maps of all countries and territories.',
    flag: 'maps/world/flags/no.svg'
  },
  'Nepal': {
    capital: { name: 'Kathmandu', lat: 27.7186, lon: 85.3147, info: '' },
    info: '',
    flag: 'maps/world/flags/np.svg'
  },
  'Nauru': {
    capital: { name: 'Yaren', lat: -0.5477, lon: 166.9209, info: '' },
    info: '',
    flag: 'maps/world/flags/nr.svg'
  },
  'New Zealand': {
    capital: { name: 'Wellington', lat: -41.2921, lon: 174.7772, info: '' },
    info: 'The Cook Islands, Niue, and Tokelau are separate places on the maps of all countries and territories.',
    flag: 'maps/world/flags/nz.svg'
  },
  'Oman': {
    capital: { name: 'Muscat', lat: 23.5852, lon: 58.3783, info: '' },
    info: '',
    flag: 'maps/world/flags/om.svg'
  },
  'Pakistan': {
    capital: { name: 'Islamabad', lat: 33.6894, lon: 73.0806, info: '' },
    info: 'On the maps of all countries and territories, Kashmir is one place, with the parts that India, Pakistan, and China hold.',
    flag: 'maps/world/flags/pk.svg'
  },
  'Panama': {
    capital: { name: 'Panama City', lat: 8.97, lon: -79.535, info: '' },
    info: '',
    flag: 'maps/world/flags/pa.svg'
  },
  'Pitcairn Islands': {
    info: 'A British overseas territory.',
    flag: 'maps/world/flags/pn.svg'
  },
  'Peru': {
    capital: { name: 'Lima', lat: -12.0461, lon: -77.052, info: '' },
    info: '',
    flag: 'maps/world/flags/pe.svg'
  },
  'Philippines': {
    capital: { name: 'Manila', lat: 14.6061, lon: 120.9803, info: '' },
    info: 'Bangsamoro is a separate place on the maps of all countries and territories.',
    flag: 'maps/world/flags/ph.svg'
  },
  'Palau': {
    capital: { name: 'Ngerulmud', lat: 7.5006, lon: 134.6242, info: '' },
    info: 'Ngerulmud, in Melekeok State, has been the capital since 2006; before that it was Koror.',
    flag: 'maps/world/flags/pw.svg'
  },
  'Papua New Guinea': {
    capital: { name: 'Port Moresby', lat: -9.4647, lon: 147.1925, info: '' },
    info: 'Bougainville is a separate place on the maps of all countries and territories.',
    flag: 'maps/world/flags/pg.svg'
  },
  'Poland': {
    capital: { name: 'Warsaw', lat: 52.2309, lon: 21.0053, info: '' },
    info: '',
    flag: 'maps/world/flags/pl.svg'
  },
  'Puerto Rico': {
    info: '',
    flag: 'maps/world/flags/pr.svg'
  },
  'North Korea': {
    capital: { name: 'Pyongyang', lat: 39.0214, lon: 125.7527, info: '' },
    info: '',
    flag: 'maps/world/flags/kp.svg'
  },
  'Portugal': {
    capital: { name: 'Lisbon', lat: 38.7247, lon: -9.1468, info: '' },
    info: 'The Azores and Madeira are separate places on the maps of all countries and territories.',
    flag: 'maps/world/flags/pt.svg'
  },
  'Paraguay': {
    capital: { name: 'Asunción', lat: -25.2907, lon: -57.6258, info: '' },
    info: '',
    flag: 'maps/world/flags/py.svg'
  },
  'Palestine': {
    capital: { name: 'Ramallah', lat: 31.9038, lon: 35.2034, info: '' },
    info: 'Palestine declares East Jerusalem its capital; the Palestinian Authority\'s government works in Ramallah.',
    flag: 'maps/world/flags/ps.svg'
  },
  'French Polynesia': {
    info: 'A French overseas collectivity.',
    flag: 'maps/world/flags/pf.svg'
  },
  'Qatar': {
    capital: { name: 'Doha', lat: 25.2866, lon: 51.533, info: '' },
    info: '',
    flag: 'maps/world/flags/qa.svg'
  },
  'Romania': {
    capital: { name: 'Bucharest', lat: 44.4353, lon: 26.098, info: '' },
    info: '',
    flag: 'maps/world/flags/ro.svg'
  },
  'Russia': {
    capital: { name: 'Moscow', lat: 55.7541, lon: 37.6136, info: '' },
    info: 'Kaliningrad, and Sakhalin and the Kuril Islands, are separate places on the maps of all countries and territories.',
    flag: 'maps/world/flags/ru.svg'
  },
  'Rwanda': {
    capital: { name: 'Kigali', lat: -1.9516, lon: 30.0586, info: '' },
    info: '',
    flag: 'maps/world/flags/rw.svg'
  },
  'Western Sahara': {
    capital: { name: 'Tifariti', lat: 26.1581, lon: -10.5669, info: '' },
    info: 'A disputed territory. Morocco controls most of it. The Sahrawi Arab Democratic Republic, a member of the African Union, claims all of it and controls a strip in the east. On the maps of UN countries it is grey. The Sahrawi Republic claims Laayoune (El Aaiún), which Morocco controls, as its capital; its temporary capital is Tifariti (Bir Lehlou until 2008).',
    flag: 'maps/world/flags/eh.svg',
    claimed_by: ['Morocco']
  },
  'Saudi Arabia': {
    capital: { name: 'Riyadh', lat: 24.6345, lon: 46.7205, info: '' },
    info: '',
    flag: 'maps/world/flags/sa.svg'
  },
  'Sudan': {
    capital: { name: 'Khartoum', lat: 15.59, lon: 32.5322, info: '' },
    info: '',
    flag: 'maps/world/flags/sd.svg'
  },
  'South Sudan': {
    capital: { name: 'Juba', lat: 4.83, lon: 31.58, info: '' },
    info: '',
    flag: 'maps/world/flags/ss.svg'
  },
  'Senegal': {
    capital: { name: 'Dakar', lat: 14.7178, lon: -17.4751, info: '' },
    info: '',
    flag: 'maps/world/flags/sn.svg'
  },
  'Singapore': {
    capital: { name: 'Singapore', lat: 1.295, lon: 103.8539, info: '' },
    info: '',
    flag: 'maps/world/flags/sg.svg'
  },
  'Solomon Islands': {
    capital: { name: 'Honiara', lat: -9.438, lon: 159.9498, info: '' },
    info: '',
    flag: 'maps/world/flags/sb.svg'
  },
  'Sierra Leone': {
    capital: { name: 'Freetown', lat: 8.472, lon: -13.2362, info: '' },
    info: '',
    flag: 'maps/world/flags/sl.svg'
  },
  'El Salvador': {
    capital: { name: 'San Salvador', lat: 13.7033, lon: -89.2156, info: '' },
    info: '',
    flag: 'maps/world/flags/sv.svg'
  },
  'San Marino': {
    capital: { name: 'San Marino', lat: 43.9361, lon: 12.4418, info: '' },
    info: '',
    flag: 'maps/world/flags/sm.svg'
  },
  'Somalia': {
    capital: { name: 'Mogadishu', lat: 2.0686, lon: 45.3647, info: '' },
    info: '',
    flag: 'maps/world/flags/so.svg'
  },
  'Saint Pierre and Miquelon': {
    info: '',
    flag: 'maps/world/flags/pm.svg'
  },
  'Serbia': {
    capital: { name: 'Belgrade', lat: 44.8206, lon: 20.466, info: '' },
    info: '',
    flag: 'maps/world/flags/rs.svg'
  },
  'São Tomé and Príncipe': {
    capital: { name: 'São Tomé', lat: 0.3375, lon: 6.7296, info: '' },
    info: '',
    flag: 'maps/world/flags/st.svg'
  },
  'Suriname': {
    capital: { name: 'Paramaribo', lat: 5.835, lon: -55.167, info: '' },
    info: 'Formerly called Dutch Guiana (until 1975).',
    flag: 'maps/world/flags/sr.svg'
  },
  'Slovakia': {
    capital: { name: 'Bratislava', lat: 48.15, lon: 17.117, info: '' },
    info: '',
    flag: 'maps/world/flags/sk.svg'
  },
  'Slovenia': {
    capital: { name: 'Ljubljana', lat: 46.0553, lon: 14.515, info: '' },
    info: '',
    flag: 'maps/world/flags/si.svg'
  },
  'Sweden': {
    capital: { name: 'Stockholm', lat: 59.3241, lon: 18.0663, info: '' },
    info: '',
    flag: 'maps/world/flags/se.svg'
  },
  'Eswatini': {
    capital: { name: 'Mbabane', lat: -26.3167, lon: 31.1333, info: '' },
    info: 'Formerly called Swaziland (until 2018). Mbabane is the seat of government; Lobamba is the royal and legislative capital.',
    flag: 'maps/world/flags/sz.svg'
  },
  'Seychelles': {
    capital: { name: 'Victoria', lat: -4.6166, lon: 55.45, info: '' },
    info: '',
    flag: 'maps/world/flags/sc.svg'
  },
  'Syria': {
    capital: { name: 'Damascus', lat: 33.502, lon: 36.2981, info: '' },
    info: 'The Golan Heights, which Israel has held since 1967 and Syria claims, are grey on the maps of UN countries and a separate place on the maps of all countries and territories.',
    flag: 'maps/world/flags/sy.svg'
  },
  'Turks and Caicos Islands': {
    info: '',
    flag: 'maps/world/flags/tc.svg'
  },
  'Chad': {
    capital: { name: 'N\'Djamena', lat: 12.115, lon: 15.0472, info: '' },
    info: '',
    flag: 'maps/world/flags/td.svg'
  },
  'Togo': {
    capital: { name: 'Lomé', lat: 6.1339, lon: 1.2208, info: '' },
    info: '',
    flag: 'maps/world/flags/tg.svg'
  },
  'Thailand': {
    capital: { name: 'Bangkok', lat: 13.7519, lon: 100.5147, info: '' },
    info: 'Formerly called Siam (until 1939).',
    flag: 'maps/world/flags/th.svg'
  },
  'Tajikistan': {
    capital: { name: 'Dushanbe', lat: 38.56, lon: 68.7739, info: '' },
    info: '',
    flag: 'maps/world/flags/tj.svg'
  },
  'Turkmenistan': {
    capital: { name: 'Ashgabat', lat: 37.95, lon: 58.3833, info: '' },
    info: '',
    flag: 'maps/world/flags/tm.svg'
  },
  'Timor-Leste': {
    capital: { name: 'Dili', lat: -8.5594, lon: 125.5795, info: '' },
    info: 'Also known as East Timor.',
    flag: 'maps/world/flags/tl.svg'
  },
  'Tonga': {
    capital: { name: 'Nuku\'alofa', lat: -21.1385, lon: -175.2206, info: '' },
    info: '',
    flag: 'maps/world/flags/to.svg'
  },
  'Trinidad and Tobago': {
    capital: { name: 'Port-of-Spain', lat: 10.652, lon: -61.517, info: '' },
    info: 'One of the Lesser Antilles, just off the coast of South America.',
    flag: 'maps/world/flags/tt.svg'
  },
  'Tunisia': {
    capital: { name: 'Tunis', lat: 36.8028, lon: 10.1797, info: '' },
    info: '',
    flag: 'maps/world/flags/tn.svg'
  },
  'Türkiye': {
    capital: { name: 'Ankara', lat: 39.9292, lon: 32.8624, info: '' },
    info: 'Formerly called Turkey in English: the country asked to be called Türkiye in 2022.',
    flag: 'maps/world/flags/tr.svg'
  },
  'Tuvalu': {
    capital: { name: 'Funafuti', lat: -8.5167, lon: 179.2166, info: '' },
    info: 'Formerly the Ellice Islands (until 1978).',
    flag: 'maps/world/flags/tv.svg'
  },
  'Taiwan': {
    capital: { name: 'Taipei', lat: 25.0358, lon: 121.5683, info: '' },
    info: 'Governed by the Republic of China since 1949. The People\'s Republic of China claims it.',
    flag: 'maps/world/flags/tw.svg',
    claimed_by: ['China']
  },
  'Tanzania': {
    capital: { name: 'Dodoma', lat: -6.163, lon: 35.7516, info: '' },
    info: 'Formed in 1964, when Tanganyika and Zanzibar united. Dodoma is the capital; Dar es Salaam, the former capital, is the largest city. Zanzibar is a separate place on the maps of all countries and territories.',
    flag: 'maps/world/flags/tz.svg'
  },
  'Uganda': {
    capital: { name: 'Kampala', lat: 0.3186, lon: 32.5814, info: '' },
    info: '',
    flag: 'maps/world/flags/ug.svg'
  },
  'Ukraine': {
    capital: { name: 'Kyiv', lat: 50.4353, lon: 30.5147, info: '' },
    info: '',
    flag: 'maps/world/flags/ua.svg'
  },
  'Uruguay': {
    capital: { name: 'Montevideo', lat: -34.9054, lon: -56.1868, info: '' },
    info: '',
    flag: 'maps/world/flags/uy.svg'
  },
  'United States': {
    capital: { name: 'Washington, D.C.', lat: 38.9015, lon: -77.0114, info: '' },
    info: 'Alaska, American Samoa, Guam, Hawaii, the Northern Mariana Islands, Puerto Rico, and the U.S. Virgin Islands are separate places on the maps of all countries and territories.',
    flag: 'maps/world/flags/us.svg'
  },
  'Uzbekistan': {
    capital: { name: 'Tashkent', lat: 41.3038, lon: 69.2688, info: '' },
    info: 'Karakalpakstan is a separate place on the maps of all countries and territories.',
    flag: 'maps/world/flags/uz.svg'
  },
  'Vatican City': {
    capital: { name: 'Vatican City', lat: 41.9029, lon: 12.4534, info: '', twin: 'Italy' },
    info: 'A city-state inside Rome, the smallest country in the world. Its capital is Vatican City itself: in the Capitals game it shares Rome\'s circle, which stands for both capitals.',
    flag: 'maps/world/flags/va.svg'
  },
  'Saint Vincent and the Grenadines': {
    capital: { name: 'Kingstown', lat: 13.1558, lon: -61.2202, info: '' },
    info: '',
    flag: 'maps/world/flags/vc.svg'
  },
  'Venezuela': {
    capital: { name: 'Caracas', lat: 10.5029, lon: -66.919, info: '' },
    info: '',
    flag: 'maps/world/flags/ve.svg'
  },
  'British Virgin Islands': {
    info: '',
    flag: 'maps/world/flags/vg.svg'
  },
  'U.S. Virgin Islands': {
    info: '',
    flag: 'maps/world/flags/vi.svg'
  },
  'Vietnam': {
    capital: { name: 'Hanoi', lat: 21.0353, lon: 105.8481, info: '' },
    info: '',
    flag: 'maps/world/flags/vn.svg'
  },
  'Vanuatu': {
    capital: { name: 'Port Vila', lat: -17.7334, lon: 168.3166, info: '' },
    info: 'Formerly the New Hebrides (until 1980).',
    flag: 'maps/world/flags/vu.svg'
  },
  'Wallis and Futuna': {
    info: 'A French overseas collectivity.',
    flag: 'maps/world/flags/wf.svg'
  },
  'Samoa': {
    capital: { name: 'Apia', lat: -13.8357, lon: -171.7686, info: '' },
    info: 'Called Western Samoa until 1997.',
    flag: 'maps/world/flags/ws.svg'
  },
  'Yemen': {
    capital: { name: 'Sanaa', lat: 15.3567, lon: 44.2046, info: '' },
    info: 'The Socotra Archipelago is a separate place on the maps of all countries and territories.',
    flag: 'maps/world/flags/ye.svg'
  },
  'South Africa': {
    capital: { name: 'Pretoria', lat: -25.7461, lon: 28.1881, info: '' },
    info: 'South Africa has three capitals: Pretoria (the government), Cape Town (parliament) and Bloemfontein (the judicial capital). Johannesburg, the largest city, is not one of them.',
    flag: 'maps/world/flags/za.svg'
  },
  'Zambia': {
    capital: { name: 'Lusaka', lat: -15.4147, lon: 28.2814, info: '' },
    info: 'Formerly called Northern Rhodesia (until 1964).',
    flag: 'maps/world/flags/zm.svg'
  },
  'Zimbabwe': {
    capital: { name: 'Harare', lat: -17.8158, lon: 31.0428, info: '' },
    info: 'Formerly called Rhodesia (until 1980).',
    flag: 'maps/world/flags/zw.svg'
  },
  'French Guiana': {
    info: 'An overseas department and region of France, on the north coast of South America.',
    flag: 'maps/world/flags/gf.svg'
  },
  'Guadeloupe': {
    info: 'An overseas department and region of France.',
    flag: 'maps/world/flags/gp.svg'
  },
  'Martinique': {
    info: 'An overseas department and region of France.',
    flag: 'maps/world/flags/mq.svg'
  },
  'Réunion': {
    capital: { name: 'Saint-Denis', lat: -20.8789, lon: 55.4481, info: '' },
    info: 'An overseas department and region of France.',
    flag: 'maps/world/flags/re.svg'
  },
  'Mayotte': {
    capital: { name: 'Mamoudzou', lat: -12.7806, lon: 45.2278, info: '' },
    info: 'An overseas department and region of France. It is one of the Comoro Islands, and the Comoros claim it.',
    flag: 'maps/world/flags/yt.svg',
    claimed_by: ['France', 'Comoros']
  },
  'Svalbard': {
    info: 'Arctic islands, part of Norway.',
    flag: ''
  },
  'Bonaire': {
    info: 'A Dutch special municipality off the coast of Venezuela, one of the Lesser Antilles.',
    flag: 'maps/world/flags/bq.svg'
  },
  'Sint Eustatius': {
    info: 'A Dutch special municipality in the Caribbean, south-east of Saba and next to Saint Kitts.',
    flag: 'maps/world/flags/bq-se.svg'
  },
  'Christmas Island': {
    info: 'An Australian territory in the Indian Ocean, south of Java. It is on the Asian side of the Wallace Line (between Bali and Lombok), so it is on the Asia maps, though it is often listed with Australia in Oceania.',
    flag: 'maps/world/flags/cx.svg'
  },
  'Cocos (Keeling) Islands': {
    info: 'An Australian territory in the Indian Ocean, south-west of Sumatra. It is on the Asian side of the Wallace Line (between Bali and Lombok), so it is on the Asia maps, though it is often listed with Australia in Oceania.',
    flag: 'maps/world/flags/cc.svg'
  },
  'Tokelau': {
    info: 'A territory of New Zealand.',
    flag: 'maps/world/flags/tk.svg'
  },
  'Ceuta': {
    info: 'An autonomous city of Spain on the north coast of Africa. Morocco claims it.',
    flag: 'maps/world/flags/es-ce.svg',
    claimed_by: ['Spain', 'Morocco']
  },
  'Melilla': {
    info: 'An autonomous city of Spain on the north coast of Africa. Morocco claims it.',
    flag: 'maps/world/flags/es-ml.svg',
    claimed_by: ['Spain', 'Morocco']
  },
  'Canary Islands': {
    capital: { name: 'Las Palmas de Gran Canaria', lat: 28.1, lon: -15.4167, info: 'The Canary Islands have two capitals, Las Palmas de Gran Canaria and Santa Cruz de Tenerife; the bigger one is used here.' },
    info: 'An autonomous community of Spain.',
    flag: 'maps/world/flags/es-cn.svg'
  },
  'Madeira': {
    capital: { name: 'Funchal', lat: 32.65, lon: -16.9083, info: '' },
    info: 'An autonomous region of Portugal.',
    flag: 'maps/world/flags/pt-30.svg'
  },
  'Tristan da Cunha': {
    capital: { name: 'Edinburgh of the Seven Seas', lat: -37.0675, lon: -12.3105, info: '' },
    info: 'Part of the British overseas territory of Saint Helena, Ascension and Tristan da Cunha: the most remote inhabited island in the world.',
    flag: 'maps/world/flags/sh-ta.svg'
  },
  'Somaliland': {
    capital: { name: 'Hargeisa', lat: 9.56, lon: 44.065, info: '' },
    info: 'Declared itself independent of Somalia in 1991. Israel recognised it in December 2025, the first country to do so; most countries count it as part of Somalia.',
    flag: 'maps/world/flags/somaliland.svg',
    claimed_by: ['Somalia']
  },
  'Crimea': {
    info: 'A peninsula on the Black Sea, part of Ukraine; Russia has occupied it since 2014 and claims it. Its flag is used under both claims.',
    flag: 'maps/world/flags/ua-43.svg',
    claimed_by: ['Russia', 'Ukraine']
  },
  'Transnistria': {
    capital: { name: 'Tiraspol', lat: 46.8531, lon: 29.64, info: '' },
    info: 'A strip of land along the Dniester river, part of Moldova. It broke away in 1990-1992 and has governed itself since, with Russian troops based there. No UN member recognises it; most countries count it as part of Moldova.',
    flag: 'maps/world/flags/transnistria.svg',
    claimed_by: ['Moldova']
  },
  'Abkhazia': {
    capital: { name: 'Sukhumi', lat: 43.02, lon: 41.02, info: '' },
    info: 'On the Black Sea coast, part of Georgia. It broke away after a war in 1992-1993 and governs itself with Russia\'s support. Russia and a few other countries have recognised it as independent since 2008; most countries count it as part of Georgia.',
    flag: 'maps/world/flags/abkhazia.svg',
    claimed_by: ['Georgia']
  },
  'South Ossetia': {
    capital: { name: 'Tskhinvali', lat: 42.2325, lon: 43.975, info: '' },
    info: 'In the Caucasus mountains, part of Georgia. It broke away in 1991-1992 and governs itself with Russia\'s support. Russia and a few other countries have recognised it as independent since 2008; most countries count it as part of Georgia.',
    flag: 'maps/world/flags/south-ossetia.svg',
    claimed_by: ['Georgia']
  },
  'Kaliningrad': {
    info: 'Russia\'s exclave on the Baltic Sea, between Poland and Lithuania.',
    flag: 'maps/world/flags/ru-kgd.svg'
  },
  'Newfoundland': {
    info: 'The flag is the flag of the province of Newfoundland and Labrador, which also includes Labrador on the mainland. Newfoundland was a dominion of its own, like Canada, until it joined Canada in 1949.',
    flag: 'maps/world/flags/ca-nl.svg'
  },
  'Ryukyu Islands': {
    info: 'A chain of Japanese islands from Kyushu almost to Taiwan: the Amami Islands (part of Kagoshima Prefecture), the Okinawa Islands, and the Miyako and Yaeyama Islands. They were the Ryukyu Kingdom until Japan took it over in 1879. The flag is Okinawa Prefecture\'s, which does not cover the Amami Islands.',
    flag: 'maps/world/flags/jp-47.svg'
  },
  'Easter Island/Rapa Nui': {
    info: 'An island of Chile in the Pacific, 3,500 km off its coast, famous for its stone statues (moai). On the Oceania maps it is shown in a box at the east edge, at about its real latitude.',
    flag: 'maps/world/flags/cl-rapa-nui.svg'
  },
  'Sakhalin and the Kuril Islands': {
    info: 'Russia\'s Sakhalin Oblast: the island of Sakhalin and the Kuril Islands, a chain that runs to Japan\'s Hokkaido. Japan claims the four southern Kurils (its Northern Territories), which the Soviet Union took in 1945. The flag is the Sakhalin Oblast\'s.',
    flag: 'maps/world/flags/ru-sak.svg'
  },
  'Nakhchivan': {
    info: 'An exclave of Azerbaijan: an autonomous republic, cut off from the rest of the country by Armenia. It has no official flag of its own.',
    flag: ''
  },
  'Sardinia': {
    info: '',
    flag: 'maps/world/flags/it-88.svg'
  },
  'Sicily': {
    info: '',
    flag: 'maps/world/flags/it-82.svg'
  },
  'Corsica': {
    info: '',
    flag: 'maps/world/flags/fr-20r.svg'
  },
  'Tasmania': {
    info: 'An island state of Australia.',
    flag: 'maps/world/flags/au-tas.svg'
  },
  'Azores': {
    info: 'Islands far out in the Atlantic, an autonomous region of Portugal.',
    flag: 'maps/world/flags/pt-20.svg'
  },
  'Balearic Islands': {
    info: '',
    flag: 'maps/world/flags/es-ib.svg'
  },
  'Alaska': {
    info: 'A state of the United States.',
    flag: 'maps/us/flags/alaska.svg'
  },
  'Hawaii': {
    info: 'A state of the United States.',
    flag: 'maps/us/flags/hawaii.svg'
  },
  'Outer Hebrides': {
    info: 'The Western Isles (Na h-Eileanan Siar), from Lewis and Harris to Barra, with St Kilda. The Inner Hebrides, such as Skye and Mull, stay part of the United Kingdom on these maps. The flag is the Western Isles Council\'s.',
    flag: 'maps/world/flags/gb-els.svg'
  },
  'Orkney Islands': {
    info: '',
    flag: 'maps/world/flags/gb-ork.svg'
  },
  'Shetland Islands': {
    info: '',
    flag: 'maps/world/flags/gb-zet.svg'
  },
  'Saint Helena': {
    capital: { name: 'Jamestown', lat: -15.9244, lon: -5.7181, info: '' },
    info: 'Part of the British overseas territory of Saint Helena, Ascension and Tristan da Cunha.',
    flag: 'maps/world/flags/sh.svg'
  },
  'Sint Maarten': {
    info: 'The southern part of the island of Saint Martin, a country within the Kingdom of the Netherlands. The island is shared with Saint Martin, in the north, which is French.',
    flag: 'maps/world/flags/sx.svg'
  },
  'Saba': {
    info: 'A Dutch special municipality in the Caribbean, north-west of Sint Eustatius.',
    flag: 'maps/world/flags/bq-sa.svg'
  },
  'Golan Heights': {
    info: 'A plateau in the south-west of Syria. Israel captured it in 1967 and applied its own law there in 1981; Syria claims it, and most countries consider it Syrian territory under Israeli occupation. On the maps of UN countries it is grey.',
    flag: '',
    claimed_by: ['Israel', 'Syria']
  },
  'San Andrés and Providencia': {
    info: 'Islands in the Caribbean Sea, off the coast of Nicaragua: a department of Colombia.',
    flag: 'maps/world/flags/co-sap.svg'
  },
  'Andaman and Nicobar Islands': {
    info: 'Islands in the Bay of Bengal, between Myanmar and Indonesia: a union territory of India.',
    flag: ''
  },
  'Tierra del Fuego': {
    info: 'An archipelago at the southern tip of South America, south of the Strait of Magellan, shared by Argentina and Chile. Argentina\'s part is its province of Tierra del Fuego (the flag is that province\'s); Chile\'s part is in its Magallanes region. It has no capital of its own: the biggest towns are Ushuaia in Argentina and Porvenir in Chile.',
    flag: 'maps/world/flags/ar-v.svg'
  },
  'Ogasawara/Bonin Islands': {
    info: 'Islands of Japan in the Pacific, about 1,000 km south of Tokyo, of which they are a part: the Bonin Islands, the Volcano Islands (with Iwo Jima) and Minami-Torishima. They are on the Oceania maps too (in Micronesia); on the other Asia maps they are part of Japan.',
    flag: 'maps/world/flags/jp-13-ogasawara.svg'
  },
  'Crete': {
    info: '',
    flag: ''
  },
  'Galápagos Islands': {
    info: 'Islands far out in the Pacific, a province of Ecuador.',
    flag: ''
  }
};
