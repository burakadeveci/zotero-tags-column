# AGENTS.md — Tags Column for Zotero

Instructions for coding agents (and humans) working on this repository. They
apply whatever tool you use. `CLAUDE.md` points here.

A Zotero plugin that adds a **Tags** column to the items list. Sibling
project: [Column Filters](https://github.com/burakadeveci/zotero-column-filters),
which can filter this column. User-facing description and design decisions:
[README.md](README.md). Status, history and open work: [docs/DEVIR.md](docs/DEVIR.md)
(Turkish).

## Ground rules

- **Never point the dev setup at a real Zotero profile or library.** The
  scaffold rewrites `prefs.js` in the profile set in `.env`. Use a separate,
  throwaway profile and data directory (see `.env.example`).
- **Keep the custom kill command in `.env`.** The scaffold's default kill
  command (`taskkill /f /im zotero.exe` on Windows, `pkill -9 zotero` on Linux)
  also force-closes the user's everyday Zotero. `scripts/kill-dev-zotero.ps1`
  (Windows) and `scripts/kill-dev-zotero.sh` (Linux) only stop processes whose
  command line contains a `zotero-dev` or `.scaffold` directory.
- **Do not take desktop screenshots.** `npm run test:once` opens a real Zotero
  window while someone may be using the machine.
- **Verify Zotero internals in Zotero's source, do not guess.** The source is in
  `app/omni.ja` (a zip) of the installed Zotero. Every internal the plugin uses
  is listed under "Verified against" at the top of the file that uses it.
- **Never commit secrets or machine-specific files.** `.env` is ignored by git;
  keep it that way. Do not put local paths, names or e-mail addresses in
  tracked files.
- **No history rewriting.** `main` is protected against force pushes and
  deletion. Tags, releases, changing repository visibility and merging pull
  requests need the maintainer's approval.
- The plugin must work on Linux and Windows. CI tests both.

## Commit messages

Conventional prefix (`feat:`, `fix:`, `docs:`, `ci:`, `chore:`, `test:`), a
short subject, and a body that says **why** the change was made: the problem,
the reason for this approach, and alternatives that were dropped. The diff
already shows what changed. Small, separate commits.

## Commands

| Command              | What it does                                                             |
| -------------------- | ------------------------------------------------------------------------ |
| `npm install`        | Installs dependencies (npm 12+: add `--allow-git=all`, see below)        |
| `npm start`          | Starts Zotero with the plugin and reloads it on every change             |
| `npm run build`      | Production build to `.scaffold/build/tags-column.xpi` and `tsc --noEmit` |
| `npm run test:once`  | Runs the tests inside a real Zotero with a throwaway profile             |
| `npm run lint:check` | Prettier and ESLint, as CI runs them                                     |
| `npm run lint:fix`   | Formats and fixes                                                        |

- npm 12 blocks git dependencies by default; the lockfile pins one (a type
  package), so install with `npm install --allow-git=all`.
- `npm run test:once` overwrites `.scaffold/build` with a test build. Run
  `npm run build` again before handing out an `.xpi`.
- Tests on a machine without a free display: run Zotero on a virtual X server
  and set `DISPLAY` for the test command. Never use the CI mode locally
  (`CI`/`GITHUB_ACTIONS` set): it downloads Zotero and only works on Linux.

## Before you say "done"

1. `npm run lint:check` passes (Markdown is checked too).
2. `npm run build` passes (includes the type check).
3. `npm run test:once` passes. For a bug fix, the new test fails without the
   fix: revert the fix once and watch it fail.
4. `npm run build` again, so `.scaffold/build` holds the production build.
5. After pushing, all CI jobs are green: lint, build, test (linux, release),
   test (linux, beta), test (windows, release).
6. If the change affects behaviour or decisions, update `README.md` (including
   "Design decisions") and `docs/DEVIR.md`.

## Recurring tasks

### Release a new version (needs the maintainer's approval)

1. Make sure `main` is green in CI.
2. `npm version X.Y.Z --no-git-tag-version` (updates `package.json` and the
   lockfile).
3. Update the version and release rows in `docs/DEVIR.md`.
4. Commit (`chore: release X.Y.Z`, body: what the release fixes or adds) and
   push.
5. `git tag -a vX.Y.Z -m "vX.Y.Z: <summary>"` and `git push origin vX.Y.Z`.
   `.github/workflows/release.yml` builds the `.xpi`, creates the GitHub
   release and updates `update.json` under the `release` tag.
6. Check that `releases/download/vX.Y.Z/tags-column.xpi` downloads and that
   `releases/download/release/update.json` lists the new version. Installed
   copies update themselves from there.

### A new Zotero version comes out

1. Extract `app/omni.ja` of the new Zotero and recheck every item under
   "Verified against" in `src/modules/zoteroInternals.ts`.
2. Run `npm run test:once` with `ZOTERO_PLUGIN_ZOTERO_BIN_PATH` pointing at the
   new Zotero. The CI beta job usually shows breakage first.
3. Update the "Verified against" notes. For a new major version, raise
   `strict_max_version` in `addon/manifest.json` only after the tests pass.

### Dependency updates (Dependabot)

Apply the updates on `main` together rather than merging the pull requests one
by one (they all touch the lockfile), then run the full check list above.
The project uses TypeScript 7, but typescript-eslint supports only TypeScript
below 6.1 and ESLint crashes on 7. The `overrides` entry in `package.json`
gives typescript-eslint its own TypeScript 6.0.3, as zotero-plugin-template
does. Remove that entry once typescript-eslint supports TypeScript 7, then run
the full check list.

## Specific to this plugin

- The column is registered with the public
  `Zotero.ItemTreeManager.registerColumn` API. Plugin columns are hidden until
  the user enables them. The column's settings are keyed by the plugin ID, so
  changing the ID resets the user's column settings.
- The only Zotero internal is in `src/modules/zoteroInternals.ts`: Zotero keeps
  cached row values on `item-tag` notifications, so the plugin clears the rows
  of the affected items itself. Keep internals in that file.
- The column follows the Tag Selector's "Display Automatic" setting
  (`tagSelector.showAutomatic`).
- Strings live in `addon/locale/{en-US,tr-TR}/addon.ftl`; add both.
