/* ==========================================================================
   MAP SETTINGS: Japan, Korea, and Taiwan   (hand-edited - the shapes come from tools/east_asia.py)
   --------------------------------------------------------------------------
   See maps/sierra_leone/settings.js for the settings every map has, and maps/africa/settings.js for those of a
   WINDOW map (in_game, insets: false, view): the regions in "in_game" are asked about, everything else is grey.
   ONE SHAPES FILE, TWO MAPS, ONE CARD (edugame.json lists this map twice):
     east_asia          the COUNTRIES ('un' scope: every part merged into its country): Japan, South Korea, North Korea,
                        Taiwan, China, and Russia. Modes: Countries (the Regions game, named by mode_labels) and Flags.
     east_asia_regions  the REGIONS ('all' scope), with "card": 'east_asia': its buttons are on the same menu card.
                        Modes: Learn, Regions, and Major cities (the Capitals game: each region's biggest city).
   Settings of the regions map:
     within         a place inside another one that is asked for too (a region of Honshu; Okinawa Island in the
                    Ryukyu Islands): clicking it when the outer place is asked for is not a mistake (the player is
                    told to click the outline); clicking the outline when the inner place is asked for is
                    a mistake, as a country clicked for one of its parts is on the other maps
     chains         true: the dashed outlines round Honshu and the Ryukyu Islands (the shapes file's "ch"); a click
                    anywhere inside one is a click on that place (Honshu has no shape of its own, only its outline)
     native         a name in its own script, shown in brackets after the English one (in prompts and in Learn):
                    { language code: text }. The game's small fonts for them are in fonts/ (tools/cjk_fonts.py
                    makes them from these settings: run it again after changing one).
     capital.national  a country's capital: a star in Learn and once found (and "Capital of ..." in its note)
   The Major cities are each region's biggest city (by its city limits), the countries' capitals among them: Tokyo
   (Kanto), Seoul (Gyeonggi), Pyongyang (Gwanseo), and Taipei. Honshu has none (its regions have theirs). Where two
   are close, the note says so. Notes are in English only for now.
   Flags: the countries' are the World map's (maps/world/flags/). The regions have no Flags mode (only the Ryukyu
   Islands, with Okinawa Prefecture's, and the Ogasawara Islands have one, shown in Learn).
   ========================================================================== */
(window.GeoMapSettings = window.GeoMapSettings || []).push({
  id: 'east_asia',
  name: 'Japan, Korea, and Taiwan',
  blurb: 'Find the countries of Japan, the Korean Peninsula, and Taiwan, and their neighbours, then their regions and biggest cities',
  credit: 'Boundaries: Natural Earth 5.1.2 (public domain, naturalearthdata.com); Yanbian and Changbai from geoBoundaries (PDDL), Kaesong from geoBoundaries (CC BY 3.0 IGO, WFP and OCHA), both at geoboundaries.org. Flags: Wikipedia (public domain).',
  image: 'maps/east_asia/flag.svg',   // the flags of Japan, South Korea, and Taiwan, side by side (made from maps/world/flags/jp.svg, kr.svg, and tw.svg)
  orientation: 'vertical',
  insets: false,
  infinite_scroll: false,
  sheet: [119, 21.4, 150.2, 46.9],   // [west, south, east, north]: what the shapes were cut to (AREA in tools/east_asia.py): there is no map past it
  view: [119.4, 21.6, 149.6, 46.4],
  marker_px: 16,
  zoom_levels: 4,
  skip: true,
  chains: true,
  variants: {
    east_asia: {
      name: 'Japan, Korea, and Taiwan: countries',
      blurb: 'Find Japan, the two Koreas, Taiwan, and their neighbours',
      group: 'practice',
      modes: { practice: true, regions: true, capitals: false, flags: true },
      mode_labels: { regions: 'mode.countries' },
      pass_accuracy: { regions: 80, flags: 0 },
      in_game: ['Japan', 'South Korea', 'North Korea', 'Taiwan', 'China', 'Russia']
    },
    east_asia_regions: {
      name: 'Japan, Korea, and Taiwan: regions',
      blurb: 'Find the 26 regions, then the biggest city of each',
      group: 'review', required: ['regions'],   // (only Regions finishes the set)
      modes: { practice: true, regions: true, capitals: true, flags: false },
      mode_labels: { capitals: 'mode.major_cities' },
      pass_accuracy: { regions: 80, capitals: 0 },
      in_game: [
        'Hokkaido', 'Honshu', 'Tōhoku', 'Kantō', 'Chūbu', 'Kansai', 'Chūgoku', 'Shikoku', 'Kyushu', 'Tsushima',
        'Okinawa Island', 'Ryukyu Islands', 'Ogasawara Islands', 'Northern Territories/South Kurils',
        'Gwanseo', 'Gwanbuk', 'Haeseo', 'Gwandong', 'Gyeonggi', 'Hoseo', 'Honam', 'Yeongnam', 'Jeju',
        'Taiwan', 'Yanbian', 'Changbai'
      ]
    }
  },

  regions: {
    // ---- the countries ----
    'Japan': {
      native: { ja: '日本' },
      info: 'An island country of four main islands (Honshu, Hokkaido, Kyushu, and Shikoku) and thousands of smaller ones. Its capital is Tokyo. Japan claims the southern Kuril Islands, which it calls the Northern Territories and which Russia has held since 1945, and the Liancourt Rocks (Takeshima), held by South Korea.',
      flag: 'maps/world/flags/jp.svg'
    },
    'South Korea': {
      native: { ko: '대한민국' },
      info: 'The Republic of Korea, the southern part of the Korean Peninsula and its islands. Its capital is Seoul. Like North Korea, it formally claims the whole peninsula. It holds the Liancourt Rocks (Dokdo), which Japan also claims.',
      flag: 'maps/world/flags/kr.svg'
    },
    'North Korea': {
      native: { ko: '조선' },
      info: 'The Democratic People\'s Republic of Korea (조선민주주의인민공화국), the northern part of the Korean Peninsula. Its capital is Pyongyang. Like South Korea, it formally claims the whole peninsula. The two have been divided since 1945; the Korean War (1950–1953) ended with an armistice, not a peace treaty, along the Demilitarized Zone.',
      flag: 'maps/world/flags/kp.svg'
    },
    'Taiwan': {
      native: { 'zh-Hant': '臺灣' },
      info: 'Governed as the Republic of China, from Taipei. The People\'s Republic of China claims it as one of its provinces. With Taiwan come the Penghu Islands in the strait; Kinmen and Matsu, off China\'s coast, are governed from Taipei too. On the regions map, Taiwan is one region.',
      flag: 'maps/world/flags/tw.svg',
      claimed_by: ['China'],
      capital: { name: 'Taipei', lat: 25.0330, lon: 121.5654, native: { 'zh-Hant': '臺北' }, national: true,
                 info: 'The capital of Taiwan. New Taipei, the city all round it, has more people.' }
    },
    'China': {
      native: { 'zh-Hans': '中国' },
      info: 'The People\'s Republic of China; only its part near Korea, Japan, and Taiwan is on this map. Its capital, Beijing, is off the map, to the west. On the regions map, only Yanbian and Changbai, its two Korean autonomous areas, are places.',
      flag: 'maps/world/flags/cn.svg'
    },
    'Russia': {
      native: { ru: 'Россия' },
      info: 'Only Russia\'s Far East is on this map: Primorye, Sakhalin, and the Kuril Islands. Its capital, Moscow, is far to the west. The four southern Kuril Islands, which Japan claims, are part of Russia on this map of countries and a place of their own on the regions map.',
      flag: 'maps/world/flags/ru.svg'
    },

    // ---- Japan's islands and regions ----
    'Hokkaido': {
      native: { ja: '北海道' },
      info: 'Japan\'s northern main island and the second largest. It was the land of the Ainu, its Indigenous people, before Japan settled it from the 1870s. Hokkaido is both an island and one of Japan\'s regions.',
      capital: { name: 'Sapporo', lat: 43.0621, lon: 141.3544, native: { ja: '札幌' }, info: 'The biggest city of Hokkaido and Japan\'s fifth biggest.' },
      flag: ''
    },
    'Honshu': {
      native: { ja: '本州' },
      info: 'Japan\'s main island, the largest, where most Japanese people live. It is made of five regions: Tōhoku, Kantō, Chūbu, Kansai, and Chūgoku. Click its dashed outline to choose the whole island.'
    },
    'Tōhoku': {
      native: { ja: '東北' },
      within: 'Honshu',
      info: 'The north-east of Honshu ("Tōhoku" means north-east): six prefectures of mountains, rice farming, and a long Pacific coast hit by the earthquake and tsunami of 2011.',
      capital: { name: 'Sendai', lat: 38.2682, lon: 140.8694, native: { ja: '仙台' }, info: 'The biggest city of Tōhoku.' }
    },
    'Kantō': {
      native: { ja: '関東' },
      within: 'Honshu',
      info: 'The plain round Tokyo Bay, the most populous region of Japan, with Tokyo, Yokohama, and Saitama. Tokyo\'s Izu Islands are part of it.',
      capital: { name: 'Tokyo', lat: 35.6895, lon: 139.6917, native: { ja: '東京' }, national: true,
                 info: 'The capital of Japan, and its biggest city.' }
    },
    'Chūbu': {
      native: { ja: '中部' },
      within: 'Honshu',
      info: 'The middle of Honshu ("Chūbu" means middle part), from the Sea of Japan to the Pacific, with the Japanese Alps and Mount Fuji, Japan\'s highest mountain. Sado Island is part of it.',
      capital: { name: 'Nagoya', lat: 35.1815, lon: 136.9066, native: { ja: '名古屋' }, info: 'The biggest city of Chūbu.' }
    },
    'Kansai': {
      native: { ja: '関西' },
      within: 'Honshu',
      info: 'The west of central Honshu, also called Kinki (近畿), with Osaka, Kyoto, and Kobe. Kyoto was Japan\'s capital for over a thousand years, and Nara before it. Awaji Island, between Honshu and Shikoku, is part of Kansai.',
      capital: { name: 'Osaka', lat: 34.6937, lon: 135.5023, native: { ja: '大阪' }, info: 'The biggest city of Kansai.' }
    },
    'Chūgoku': {
      native: { ja: '中国' },
      within: 'Honshu',
      info: 'The western end of Honshu. Its name, "middle country", is written like China\'s in Japanese, but means a region between the old capital and Kyushu.',
      capital: { name: 'Hiroshima', lat: 34.3853, lon: 132.4553, native: { ja: '広島' }, info: 'The biggest city of Chūgoku, destroyed by an atomic bomb in 1945 and rebuilt.' }
    },
    'Shikoku': {
      native: { ja: '四国' },
      info: 'The smallest of Japan\'s four main islands. Its name means "four provinces", its four prefectures today. Shikoku is both an island and one of Japan\'s regions.',
      capital: { name: 'Matsuyama', lat: 33.8392, lon: 132.7657, native: { ja: '松山' }, info: 'The biggest city of Shikoku. Takamatsu has the national government\'s offices for the island.' }
    },
    'Kyushu': {
      native: { ja: '九州' },
      info: 'The southernmost of Japan\'s four main islands, closest to Korea and China, and long Japan\'s gate to them. Kyushu is both an island and one of Japan\'s regions (often counted with Okinawa).',
      capital: { name: 'Fukuoka', lat: 33.5902, lon: 130.4017, native: { ja: '福岡' }, info: 'The biggest city of Kyushu.' }
    },
    'Tsushima': {
      native: { ja: '対馬' },
      info: 'Islands in the Korea Strait, halfway between Kyushu and Korea, part of Nagasaki Prefecture. For centuries the lords of Tsushima handled Japan\'s trade and relations with Korea.',
      capital: { name: 'Izuhara', lat: 34.2025, lon: 129.2886, native: { ja: '厳原' }, info: 'The main town of Tsushima.' }
    },
    'Okinawa Island': {
      native: { ja: '沖縄本島' },
      within: 'Ryukyu Islands',
      info: 'The largest of the Ryukyu Islands, with Naha, the capital of Okinawa Prefecture. "Okinawa" can mean this island, the islands round it, or the whole prefecture.',
      capital: { name: 'Naha', lat: 26.2124, lon: 127.6809, native: { ja: '那覇' }, info: 'The capital of Okinawa Prefecture, and the biggest city of the Ryukyu Islands.' }
    },
    'Ryukyu Islands': {
      native: { ja: '琉球諸島' },
      info: 'A chain of islands from Kyushu almost to Taiwan: the Amami Islands (part of Kagoshima Prefecture), the Okinawa Islands, and the Miyako and Yaeyama Islands. They were the Ryukyu Kingdom until Japan took it over in 1879, and have their own languages. Okinawa Island is a place of its own on this map: click the dashed outline for the whole chain. The flag is Okinawa Prefecture\'s, which does not cover the Amami Islands.',
      capital: { name: 'Miyakojima', lat: 24.8056, lon: 125.2811, native: { ja: '宮古島' }, info: 'The biggest city of the Ryukyu Islands outside Okinawa Island, on Miyako Island. Ishigaki, in the Yaeyama Islands, is nearly as big.' },
      flag: 'maps/world/flags/jp-47.svg'
    },
    'Ogasawara Islands': {
      native: { ja: '小笠原諸島' },
      info: 'Also called the Bonin Islands: islands far out in the Pacific, about 1,000 km south of Tokyo, of which they are a part, with the Volcano Islands (Iwo Jima). The two smallest, Okinotorishima and Minami-Torishima, are off this map.',
      capital: { name: 'Chichijima', lat: 27.0947, lon: 142.1919, native: { ja: '父島' }, info: 'The main island and village of the Ogasawara Islands.' },
      flag: 'maps/world/flags/jp-13-ogasawara.svg'
    },
    'Northern Territories/South Kurils': {
      native: { ja: '北方領土', ru: 'Южные Курилы' },
      info: 'Four islands at the south end of the Kuril chain: Iturup (Etorofu), Kunashir (Kunashiri), Shikotan, and the Habomai Islands. The Soviet Union took them in 1945 and Russia holds them; Japan claims them as part of Hokkaido. Their two names are the two countries\' names for them.',
      capital: { name: 'Yuzhno-Kurilsk', lat: 44.0306, lon: 145.8656, native: { ru: 'Южно-Курильск' }, info: 'The biggest town of the four islands, on Kunashir.' }
    },

    // ---- Korea's traditional regions (made of today's provinces and cities) ----
    'Gwanseo': {
      native: { ko: '관서' },
      info: 'North-western Korea, the old province of Pyeongan: today North and South Pyongan, Chagang, Pyongyang, and Nampo, in North Korea. The name means "west of the pass".',
      capital: { name: 'Pyongyang', lat: 39.0392, lon: 125.7625, native: { ko: '평양' }, national: true,
                 info: 'The capital of North Korea, and the biggest city of Gwanseo. It was the old seat of Pyeongan Province too.' }
    },
    'Gwanbuk': {
      native: { ko: '관북' },
      info: 'North-eastern Korea, the old province of Hamgyeong: today North and South Hamgyong, Ryanggang, and Rason, in North Korea. The name means "north of the pass"; its southern half was also called Gwannam. Many of the Koreans of Yanbian, in China, came from here.',
      capital: { name: 'Hamhung', lat: 39.9183, lon: 127.5364, native: { ko: '함흥' }, info: 'The biggest city of Gwanbuk, and the old seat of Hamgyeong Province.' }
    },
    'Haeseo': {
      native: { ko: '해서' },
      info: 'The old province of Hwanghae, today North and South Hwanghae, in North Korea. The name means "west of the sea" (of Gyeonggi Bay).',
      capital: { name: 'Sariwon', lat: 38.5064, lon: 125.7597, native: { ko: '사리원' }, info: 'The biggest city of Haeseo. Haeju, the old seat of Hwanghae Province, is a little smaller.' }
    },
    'Gwandong': {
      native: { ko: '관동' },
      info: 'Eastern Korea, the old province of Gangwon, split between the two Koreas: Gangwon State in the South and Kangwon Province in the North. The Taebaek Mountains divide it into Yeongseo (west) and Yeongdong (east).',
      capital: { name: 'Wonju', lat: 37.3422, lon: 127.9202, native: { ko: '원주' }, info: 'The biggest city of Gangwon State, and the old seat of Gangwon Province. Wonsan, in the North, is about as big.' }
    },
    'Gyeonggi': {
      native: { ko: '경기' },
      info: 'The lands round the capital ("Gyeonggi" means the capital\'s surroundings): today Seoul, Incheon, and Gyeonggi Province in the South, and Kaesong, in the North, which was Korea\'s capital under the Goryeo kingdom.',
      capital: { name: 'Seoul', lat: 37.5665, lon: 126.978, native: { ko: '서울' }, national: true,
                 info: 'The capital of South Korea, and its biggest city. It was the capital of the Joseon kingdom too, as Hanseong.' }
    },
    'Hoseo': {
      native: { ko: '호서' },
      info: 'The old province of Chungcheong: today North and South Chungcheong, Daejeon, and Sejong, the new administrative capital, in South Korea. The name means "west of the lake".',
      capital: { name: 'Daejeon', lat: 36.3504, lon: 127.3845, native: { ko: '대전' }, info: 'The biggest city of Hoseo.' }
    },
    'Honam': {
      native: { ko: '호남' },
      info: 'South-western Korea, the old province of Jeolla: today Jeonbuk State and Jeonnam-Gwangju (Gwangju and South Jeolla, joined in 2026), in South Korea. The name means "south of the lake". Its many islands and rice plains made it Korea\'s granary.',
      capital: { name: 'Gwangju', lat: 35.1595, lon: 126.8526, native: { ko: '광주' }, info: 'The biggest city of Honam.' }
    },
    'Yeongnam': {
      native: { ko: '영남' },
      info: 'South-eastern Korea, the old province of Gyeongsang: today North and South Gyeongsang, Busan, Daegu, and Ulsan, in South Korea, with Ulleungdo island. The name means "south of the mountain passes".',
      capital: { name: 'Busan', lat: 35.1796, lon: 129.0756, native: { ko: '부산' }, info: 'The biggest city of Yeongnam, and South Korea\'s second biggest.' }
    },
    'Jeju': {
      native: { ko: '제주' },
      info: 'South Korea\'s largest island, with Hallasan, the country\'s highest mountain. Once the kingdom of Tamna, then part of Jeolla, it has been a province of its own since 1946, and has its own language.',
      capital: { name: 'Jeju City', lat: 33.4996, lon: 126.5312, native: { ko: '제주시' }, info: 'The biggest city of Jeju.' }
    },

    // ---- China's Korean autonomous areas ----
    'Yanbian': {
      native: { 'zh-Hans': '延边', ko: '연변' },
      info: 'Yanbian Korean Autonomous Prefecture, in China\'s Jilin Province, across the Tumen River from North Korea. Most of its Koreans descend from people who came from Hamgyeong after a famine in 1869–1870, and later under Japanese rule; today they are about a third of its people. Much earlier, the land was part of Goguryeo and the heart of Balhae.',
      capital: { name: 'Yanji', lat: 42.9047, lon: 129.5136, native: { 'zh-Hans': '延吉', ko: '연길' }, info: 'The capital and biggest city of Yanbian.' }
    },
    'Changbai': {
      native: { 'zh-Hans': '长白', ko: '장백' },
      info: 'Changbai Korean Autonomous County, in China\'s Jilin Province, on the Yalu River across from Hyesan, North Korea. It is named after the Changbai Mountains (Paektu in Korean).',
      capital: { name: 'Changbai', lat: 41.4199, lon: 128.1958, native: { 'zh-Hans': '长白', ko: '장백' }, info: 'The county town of Changbai.' }
    }
  }
});
