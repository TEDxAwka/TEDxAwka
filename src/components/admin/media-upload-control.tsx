"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

type EventOption = { id: string; name: string };

export function MediaUploadControl({ events }: { events: EventOption[] }) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function upload(file?: File) {
    if (!file) return;
    setError("");
    setBusy(true);
    try {
      const form = new FormData();
      form.set("file", file);
      form.set("altText", file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "));
      form.set("eventId", events[0]?.id ?? "");
      form.set("status", "published");
      const response = await fetch("/api/media/upload", { method: "POST", body: form });
      const result = await response.json() as { media?: { id: string }; error?: string };
      if (!response.ok || !result.media) throw new Error(result.error ?? "Unable to upload image.");
      router.push("/admin/media?asset=" + result.media.id + "&saved=published");
      router.refresh();
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Unable to upload image.");
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return <div className="media-upload-control">
    <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" aria-label="Choose an image" disabled={busy} onChange={(event) => void upload(event.target.files?.[0])} />
    <button type="button" disabled={busy} onClick={() => fileRef.current?.click()}>{busy ? "Uploading…" : "Upload media"}</button>
    {error ? <span role="alert">{error}</span> : null}
  </div>;
}
