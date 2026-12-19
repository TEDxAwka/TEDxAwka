type SafeMark = { type: string; attrs?: Record<string, string> };
type SafeNode = { type: string; text?: string; attrs?: Record<string, string>; marks?: SafeMark[]; content?: SafeNode[] };

export function sanitizePostContent(rawBodyJson: string): { json: SafeNode; html: string } {
  let document: unknown;
  try { document = JSON.parse(rawBodyJson); } catch { throw new Error("Article content is not valid editor data."); }
  return sanitizeDocument(document);
}

function sanitizeDocument(input: unknown): { json: SafeNode; html: string } {
  if (!input || typeof input !== "object" || (input as { type?: unknown }).type !== "doc") throw new Error("Article content must be a valid rich-text document.");
  let visited = 0;
  const cleanNode = (node: unknown, depth: number): SafeNode | null => {
    if (!node || typeof node !== "object" || depth > 12 || visited++ > 1500) return null;
    const source = node as { type?: unknown; text?: unknown; content?: unknown; marks?: unknown; attrs?: unknown };
    if (typeof source.type !== "string") return null;
    if (source.type === "text") {
      if (typeof source.text !== "string") return null;
      const marks = Array.isArray(source.marks) ? source.marks.map(cleanMark).filter((mark): mark is NonNullable<typeof mark> => mark !== null) : [];
      return { type: "text", text: source.text.slice(0, 20_000), ...(marks.length ? { marks } : {}) };
    }
    const allowed = ["doc", "paragraph", "heading", "bulletList", "orderedList", "listItem", "blockquote", "horizontalRule", "hardBreak"];
    if (!allowed.includes(source.type)) return null;
    const attrs: Record<string, string> = {};
    if (source.type === "heading" && source.attrs && typeof source.attrs === "object") {
      const level = (source.attrs as { level?: unknown }).level;
      if (level === 2 || level === 3) attrs.level = String(level); else return null;
    }
    const content = Array.isArray(source.content) ? source.content.map((child) => cleanNode(child, depth + 1)).filter((child): child is SafeNode => child !== null) : [];
    return { type: source.type, ...(Object.keys(attrs).length ? { attrs } : {}), ...(content.length ? { content } : {}) };
  };
  const root = cleanNode(input, 0);
  if (!root || root.type !== "doc") throw new Error("Article content could not be sanitized.");
  return { json: root, html: renderNode(root) };
}

function cleanMark(mark: unknown): SafeMark | null {
  if (!mark || typeof mark !== "object" || typeof (mark as { type?: unknown }).type !== "string") return null;
  const source = mark as { type: string; attrs?: { href?: unknown } };
  if (["bold", "italic", "strike", "code"].includes(source.type)) return { type: source.type };
  if (source.type === "link" && typeof source.attrs?.href === "string") {
    try { const url = new URL(source.attrs.href); if (url.protocol === "https:" || url.protocol === "http:") return { type: "link", attrs: { href: url.toString() } }; } catch { return null; }
  }
  return null;
}

function renderNode(node: SafeNode): string {
  if (node.type === "text") {
    let html = escapeHtml(node.text ?? "");
    for (const mark of node.marks ?? []) {
      const tag = ({ bold: "strong", italic: "em", strike: "s", code: "code", link: "a" } as Record<string, string>)[mark.type];
      if (tag === "a") html = "<a href=\"" + escapeHtml(mark.attrs?.href ?? "") + "\" rel=\"nofollow noopener\">" + html + "</a>";
      else if (tag) html = "<" + tag + ">" + html + "</" + tag + ">";
    }
    return html;
  }
  const children = (node.content ?? []).map(renderNode).join("");
  if (node.type === "doc") return children;
  if (node.type === "heading") return "<h" + (node.attrs?.level ?? "2") + ">" + children + "</h" + (node.attrs?.level ?? "2") + ">";
  const tags: Record<string, string> = { paragraph: "p", bulletList: "ul", orderedList: "ol", listItem: "li", blockquote: "blockquote", horizontalRule: "hr", hardBreak: "br" };
  const tag = tags[node.type];
  return tag === "hr" || tag === "br" ? "<" + tag + ">" : tag ? "<" + tag + ">" + children + "</" + tag + ">" : "";
}

function escapeHtml(value: string): string { return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\"/g, "&quot;").replace(/'/g, "&#39;"); }
