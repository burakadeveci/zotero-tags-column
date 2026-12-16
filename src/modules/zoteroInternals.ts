/**
 * Everything that relies on Zotero internals rather than a public plugin API.
 * If a Zotero update breaks the plugin, start looking here.
 *
 * The column itself uses the public Zotero.ItemTreeManager API, but keeping it
 * up to date needs the items tree's row cache (see invalidateItemRows).
 *
 * Verified against Zotero 9.0.6 and 10.0.10 (app/omni.ja):
 *  - itemTree.js    _getRowData() caches every column value in _rowCache[itemID]
 *                   (Zotero 10: _rowMap is a getter for rowProvider.rowMap)
 *                   notify('item-tag') only calls tree.invalidateRow(), the cache is kept
 *  - data/tags.js   rename() / removeFromLibrary() only send `item-tag` notifications
 *  - containers/tagSelectorContainer.js  "Display Automatic" is the
 *                   tagSelector.showAutomatic pref
 */

interface ItemTreeLike {
  _rowCache?: Record<number, unknown>;
  _rowMap?: Record<number, number>;
  tree?: { invalidateRow(index: number): void } | null;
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
