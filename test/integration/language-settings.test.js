const { describe, beforeEach, afterEach, it } = require("node:test");
const assert = require("node:assert/strict");
describe("language-csv editing defaults", () => {
  let editor;
  beforeEach(async () => {
    await lumine.packages.activatePackage("language-source");
    await lumine.packages.activatePackage("language-csv");

    editor = await lumine.workspace.open();
    editor.setGrammar(lumine.grammars.grammarForScopeName("source.csv"));
    editor.setText("name,value");
    await editor.whenGrammarSettled();
  });
  afterEach(() => editor?.destroy());

  it("uses the correct comment operation in source.csv", async () => {
    editor.setGrammar(lumine.grammars.grammarForScopeName("source.csv"));
    editor.setText("name,value");
    await editor.whenGrammarSettled();
    await editor.toggleLineCommentsForBufferRows(0, editor.getLastBufferRow());
    await editor.whenGrammarSettled();
    assert.equal(editor.getText(), "name,value");
  });

  it("uses the correct comment operation in source.tsv", async () => {
    editor.setGrammar(lumine.grammars.grammarForScopeName("source.tsv"));
    editor.setText("name\tvalue");
    await editor.whenGrammarSettled();
    await editor.toggleLineCommentsForBufferRows(0, editor.getLastBufferRow());
    await editor.whenGrammarSettled();
    assert.equal(editor.getText(), "name\tvalue");
  });

  it("exposes no inherited C-style delimiters and respects an explicit user override", async () => {
    const before = await editor.getCommentDelimitersForBufferPosition([0, 0]);
    assert.equal(before?.line, undefined);
    assert.equal(before?.block, undefined);
    const options = { scopeSelector: ".source.csv" };
    try {
      lumine.config.set("editor.commentStart", "// ", options);
      lumine.config.set("editor.commentEnd", "", options);
      lumine.config.set("editor.commentDelimiters", { line: "//" }, options);
      await editor.toggleLineCommentsForBufferRows(0, 0);
      await editor.whenGrammarSettled();
      assert.equal(editor.lineTextForBufferRow(0), "// " + "name,value");
    } finally {
      for (const key of ["commentStart", "commentEnd", "commentDelimiters"])
        lumine.config.unset("editor." + key, options);
    }
  });
});
