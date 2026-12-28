"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";

export async function api<T = Record<string, unknown>>(path: string, method = "GET", body?: unknown): Promise<T> {
  const response = await fetch(`/api/admin/${path}`, {
    method,
    headers: body === undefined ? undefined : { "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: "no-store",
  });
  if (response.status === 401) {
    window.location.href = "/admin/login";
    throw new Error("Please sign in again.");
  }
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.error || "Something went wrong.");
  return payload as T;
}

export async function uploadImage(file: File): Promise<string> {
  const form = new FormData();
  form.append("file", file);
  const response = await fetch("/api/admin/upload", { method: "POST", body: form });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.error || `Could not upload ${file.name}.`);
  return payload.url as string;
}

type Notify = (message: string, kind?: "success" | "error") => void;
export const NotifyContext = createContext<Notify>(() => undefined);

export function useAction() {
  const notify = useContext(NotifyContext);
  const [busy, setBusy] = useState(false);
  const run = useCallback(
    async (work: () => Promise<unknown>, success = "Saved.") => {
      setBusy(true);
      try {
        await work();
        if (success) notify(success, "success");
        return true;
      } catch (error) {
        notify(error instanceof Error ? error.message : "Something went wrong.", "error");
        return false;
      } finally {
        setBusy(false);
      }
    },
    [notify],
  );
  return { busy, run };
}

export function useData<T>(path: string) {
  const notify = useContext(NotifyContext);
  const [data, setData] = useState<T | null>(null);
  const reload = useCallback(async () => {
    try {
      setData(await api<T>(path));
    } catch (error) {
      notify(error instanceof Error ? error.message : "Could not load.", "error");
    }
  }, [path, notify]);
  useEffect(() => {
    void reload();
  }, [reload]);
  return { data, reload };
}

export function Field({ label, help, children }: { label: string; help?: string; children: ReactNode }) {
  return (
    <label>
      {label}
      {children}
      {help ? <span className="help">{help}</span> : null}
    </label>
  );
}

export function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="check">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  );
}

export function ImagePicker({ label, value, onChange }: { label: string; value: string; onChange: (url: string) => void }) {
  const { busy, run } = useAction();
  return (
    <div className="image-picker">
      <span className="field-label">{label}</span>
      <div className="image-picker-row">
        {value ? <img src={value} alt="" /> : <div className="image-empty">No image</div>}
        <div className="row-actions">
          <label className="btn btn-outline btn-small file-btn">
            {busy ? "Uploading…" : value ? "Replace image" : "Upload image"}
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              disabled={busy}
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (file) void run(async () => onChange(await uploadImage(file)), "");
              }}
            />
          </label>
          {value ? <button type="button" className="btn btn-outline btn-small" onClick={() => onChange("")}>Remove</button> : null}
        </div>
      </div>
    </div>
  );
}

export function confirmDelete(what: string) {
  return window.confirm(`Delete ${what}? This cannot be undone.`);
}

export function Loading() {
  return <p className="caption">Loading…</p>;
}
