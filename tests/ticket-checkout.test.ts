import assert from "node:assert/strict";
import test from "node:test";
import { getEligibleCheckoutUrl, isWithinSalesWindow, validateCheckoutUrl } from "../src/lib/ticket-checkout";

test("checkout URL accepts HTTPS links and normalizes them", () => {
  assert.equal(validateCheckoutUrl("https://payments.example/checkout/1"), "https://payments.example/checkout/1");
});

test("checkout URL rejects HTTP, malformed, and empty values", () => {
  assert.equal(validateCheckoutUrl("http://payments.example/checkout/1"), null);
  assert.equal(validateCheckoutUrl("not a URL"), null);
  assert.equal(validateCheckoutUrl(""), null);
});

test("sales window is inclusive at its boundaries", () => {
  const now = 1_800_000_000_000;
  assert.equal(isWithinSalesWindow(new Date(now), new Date(now), now), true);
  assert.equal(isWithinSalesWindow(new Date(now + 1), undefined, now), false);
  assert.equal(isWithinSalesWindow(undefined, new Date(now - 1), now), false);
  assert.equal(isWithinSalesWindow(undefined, undefined, now), true);
});

test("ticket redirect requires published ticket and event plus an open secure checkout", () => {
  const now = 1_800_000_000_000;
  const ticket = { status: "published", checkoutUrl: "https://pay.example/ticket", salesStartAt: new Date(now - 1000), salesEndAt: new Date(now + 1000) };
  assert.equal(getEligibleCheckoutUrl(ticket, "published", now), ticket.checkoutUrl);
  assert.equal(getEligibleCheckoutUrl({ ...ticket, status: "draft" }, "published", now), null);
  assert.equal(getEligibleCheckoutUrl(ticket, "draft", now), null);
  assert.equal(getEligibleCheckoutUrl({ ...ticket, salesStartAt: new Date(now + 1) }, "published", now), null);
  assert.equal(getEligibleCheckoutUrl({ ...ticket, salesEndAt: new Date(now - 1) }, "published", now), null);
  assert.equal(getEligibleCheckoutUrl({ ...ticket, checkoutUrl: "http://pay.example/ticket" }, "published", now), null);
});
