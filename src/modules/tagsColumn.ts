import { config } from "../../package.json";
import { getString } from "../utils/locale";
import {
  getItemTagNames,
  getPane,
  invalidateItemRows,
  SHOW_AUTOMATIC_PREF,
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
      notify: (_event: string, _type: string, ids: Array<string | number>) => {
        // item-tag ids look like "<itemID>-<tagID>"
        const itemIDs = ids.map((id) => parseInt(String(id).split("-")[0]));
        for (const win of Zotero.getMainWindows()) {
          const pane = getPane(win);
          if (pane) invalidateItemRows(pane, itemIDs);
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

export function unregisterTagsColumn(): void {
  if (notifierID) Zotero.Notifier.unregisterObserver(notifierID);
  if (prefObserver) Zotero.Prefs.unregisterObserver(prefObserver);
  if (columnKey) Zotero.ItemTreeManager.unregisterColumn(columnKey);
  columnKey = false;
  notifierID = prefObserver = undefined;
}
