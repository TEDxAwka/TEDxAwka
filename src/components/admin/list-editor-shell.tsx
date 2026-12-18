import type { ReactNode } from "react";

export type ListEditorFilter = "ALL" | "PUBLISHED" | "DRAFT";

export type ListEditorShellProps = {
  title: string;
  description?: string;
  filters?: ReactNode;
  table: ReactNode;
  editor: ReactNode;
};

/** Shared list, filters, table, and side editor composition for admin content screens. */
export function ListEditorShell({ title, description, filters, table, editor }: ListEditorShellProps) {
  return (
    <section className="admin-list-editor-shell" aria-label={`${title} management`}>
      <nav aria-label={`${title} status filters`}>{filters}</nav>
      <section aria-label={`${title} records`}>{table}</section>
      <aside aria-label={`${title} editor`}>{editor}</aside>
    </section>
  );
}
