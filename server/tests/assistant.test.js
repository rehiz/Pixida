import { test } from "node:test";
import assert from "node:assert/strict";
import { toPlainText } from "../routes/AIassistant.js";

test("toPlainText strips markdown the chat widget can't render", () => {
  const input = "## Rome in 3 days\n**Day 1:** Colosseum\n* Forum\n• Palatine\n__Tip__: book ahead";
  assert.equal(toPlainText(input), "Rome in 3 days\nDay 1: Colosseum\n- Forum\n- Palatine\nTip: book ahead");
});

test("toPlainText leaves plain text alone", () => {
  assert.equal(toPlainText("  Pack an umbrella.  "), "Pack an umbrella.");
});
