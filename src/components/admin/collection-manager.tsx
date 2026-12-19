"use client";

import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { ListEditorShell } from "@/components/admin/list-editor-shell";
import { RichTextEditor } from "@/components/admin/rich-text-editor";

export type CollectionStatus = "draft" | "published" | "archived";
export type CollectionField = { name: string; label: string; type?: "text" | "url" | "email" | "number" | "date" | "datetime-local" | "textarea" | "richtext" | "select"; required?: boolean; placeholder?: string; rows?: number; options?: Array<{ value: string; label: string }> };
export type CollectionRecord = { id: string; status: CollectionStatus; values: Record<string, string>; cells: string[] };
type ServerAction = (formData: FormData) => void | Promise<void>;

export function CollectionManager({
  title,
  description,
  createLabel,
  columns,
  fields,
  records,
  selectedId,
  action,
  secondaryActionLabel,
  createAction,
  serverPreview = false,
  emptyLabel = "No records yet.",
}: {
  title: string;
  description: string;
  createLabel: string;
  columns: string[];
  fields: CollectionField[];
  records: CollectionRecord[];
  selectedId?: string;
  action: ServerAction;
  secondaryActionLabel?: string;
  createAction?: ReactNode;
  serverPreview?: boolean;
  emptyLabel?: string;
}) {
  const [filter, setFilter] = useState<"ALL" | "PUBLISHED" | "DRAFT">("ALL");
  const [search, setSearch] = useState("");
  const [selectedRecordId, setSelectedRecordId] = useState(selectedId ?? "");
  const [preview, setPreview] = useState(false);
  const [previewValues, setPreviewValues] = useState<Record<string, string>>({});
  const [previewHtml, setPreviewHtml] = useState("");
  const [previewError, setPreviewError] = useState("");
  const selected = records.find((record) => record.id === selectedRecordId);
  const filtered = useMemo(() => records.filter((record) => {
    const matchesStatus = filter === "ALL" || record.status.toUpperCase() === filter;
    return matchesStatus && Object.values(record.values).join(" ").toLowerCase().includes(search.toLowerCase());
  }), [records, filter, search]);

  useEffect(() => {
    if (selectedId && records.some((record) => record.id === selectedId)) setSelectedRecordId(selectedId);
  }, [selectedId, records]);

  async function openPreview(form: HTMLFormElement | null) {
    if (!form) return;
    const values = Object.fromEntries(new FormData(form).entries());
    const stringValues = Object.fromEntries(Object.entries(values).map(([key, value]) => [key, String(value)]));
    setPreviewError("");
    if (serverPreview) {
      try {
        const response = await fetch("/api/preview", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(stringValues) });
        const result = await response.json() as { title?: string; category?: string; excerpt?: string; html?: string; error?: string };
        if (!response.ok) throw new Error(result.error ?? "Article preview could not be prepared.");
        setPreviewValues({ title: result.title ?? "", category: result.category ?? "", excerpt: result.excerpt ?? "" });
        setPreviewHtml(result.html ?? "");
      } catch (error) {
        setPreviewError(error instanceof Error ? error.message : "Article preview could not be prepared.");
        return;
      }
    } else {
      setPreviewValues(stringValues);
      setPreviewHtml("");
    }
    setPreview(true);
  }

  const filterControls = <div className="collection-filter-row">
    {(["ALL", "PUBLISHED", "DRAFT"] as const).map((value) => <button key={value} type="button" className={filter === value ? "active" : ""} onClick={() => setFilter(value)}>{value}</button>)}
    <label><span className="sr-only">Search records</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search and filter records" /></label>
  </div>;

  const table = <div className="collection-table-card">
    <div className="collection-table-title"><h2>{filter === "ALL" ? "All records" : `${filter[0]}${filter.slice(1).toLowerCase()} records`}</h2><span>Search · Filter · Sort</span></div>
    <div className="collection-table-scroll"><table>
      <thead><tr>{columns.map((column) => <th key={column}>{column}</th>)}<th>Status</th></tr></thead>
      <tbody>
        {filtered.map((record) => <tr key={record.id} className={selectedRecordId === record.id ? "collection-row-selected" : ""}>
        {record.cells.map((cell, index) => index === 0
            ? <td key={`${record.id}-${index}`}><button className="collection-row-link" type="button" onClick={() => setSelectedRecordId(record.id)}>{cell}</button></td>
            : <td key={`${record.id}-${index}`}>{cell}</td>)}
          <td><button className={`collection-status ${record.status}`} type="button" onClick={() => setSelectedRecordId(record.id)}>{record.status}</button></td>
        </tr>)}
        {!filtered.length ? <tr><td className="collection-no-records" colSpan={columns.length + 1}>{records.length ? "No records match this filter." : emptyLabel}</td></tr> : null}
      </tbody>
    </table></div>
    <p className="collection-record-count">{String(filtered.length).padStart(2, "0")} records shown</p>
  </div>;

  const editor = <>
    <div className="collection-editor-heading"><h2>{selected ? `${title} details` : `New ${title.toLowerCase().replace(/s$/, "")}`}</h2><button type="button" onClick={() => setSelectedRecordId("")}>Clear</button></div>
    <form action={action} key={selected?.id ?? "new"}>
      <input type="hidden" name="id" value={selected?.id ?? ""} />
      <input type="hidden" name="sortOrder" value={selected?.values.sortOrder ?? String(records.length)} />
      {fields.map((field) => <label className="collection-field" key={field.name}>
        <span>{field.label}{field.required ? <b aria-hidden="true"> *</b> : null}</span>
        {field.type === "textarea" ? <textarea name={field.name} rows={field.rows ?? 4} defaultValue={selected?.values[field.name] ?? ""} placeholder={field.placeholder} required={field.required} />
          : field.type === "richtext" ? <RichTextEditor name={field.name} initialJson={selected?.values[field.name] ?? ""} />
          : field.type === "select" ? <select name={field.name} defaultValue={selected?.values[field.name] ?? ""} required={field.required}><option value="">Select…</option>{field.options?.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select>
            : <input name={field.name} type={field.type ?? "text"} defaultValue={selected?.values[field.name] ?? ""} placeholder={field.placeholder} required={field.required} />}
      </label>)}
      <div className="collection-editor-actions">
        <button className="collection-button-secondary" type="submit" name="actionStatus" value="draft">Save draft</button>
        <button className="collection-button-secondary" type="button" onClick={(event) => openPreview(event.currentTarget.form)}>Preview</button>
        <button className="collection-button-primary" type="submit" name="actionStatus" value="published">Publish</button>
      </div>
    </form>
  </>;

  return <>
    <section className="collection-banner"><div><p>TEDxAWKA / MANAGEMENT</p><h2>{title}</h2><span>{description}</span></div><div className="collection-banner-actions">{secondaryActionLabel ? <button type="button" onClick={() => window.print()}>{secondaryActionLabel}</button> : null}{createAction ?? <button type="button" onClick={() => setSelectedRecordId("")}>{createLabel}</button>}</div></section>
    <ListEditorShell title={title} filters={filterControls} table={table} editor={editor} />
    {previewError ? <p className="collection-error" role="alert">{previewError}</p> : null}
    {preview ? <div className="collection-preview-backdrop" role="presentation" onClick={() => setPreview(false)}><section className="collection-preview" role="dialog" aria-modal="true" aria-labelledby="collection-preview-title" onClick={(event) => event.stopPropagation()}><button className="collection-preview-close" type="button" aria-label="Close preview" onClick={() => setPreview(false)}>×</button><p>CONTENT PREVIEW</p><h2 id="collection-preview-title">{previewValues.title || previewValues.name || previewValues.question || previewValues.filename || "Preview"}</h2>{serverPreview ? <><p>{previewValues.category}</p><p>{previewValues.excerpt}</p><div className="news-preview-body" dangerouslySetInnerHTML={{ __html: previewHtml }} /></> : fields.filter((field) => field.type === "textarea").map((field) => <p key={field.name}>{previewValues[field.name]}</p>)}</section></div> : null}
  </>;
}
