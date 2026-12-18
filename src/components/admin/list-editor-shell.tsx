import type { ReactNode } from "react";

export type ListEditorFilter = "ALL" | "PUBLISHED" | "DRAFT";

export type ListEditorShellProps = {
  title: string;
  description?: string;
  filters?: readonly ListEditorFilter[];
  table: ReactNode;
  editor: ReactNode;
};

/** Shared admin list/editor composition. Apply frame-specific styling after the Figma frame is supplied. */
export function ListEditorShell({ title, description, filters = ["ALL", "PUBLISHED", "DRAFT"], table, editor }: ListEditorShellProps) {
  return (
    <main aria-labelledby="list-editor-title">
      <header>
        <h1 id="list-editor-title">{title}</h1>
        {description ? <p>{description}</p> : null}
      </header>
      <nav aria-label={`${title} status filters`}>
        {filters.map((filter) => <button key={filter} type="button">{filter}</button>)}
      </nav>
      <section aria-label={`${title} records`}>{table}</section>
      <aside aria-label={`${title} editor`}>
        {editor}
        <div>
          <button type="button">Save draft</button>
          <button type="button">Preview</button>
          <button type="button">Publish</button>
        </div>
      </aside>
    </main>
  );
}
