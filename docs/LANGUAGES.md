# Languages

Singe Maps is written in English. This page lists the other languages: the drafts waiting for a review, and the ones planned. How the language files work is in [GUIDE.md](GUIDE.md) ("Interface
text" and "Map text").

## The languages

| Language | Code | Status | What is translated |
|---|---|---|---|
| English | `en` | The default | Everything |
| French | `fr` | **Draft**, needs a review | Everything but the longer notes on Learn pages of the physical maps (mountains, seas, rivers, and so on), and some notes on Japan, Korea, and Taiwan and the Guianas, which show in English |
| Spanish | `es` | **Draft**, needs a review | The interface, the maps' names and descriptions, every place's name, and the capitals' names |
| Portuguese | `pt` | **Draft**, needs a review | The same |
| Portuguese (Brazil) | `pt-BR` | **Draft**, needs a review | Only what Brazil writes differently from `pt`: place names, a few words, and "você" for "tu" |
| Swahili | `sw` | **Draft**, needs a review | The same |
| Indonesian | `id` | **Draft**, needs a review | The same |

**Drafts** were made without a fluent speaker (for the last four, the owner's choice, 2026-12-03: these first, because each is
spoken across many countries, and so they could be tested before the notes are settled). Their files have `"_draft"` at the top,
which marks them for the people working on Singe Maps (`edugame check` lists them); players see each language by its own
name, with no mark (the owner's choice, 2026-12-07, with Edugame Kit 0.5.0).

**Not translated yet in the drafts:** the notes shown in Learn mode (`info`), the data credits, the About panel
(`about` and `credits`), and the Learn pages' longer explanations on the globe maps. These show in English. The notes will change as the physical-feature maps
are added, so they will be translated once they are settled.

**Questions for reviewers:**

- **French:** the game calls the player "vous", and Flame Music says "tu". Which suits a game for all ages? Check each place name against
  what schools in French-speaking West Africa teach.
- **Spanish:** Latin American Spanish, as in Edugame Kit and the other games (the owner's choice, 2026-12-07); it's
  understood in Spain and Equatorial Guinea too. The keys are named as Latin American keyboards print them (Shift,
  Enter, Bloq Mayús, Re Pág, Av Pág, Inicio, Fin).
- **Portuguese:** `pt` is Portuguese as Portugal and the African countries write it (Angola, Mozambique,
  Guinea-Bissau, Cabo Verde, and São Tomé and Príncipe), following the 1990 spelling agreement, and addresses the
  player as "tu". `pt-BR` has only what Brazil writes differently: "você" forms ("Encontre", "Clique"), words like
  tela, arquivo, and rodada, and place names (Quênia, Polônia, Irã, Moscou, Caribe, Oceania). Everything else comes
  from `pt`. More countries follow Portugal's spelling, and their devices (`pt-AO`, `pt-MZ` ...) get `pt` on their
  own; Brazilian devices get `pt-BR` (the owner's choice, 2026-12-07, as in Edugame Kit). The 1990 agreement made the
  spelling rules the same, but it keeps both forms where the countries say a word differently (Quénia and Quênia),
  and it doesn't cover different words (Moscovo and Moscou). Angola and Mozambique haven't ratified it, so learners
  there may know the older spelling. Check each place name against what schools teach.
- **Swahili:** many place names follow common East African use (Marekani, Ufaransa, Uingereza). Check which names
  learners know, and the words for map features (hori for an estuary, rasi for a peninsula or cape).
- **Indonesian:** names follow common Indonesian use (Amerika Serikat, Prancis, Tiongkok). "Wilayah" is used for the
  Regions mode and for territories.

## Reviewing a draft

You don't need to know how the game is built. Everything to review is in one spreadsheet per language:

| Language | File |
|---|---|
| French | [docs/translations/fr.csv](translations/fr.csv) |
| Spanish | [docs/translations/es.csv](translations/es.csv) |
| Portuguese | [docs/translations/pt.csv](translations/pt.csv) |
| Portuguese (Brazil) | [docs/translations/pt-BR.csv](translations/pt-BR.csv) |
| Swahili | [docs/translations/sw.csv](translations/sw.csv) |
| Indonesian | [docs/translations/id.csv](translations/id.csv) |

1. Download the file and open it in a spreadsheet program (LibreOffice Calc, Excel, or Google Sheets).
2. Each row has the **English**, the **Translation** (the first row says it's a draft), and sometimes a **Note for translators** (where the text is shown,
   how long it can be).
3. **A blank name or capital is the same as in English.** Fill it in only if your language writes it another way. A blank note shows in English
   in the game: there's no need to translate those yet, unless you'd like to.
4. Where the translation is wrong, unclear, or not how people say it, write your wording in **Suggestion**. Leave it empty
   where the translation is good.
5. Keep anything in `{braces}`, like `{name}` or `{n}`: the game fills it in. Keep `**` round words: it makes them
   bold.
6. Send the file back (an issue on GitHub, or by email to the owner), and say which country's usage you followed.

The **Key** and **File** columns tell the developer where each text goes. After a review, the suggestions go into
the language files, (`edugame review . --apply es.csv`), and when a fluent speaker has checked a whole language, `"_draft"` is taken out.

**After changing any words,** English or not, make the spreadsheets again: `python3 tools/english_words.py`, then `edugame review .`. GitHub's
checks fail when they're out of date. The first command writes each map's English from its settings into `maps/<map>/lang/en.json`, which
only the spreadsheets use. The rules every game follows are in Edugame Kit's
[docs/LANGUAGES.md](https://github.com/togetherings-org/edugame-kit/blob/main/docs/LANGUAGES.md), "The standard for every game".

## Planned

The next languages, once the notes are settled (the owner's list, 2026-12-03):

- **The other UN languages:** Arabic, Chinese, and Russian. Arabic is written right to left; Edugame Kit already
  turns the page round for it.
- **Widely spoken in South Asia:** Hindi, Bangla (Bengali), and Urdu (right to left).
- **Persian** (right to left).
- **West Africa:** Hausa, and Krio (Sierra Leone's lingua franca).
- **Turkish** and **German**.

Each will start as a draft, like the ones above.
