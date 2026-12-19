import assert from "node:assert/strict";
import test from "node:test";
import { isRoleAllowed } from "../src/lib/roles";

test("admin and editor roles are limited to explicitly allowed actions", () => {
  assert.equal(isRoleAllowed("admin", ["admin"]), true);
  assert.equal(isRoleAllowed("editor", ["admin"]), false);
  assert.equal(isRoleAllowed("editor", ["admin", "editor"]), true);
  assert.equal(isRoleAllowed("viewer", ["admin", "editor"]), false);
});
