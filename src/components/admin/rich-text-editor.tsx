"use client";

import { useState } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";

const emptyDocument = { type: "doc", content: [{ type: "paragraph" }] };

export function RichTextEditor({ name, initialJson }: { name: string; initialJson: string }) {
  const [json, setJson] = useState(initialJson || JSON.stringify(emptyDocument));
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [StarterKit, Link.configure({ openOnClick: false, autolink: true }), Placeholder.configure({ placeholder: "Write your article…" })],
    content: safeParse(initialJson),
    onUpdate: ({ editor: current }) => setJson(JSON.stringify(current.getJSON())),
  });
  return <div className="rich-text-editor">
    <div className="rich-text-toolbar" aria-label="Article formatting">
      <button type="button" onClick={() => editor?.chain().focus().toggleBold().run()} aria-pressed={editor?.isActive("bold") ?? false}><strong>B</strong></button>
      <button type="button" onClick={() => editor?.chain().focus().toggleItalic().run()} aria-pressed={editor?.isActive("italic") ?? false}><em>I</em></button>
      <button type="button" onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()} aria-pressed={editor?.isActive("heading", { level: 2 }) ?? false}>H2</button>
      <button type="button" onClick={() => editor?.chain().focus().toggleBulletList().run()} aria-pressed={editor?.isActive("bulletList") ?? false}>• List</button>
    </div>
    <EditorContent editor={editor} />
    <input type="hidden" name={name} value={json} />
  </div>;
}

function safeParse(value: string) {
  if (!value) return emptyDocument;
  try {
    const parsed: unknown = JSON.parse(value);
    return parsed && typeof parsed === "object" ? parsed : emptyDocument;
  } catch { return emptyDocument; }
}
