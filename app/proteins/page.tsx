"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/auth";

type Protein = { id: number; filename: string; format: string; path: string; created_at?: string };

export default function ProteinsPage() {
  const [items, setItems] = useState<Protein[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastResp, setLastResp] = useState<any>(null);

  const load = async () => {
    try {
      const data = await api<Protein[]>("/proteins");
      setItems(data);
    } catch (e: any) {
      setError(e?.message || "Failed to load proteins");
    }
  };

  useEffect(() => {
    load();
  }, []);

  const onUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!file) return;
    try {
      setLoading(true);
      const body = new FormData();
      body.append("file", file);
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE || "http://localhost:8000/api/v1"}/proteins/upload`, {
        method: "POST",
        body,
        headers: (() => {
          // Authorization header is managed in lib/auth only for api(); here we keep it simple for FormData.
          // If needed, we could extract and append the Bearer token here too.
          const h: any = {};
          try {
            const token = localStorage.getItem("dgx_token");
            if (token) h["Authorization"] = `Bearer ${token}`;
          } catch {}
          return h;
        })(),
      });
      if (!res.ok) throw new Error(await res.text());
      const json = await res.json();
      setLastResp(json);
      setFile(null);
      await load();
    } catch (e: any) {
      setError(e?.message || "Upload failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-semibold">Proteins</h1>

      <form onSubmit={onUpload} className="mt-4 flex items-center gap-3">
        <input type="file" accept=".pdb,.cif" onChange={(e)=>setFile(e.target.files?.[0] || null)} />
        <button disabled={loading} className="px-4 py-2 rounded bg-black text-white disabled:opacity-50">
          {loading ? "Uploading..." : "Upload"}
        </button>
      </form>
      {error && <p className="text-red-600 text-sm mt-2">{error}</p>}
      {lastResp && (
        <pre className="mt-3 p-3 bg-zinc-100 text-sm overflow-auto">{JSON.stringify(lastResp, null, 2)}</pre>
      )}

      <h2 className="text-xl font-semibold mt-8">Your uploads</h2>
      <div className="mt-3 border rounded divide-y">
        {items.length === 0 && <div className="p-3 text-sm text-zinc-600">No proteins uploaded.</div>}
        {items.map((p) => (
          <div key={p.id} className="p-3 text-sm flex items-center justify-between gap-3">
            <div>
              <div className="font-medium">{p.filename}</div>
              <div className="text-zinc-600">Format: {p.format} · Path: {p.path}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
