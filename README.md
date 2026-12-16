# Tags Column for Zotero

Adds a **Tags** column to the Zotero items list.

![The Tags column in the Zotero items list, sorted by year](docs/screenshot.png)

- Add it like any other column: right-click the column header → Tags
- Shows each item's tags alphabetically; click the header to sort by them
  (untagged items last)
- Stays up to date when tags are added, renamed or deleted
- Follows the Tag Selector's "Display Automatic" setting

Status: early development. Tested on Zotero 9.0.6 (Windows) and 10.0.8 /
10.0.10 (Linux); CI also runs the tests on Windows. Zotero 7 and 8 are
declared compatible but have not been tested yet.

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

To install the built plugin by hand: Zotero → Tools → Plugins → gear icon →
Install Plugin From File → pick the `.xpi`.

## License

AGPL-3.0-or-later
