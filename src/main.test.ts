import assert from "node:assert/strict";
import test from "node:test";
import { createScreen } from "./main.ts";

test("the screen starts blank", () => {
  assert.deepEqual(createScreen(), { backgroundColor: "#ffffff" });
});
