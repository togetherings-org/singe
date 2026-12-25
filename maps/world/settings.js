/* ==========================================================================
   MAP SETTINGS: World   (hand-edited - the map SHAPES are in maps/world/shapes.js)
   --------------------------------------------------------------------------
   See maps/sierra_leone/settings.js for an explanation of the settings every map has.
   Settings that are specific to this map:
     scope             'un'  the 193 UN member states, plus Vatican City and Palestine, are the regions of the
                             game. Everything else is drawn in grey and is not asked about, and parts of a
                             country (Alaska, French Guiana, Svalbard...) belong to that country.
                       'all' every country AND territory is a region of its own, and the far-away parts of a
                             country are separate regions too (Alaska, Hawaii, French Guiana, Kaliningrad...).
                       (a different scope is a different game, so its scores are saved separately)
     infinite_scroll   true: dragging the map sideways goes round the world without end. false: the map has edges.
                       (config.js has the default.)
     max_map_height   (optional) the map is never drawn taller than this many pixels. Not set here: the map is as big as
                       the window allows (see fit_all_min_height)
     page_width        widest the page may be, in pixels
     fit_all_min_height  the map is made smaller to fit the WINDOW HEIGHT: the map and the boxes under it together
                       when the window is at least this tall (px), otherwise just the map (a 768p laptop) and the
                       page scrolls to the boxes
     marker_px         a country smaller than this many screen pixels gets a circle, so it can be found and clicked
                       (it disappears as you zoom in and the shape gets bigger)
     insets            the fixed boxes under the map, which do not scroll or zoom: title of each box
     merge             in 'un' scope, more parts put into a country, with no border between them (Somaliland into
                       Somalia, as on the Africa maps). In 'all' scope they are places of their own.
     variants          the map is listed three times in edugame.json's packages ("world" and "world_all", with a
                       different scope, and "world_other"); each variant's name and blurb (translations:
                       maps/world/lang/<code>.json)
     not_un            (world_other) only the places that are NOT UN countries are in the game: the territories, the
                       parts shown on their own (Alaska, Kashmir...) and the disputed places. The UN countries, Vatican
                       City, and Palestine are grey. It uses 'all' scope.
   Region settings: the places' capitals, notes, and flags are in the place catalogue (maps/places/places.js);
   none needs changing on this map. Circles that are close together are moved apart by the game itself, and go back to
   their real places as the map is zoomed in (js/game.js, spread). About the capitals:
   Capitals are Natural Earth populated places. Where a country has several capitals, the most populated
   city was used, except where it was wrong or the capital moved (South Africa -> Pretoria, not Johannesburg); a
   country's info names its other capitals. Change any of them in maps/places/places.js. Territories have no capital unless another state recognises them as sovereign
   (one exception, the owner's choice: Transnistria, recognised only by Abkhazia and South Ossetia, has Tiraspol).
   Capitals are real latitude/longitude. Anything left empty ('') is not shown.
   Vatican City's capital (Vatican City) has twin: 'Italy': in the Capitals game, and on its Learn page, it has no
   circle of its own and shares Rome's, which then stands for both (either is the right answer), since Vatican City lies
   inside Rome.
   Israel's capital is West Jerusalem (the owner's choice): Israel's government sits there, and its annexation of East
   Jerusalem is not recognised internationally.
   claimed_by: the countries that claim a disputed place (Crimea: Russia and Ukraine; Abkhazia: Georgia). When one of
   them is asked for and the place is clicked, it is not counted as a mistake: the player is told who claims it.
   merge: in UN scope Abkhazia and South Ossetia are part of Georgia and Transnistria part of Moldova, as Somaliland
   is part of Somalia; Crimea and the Golan Heights stay grey.
   Tierra del Fuego is two parts in the shapes file (Argentina's and Chile's, "join": 'Tierra del Fuego'): on the
   maps of all countries and territories they are ONE place, listed here by that name.
   ========================================================================== */
(window.GeoMapSettings = window.GeoMapSettings || []).push({
  id: 'world',
  name: 'World',
  blurb: 'Find the countries of the world',
  credit: 'Boundaries and capitals: Natural Earth (public domain, naturalearthdata.com). Borders follow Natural Earth\'s de facto lines. Small countries are marked with circles, and the Caribbean and the Pacific Islands are shown enlarged in the boxes below the map.',
  orientation: 'horizontal',
  merge: { 'Somaliland': 'Somalia', 'Abkhazia': 'Georgia', 'South Ossetia': 'Georgia', 'Transnistria': 'Moldova' },
  scope: 'all',
  infinite_scroll: true,
  page_width: 2000,
  fit_all_min_height: 800,
  marker_px: 16,
  zoom_levels: 5,
  variants: {
    world: { name: 'World: UN countries', group: 'review', required: ['regions'], blurb: 'Find the 193 UN member countries, plus Vatican City and Palestine' },
    world_all: { name: 'World: all countries, territories, and islands', group: 'extra',
                 blurb: 'Find every country, territory, and island of the world' },
    world_other: { name: 'World: territories and other places', group: 'extra',
                   blurb: 'Find the places on the map of all countries and territories that are not UN countries',
                   not_un: true, mode_labels: { regions: 'mode.places' } }   // (none of them is a UN country)
  },
  insets: { caribbean: { title: 'Caribbean Islands' }, pacific: { title: 'Pacific Islands' } },
  pass_accuracy: { regions: 80, capitals: 0, flags: 0 },
  skip: true,
  modes: { practice: true, regions: true, capitals: true, flags: true },
  mode_labels: { regions: 'mode.countries' },

  regions: {}
});
