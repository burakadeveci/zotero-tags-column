import { config } from "../../package.json";
import { getString } from "../utils/locale";
import {
  getItemTagNames,
  getPane,
  invalidateItemRows,
  isSortedBy,
  resortItemRows,
  SHOW_AUTOMATIC_PREF,
  sortByTitleIfSortedBy,
} from "./zoteroInternals";

/**
 * "Tags" column for the items list. Hidden by default: users add it from the
 * column header's context menu, like any built-in column.
 */

let columnKey: string | false = false;
let notifierID: string | undefined;
let prefObserver: symbol | undefined;

export function registerTagsColumn(): void {
  columnKey = Zotero.ItemTreeManager.registerColumn({
    dataKey: "tags",
    label: getString("column-tags"),
    pluginID: config.addonID,
    // Remember width, visibility and sort across restarts, like built-in columns
    zoteroPersist: ["width", "hidden", "sortDirection"],
    // Zotero also sorts by this string: alphabetically by the item's tags,
    // untagged items last
    dataProvider: (item: Zotero.Item) => getItemTagNames(item).join(", "),
  });

  notifierID = Zotero.Notifier.registerObserver(
    {
      notify: async (
        _event: string,
        _type: string,
        ids: Array<string | number>,
      ) => {
        // item-tag ids look like "<itemID>-<tagID>"
        const itemIDs = [
          ...new Set(ids.map((id) => parseInt(String(id).split("-")[0]))),
        ];
        for (const win of Zotero.getMainWindows()) {
          const pane = getPane(win);
          if (!pane) continue;
          invalidateItemRows(pane, itemIDs);
          // A renamed or deleted tag can move items in a list sorted by tags
          if (columnKey && isSortedBy(pane, columnKey)) {
            try {
              await resortItemRows(pane, itemIDs);
            } catch (e) {
              Zotero.logError(e as Error);
            }
          }
        }
      },
    },
    ["item-tag"],
    `${config.addonRef}-tags-column`,
  );

  prefObserver = Zotero.Prefs.registerObserver(SHOW_AUTOMATIC_PREF, () =>
    Zotero.ItemTreeManager.refreshColumns(),
  );
}

/**
 * @param removing The plugin is being disabled or removed (not upgraded or
 *   reloaded), so its column will not come back.
 */
export async function unregisterTagsColumn(removing = false): Promise<void> {
  if (removing && columnKey) {
    for (const win of Zotero.getMainWindows()) {
      const pane = getPane(win);
      if (!pane) continue;
      try {
        await sortByTitleIfSortedBy(pane, columnKey);
      } catch (e) {
        Zotero.logError(e as Error);
      }
    }
  }
  if (notifierID) Zotero.Notifier.unregisterObserver(notifierID);
  if (prefObserver) Zotero.Prefs.unregisterObserver(prefObserver);
  if (columnKey) Zotero.ItemTreeManager.unregisterColumn(columnKey);
  columnKey = false;
  notifierID = prefObserver = undefined;
}
