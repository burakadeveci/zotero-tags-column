import { assert } from "chai";
import { config } from "../package.json";

describe("tags column", function () {
  this.timeout(30000);

  let pane: any;
  let view: any;
  let key: string;
  let tagged: Zotero.Item; // col-zeta, col-alpha
  let untagged: Zotero.Item;
  let single: Zotero.Item; // col-beta
  const libraryID = () => Zotero.Libraries.userLibraryID;

  const cell = (item: Zotero.Item) =>
    view.getCellText(view.getRowIndexByID(item.id), key) as string;
  const columns = () => view.tree._getColumns() as any[];
  const columnIndex = (dataKey: string) =>
    columns().findIndex((c) => c.dataKey === dataKey);

  async function waitFor(
    condition: () => boolean,
    what: string | (() => string),
  ) {
    const start = Date.now();
    while (!condition()) {
      // assert.fail: the scaffold reporter shows a plain Error's message as "undefined"
      if (Date.now() - start > 5000)
        assert.fail(
          `Timed out waiting for ${typeof what === "string" ? what : what()}`,
        );
      await Zotero.Promise.delay(50);
    }
  }

  async function createItem(title: string, tags: string[]) {
    const item = new Zotero.Item("book");
    item.setField("title", title);
    tags.forEach((tag) => item.addTag(tag));
    await item.saveTx();
    return item;
  }

  before(async function () {
    pane = Zotero.getMainWindow().ZoteroPane;
    view = pane.itemsView;
    await pane.collectionsView.selectLibrary(libraryID());

    tagged = await createItem("Column A", ["col-zeta", "col-alpha"]);
    untagged = await createItem("Column B", []);
    single = await createItem("Column C", ["col-beta"]);
    await waitFor(
      () =>
        [tagged, untagged, single].every(
          (i) => view.getRowIndexByID(i.id) !== false,
        ),
      "test items in the list",
    );

    key = Zotero.ItemTreeManager.getCustomColumns("main", {
      pluginID: config.addonID,
    })[0]?.dataKey;
  });

  after(async function () {
    // Leave the library as the other test files expect it
    view.tree._columns.toggleSort(columnIndex("title"));
    for (const item of [tagged, untagged, single]) await item.eraseTx();
    Zotero.Prefs.set("tagSelector.showAutomatic", true);
  });

  it("is registered and hidden until the user adds it", function () {
    assert.exists(key, "column registered");
    const column = columns()[columnIndex(key)];
    assert.oneOf(column.label, ["Tags", "Etiketler"]);
    assert.isTrue(column.hidden);
  });

  it("shows an item's tags alphabetically, empty when untagged", function () {
    assert.equal(cell(tagged), "col-alpha, col-zeta");
    assert.equal(cell(single), "col-beta");
    assert.equal(cell(untagged), "");
  });

  it("sorts items by tags, untagged items last", async function () {
    view.tree._columns.toggleHidden(columnIndex(key));
    view.tree._columns.toggleSort(columnIndex(key));

    const order = () =>
      [tagged, single, untagged]
        .map((item) => ({ item, index: view.getRowIndexByID(item.id) }))
        .sort((a, b) => a.index - b.index)
        .map(({ item }) => item.getField("title"));
    await waitFor(
      () => order().join() === "Column A,Column C,Column B",
      () => `sorted order (got ${order().join()})`,
    );
  });

  it("updates when a tag is added to an item", async function () {
    cell(tagged); // make sure the row is cached
    tagged.addTag("col-new");
    await tagged.saveTx();
    await waitFor(
      () => cell(tagged) === "col-alpha, col-new, col-zeta",
      () => `added tag (got "${cell(tagged)}")`,
    );
  });

  it("updates when a tag is renamed", async function () {
    cell(tagged);
    await Zotero.Tags.rename(libraryID(), "col-zeta", "col-omega");
    await waitFor(
      () => cell(tagged) === "col-alpha, col-new, col-omega",
      () => `renamed tag (got "${cell(tagged)}")`,
    );
  });

  it("updates when a tag is deleted from the library", async function () {
    cell(single);
    const tagID = Zotero.Tags.getID("col-beta") as number;
    await Zotero.Tags.removeFromLibrary(libraryID(), [tagID]);
    await waitFor(
      () => cell(single) === "",
      () => `deleted tag (got "${cell(single)}")`,
    );
  });

  it("follows the Tag Selector's Display Automatic setting", async function () {
    single.addTag("col-auto", 1);
    await single.saveTx();
    await waitFor(() => cell(single) === "col-auto", "automatic tag shown");

    Zotero.Prefs.set("tagSelector.showAutomatic", false);
    await waitFor(() => cell(single) === "", "automatic tag hidden");
  });
});
