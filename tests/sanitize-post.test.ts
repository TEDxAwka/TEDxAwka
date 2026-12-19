import assert from "node:assert/strict";
import test from "node:test";
import { sanitizePostContent } from "../src/lib/sanitize-post";

test("article sanitizer renders allowed rich text and escapes markup", () => {
  const body = JSON.stringify({
    type: "doc",
    content: [
      { type: "heading", attrs: { level: 2 }, content: [{ type: "text", text: "Ideas & <action>" }] },
      { type: "paragraph", content: [{ type: "text", text: "Read more", marks: [{ type: "link", attrs: { href: "https://example.com/story" } }] }] },
    ],
  });
  const result = sanitizePostContent(body);
  assert.match(result.html, /<h2>Ideas &amp; &lt;action&gt;<\/h2>/);
  assert.match(result.html, /<a href="https:\/\/example\.com\/story" rel="nofollow noopener">Read more<\/a>/);
});

test("article sanitizer removes unsupported nodes and unsafe links", () => {
  const body = JSON.stringify({
    type: "doc",
    content: [
      { type: "script", content: [{ type: "text", text: "alert(1)" }] },
      { type: "paragraph", content: [{ type: "text", text: "unsafe", marks: [{ type: "link", attrs: { href: "javascript:alert(1)" } }] }] },
    ],
  });
  const result = sanitizePostContent(body);
  assert.equal(result.html, "<p>unsafe</p>");
});

test("article sanitizer rejects malformed editor documents", () => {
  assert.throws(() => sanitizePostContent("not json"), /not valid editor data/);
  assert.throws(() => sanitizePostContent(JSON.stringify({ type: "paragraph" })), /must be a valid rich-text document/);
});
