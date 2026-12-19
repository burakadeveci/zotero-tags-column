/**
 * Everything that relies on Zotero internals rather than a public plugin API.
 * If a Zotero update breaks the plugin, start looking here.
 *
 * The column itself uses the public Zotero.ItemTreeManager API, but keeping it
 * up to date needs the items tree's row cache (see invalidateItemRows).
 *
 * Verified against Zotero 9.0.6 and 10.0.10/10.0.11 (app/omni.ja):
 *  - itemTree.js    _getRowData() caches every column value in _rowCache[itemID]
 *                   (Zotero 10: _rowMap is a getter for rowProvider.rowMap)
 *                   notify('item-tag') only calls tree.invalidateRow(), the cache is kept
 *                   and the rows keep their place; notify('modify', 'item') re-sorts
 *                   the given items and keeps the selection and scroll position
 *                   getSortFields() lists the primary, secondary and fallback sort fields
 *                   _sortedColumn is not reset when a sorted custom column is
 *                   unregistered, so getSortField() keeps returning its dataKey
 *  - components/virtualized-table.js  tree._columns.toggleSort(index) is what a
 *                   click on a column header does
 *  - data/tags.js   rename() / removeFromLibrary() only send `item-tag` notifications
 *  - containers/tagSelectorContainer.js  "Display Automatic" is the
 *                   tagSelector.showAutomatic pref
 */

interface ColumnLike {
  dataKey: string;
  hidden?: boolean;
}

interface ItemTreeLike {
  _rowCache?: Record<number, unknown>;
  _rowMap?: Record<number, number>;
  tree?: {
    invalidateRow(index: number): void;
    _getColumns?(): ColumnLike[];
    _columns?: { toggleSort(index: number): unknown };
  } | null;
  notify?(
    action: string,
    type: string,
    ids: number[],
    extraData: object,
  ): Promise<unknown>;
  getSortField?(): string;
  getSortFields?(): string[];
}

export interface ZoteroPaneLike {
  itemsView: ItemTreeLike | false;
}

export function getPane(win: Window): ZoteroPaneLike | undefined {
  return (win as any).ZoteroPane as ZoteroPaneLike | undefined;
}

/** The Tag Selector's "Display Automatic" setting; the column follows it. */
export const SHOW_AUTOMATIC_PREF = "tagSelector.showAutomatic";

export function showAutomaticTags(): boolean {
  return Zotero.Prefs.get(SHOW_AUTOMATIC_PREF) !== false;
}

/** An item's tag names in alphabetical order. */
export function getItemTagNames(item: Zotero.Item): string[] {
  const showAutomatic = showAutomaticTags();
  return item
    .getTags()
    .filter((t) => showAutomatic || !t.type)
    .map((t) => t.tag)
    .sort((a, b) => Zotero.localeCompare(a, b));
}

/**
 * Makes the items list recompute the rows of items whose tags changed.
 *
 * The items tree caches each row's column values and only re-renders (without
 * clearing the cache) on `item-tag` notifications. Tag edits on an item are
 * also followed by an `item` modify event that clears it, but renaming or
 * deleting a tag from the Tag Selector is not, so the column would keep
 * showing the old tags.
 */
export function invalidateItemRows(
  pane: ZoteroPaneLike,
  itemIDs: number[],
): void {
  const view = pane.itemsView;
  if (!view || !view._rowCache) return;
  for (const id of itemIDs) {
    delete view._rowCache[id];
    const index = view._rowMap?.[id];
    if (index !== undefined) view.tree?.invalidateRow(index);
  }
}

/** Whether the items list is sorted by a column (as primary or secondary sort). */
export function isSortedBy(pane: ZoteroPaneLike, dataKey: string): boolean {
  const view = pane.itemsView;
  if (!view) return false;
  try {
    return (view.getSortFields?.() ?? []).slice(0, 2).includes(dataKey);
  } catch {
    return false;
  }
}

/**
 * Moves items whose tags changed to their new place in a list sorted by tags.
 *
 * Renaming or deleting a tag only sends `item-tag` notifications, which do
 * not re-sort. Editing an item sends an `item` modify, which re-sorts that
 * item while keeping the selection and scroll position, so the same path is
 * used here. Items that are not shown (e.g. in another collection) are left
 * out, so the list does not try to add them.
 */
export async function resortItemRows(
  pane: ZoteroPaneLike,
  itemIDs: number[],
): Promise<void> {
  const view = pane.itemsView;
  if (!view || !view.notify || !view._rowMap) return;
  const shown = itemIDs.filter((id) => view._rowMap?.[id] !== undefined);
  if (shown.length) await view.notify("modify", "item", shown, {});
}

/**
 * Sorts the list by Title (as if its header was clicked) when it is sorted by
 * the given column, which is about to be removed. Otherwise Zotero keeps
 * "sorting" by a column it no longer has, and its header context menu breaks.
 */
export async function sortByTitleIfSortedBy(
  pane: ZoteroPaneLike,
  dataKey: string,
): Promise<void> {
  const view = pane.itemsView;
  if (!view || !view.tree?._columns || !view.tree._getColumns) return;
  if (view.getSortField?.() !== dataKey) return;
  const columns = view.tree._getColumns();
  let index = columns.findIndex((c) => c.dataKey === "title");
  if (index === -1)
    index = columns.findIndex((c) => !c.hidden && c.dataKey !== dataKey);
  if (index !== -1) await view.tree._columns.toggleSort(index);
}
