import assert from "node:assert/strict";
import { test } from "node:test";
import { webLink } from "./webLink.ts";

test("only web addresses become links", () => {
  assert.equal(webLink("https://example.com/a"), "https://example.com/a");
  assert.equal(webLink("figma.com/proto/x"), "https://figma.com/proto/x");
  for (const bad of ["javascript:alert(1)", "data:text/html,x", "", null, undefined]) assert.equal(webLink(bad), undefined);
});
