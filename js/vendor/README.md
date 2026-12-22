# Libraries used by Singe Maps

The globe maps (Continents and Tectonic plates, in the World package) are drawn with two parts of D3, unchanged:

| File | Version | Licence |
| --- | --- | --- |
| `d3-geo.min.js` | d3-geo 1.12.1 (d3js.org) | BSD 3-clause, with GeographicLib's MIT licence (`LICENSE-d3-geo.txt`) |
| `d3-array.min.js` | d3-array 1.2.4, which d3-geo needs | BSD 3-clause (`LICENSE-d3-array.txt`) |

Version 1 is used on purpose: it is plain ES5, so it runs on the old phones Singe Maps is made for (versions 2 and
later need newer JavaScript). Both come from npm (`npm install d3-geo@1.12.1 d3-array@1.2.4`, the `dist` folder).
