# Tags Column for Zotero

[![CI](https://github.com/burakadeveci/zotero-tags-column/actions/workflows/ci.yml/badge.svg)](https://github.com/burakadeveci/zotero-tags-column/actions/workflows/ci.yml) [![Zotero 中文社区 · 已收录](https://zotero-chinese.com/badges/listed.svg)](https://zotero-chinese.com/plugins/) [![Zotero Plugins grade](https://zoteroplugins.org/badge/zotero-tags-column.svg)](https://zoteroplugins.org/p/zotero-tags-column) [![License: AGPL-3.0](https://img.shields.io/github/license/burakadeveci/zotero-tags-column)](LICENSE)

Adds a **Tags** column to the Zotero items list.

![The Tags column in the Zotero items list, sorted by year](docs/screenshot.png)

- Add it like any other column: right-click the column header → Tags
- Shows each item's tags alphabetically; click the header to sort by them
  (untagged items last)
- Stays up to date when tags are added, renamed or deleted
- Follows the Tag Selector's "Display Automatic" setting

Status: early development. For the tested Zotero versions, see
[Known limitations](#known-limitations).

## Installation

1. Download `tags-column.xpi` from the [latest release](https://github.com/burakadeveci/zotero-tags-column/releases/latest).
2. In Zotero: **Tools → Plugins**, click the gear icon → **Install Plugin From
   File…** and pick the downloaded file.

Zotero checks for updates of the plugin by itself.

## How it works

The column uses the public `Zotero.ItemTreeManager` API. Zotero sorts by the
text the column shows. One Zotero internal is needed to refresh rows when a tag
is renamed or deleted; it is isolated and documented in
[`src/modules/zoteroInternals.ts`](src/modules/zoteroInternals.ts).

| File                             | Role                                         |
| -------------------------------- | -------------------------------------------- |
| `src/modules/tagsColumn.ts`      | Registers the column and keeps it up to date |
| `src/modules/zoteroInternals.ts` | Row cache refresh through Zotero internals   |
| `src/hooks.ts`                   | Plugin lifecycle (startup, shutdown)         |
| `addon/locale/*/addon.ftl`       | Strings (en-US, tr-TR)                       |
| `test/*.test.ts`                 | Tests that run inside a real Zotero          |

## Design decisions

**A column, not a filter next to the search box.** The project started as a
tag filter beside the quick search (versions 0.1–0.2). What was really wanted
was to see each item's tags next to Title and Creator, and to sort by them; a
column does that, and people who do not want it simply leave it hidden. The
search-box filter was removed in 0.3.0, and filtering moved to its own plugin.

**Filtering lives in a separate plugin,
[Column Filters](https://github.com/burakadeveci/zotero-column-filters).** This
column uses Zotero's public `ItemTreeManager.registerColumn` API and should
survive Zotero updates. Filtering needs Zotero internals and will break more
often. Splitting them keeps this plugin small and stable; Column Filters can
still filter this column when both are installed.

**One Zotero internal, isolated, to keep the column correct.** When a tag is
renamed or deleted, Zotero notifies the items list but keeps its cached row
values, so the column showed the old tag. Staying strictly on the public API
would have meant accepting stale values. Instead the plugin clears the cached
rows of the affected items; this is the only internal it touches, and it is
documented in [`src/modules/zoteroInternals.ts`](src/modules/zoteroInternals.ts).
The rename and delete tests fail without it.

**Follow the Tag Selector's "Display Automatic" setting** instead of having
an option of its own. When the Tag Selector hides automatic tags (those added
by import or translators), the column hides them too, so both always show the
same set of tags.

## Known limitations

- **Zotero 7 and 8 have not been tested.** The plugin declares Zotero 7–10
  compatible, but it has only been tested on Zotero 9.0.6 (Windows) and
  10.0.8 / 10.0.10 (Linux), and CI tests only the current release and beta.
  Next step: test on 7 and 8, or raise the minimum version.
- **macOS has not been tested.** Neither the local tests nor CI run on macOS.
- **Sorting uses the shown text.** Items are ordered by their tag list as a
  whole, so effectively by their alphabetically first tag. You cannot sort by
  one particular tag.
- **The one Zotero internal can break.** If a Zotero update changes the row
  cache described above, renamed or deleted tags will show their old names
  again. The rename and delete tests catch this, also in the beta CI run.
- **Speed has not been measured.** The tests use three items; large libraries
  or items with many tags have not been tried.

## Development

Built on [zotero-plugin-template](https://github.com/windingwind/zotero-plugin-template).

1. `npm install`
2. Copy `.env.example` to `.env` and fill it in.
   - Use a **separate** profile and data directory. The dev server rewrites
     `prefs.js` in the profile you give it; never point it at your everyday
     Zotero profile or library.
   - On Windows, keep the `ZOTERO_PLUGIN_KILL_COMMAND` line. The scaffold's
     default is `taskkill /f /im zotero.exe`, which also force-closes your
     everyday Zotero.
3. Commands:

| Command             | What it does                                                 |
| ------------------- | ------------------------------------------------------------ |
| `npm start`         | Starts Zotero with the plugin and reloads it on every change |
| `npm run build`     | Builds `.scaffold/build/tags-column.xpi` and type-checks     |
| `npm run test:once` | Runs the tests in a throwaway Zotero profile, then exits     |
| `npm test`          | Same, but stays open and reruns on change                    |
| `npm run lint:fix`  | Formats and lints                                            |

### How correctness is checked

Every push and pull request runs [CI](.github/workflows/ci.yml):

- **lint**: Prettier and ESLint (`npm run lint:check`)
- **build**: builds the plugin and type-checks it with `tsc --noEmit`
- **test**: the tests run inside a real Zotero, on Linux against the Zotero
  release and the beta, and on Windows against the release. The beta run warns
  early when a Zotero update changes something the plugin relies on.

Bug fixes come with a test that fails without the fix; the stale-tag problem
above was confirmed that way.

To install the built plugin by hand: Zotero → Tools → Plugins → gear icon →
Install Plugin From File → pick the `.xpi`.

## License

AGPL-3.0-or-later
