"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/auth";

 type Molecule = { id: number; smiles: string; score?: number; created_at?: string };

export default function MoleculesPage() {
  const [items, setItems] = useState<Molecule[]>([]);
  const [num, setNum] = useState(5);
  const [targetId, setTargetId] = useState<number | "">("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [qSmiles, setQSmiles] = useState("");
  const [topK, setTopK] = useState(10);
  const [searchIds, setSearchIds] = useState<number[]>([]);
  const [searchErr, setSearchErr] = useState<string | null>(null);

  const load = async () => {
    try {
      const data = await api<Molecule[]>("/molecules");
      setItems(data);
    } catch (e: any) {
      setError(e?.message || "Failed to load molecules");
    }
  };

  useEffect(() => {
    load();
  }, []);

  const onGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      setLoading(true);
      await api<Molecule[]>("/molecules/generate", {
        method: "POST",
        body: JSON.stringify({ num, target_id: targetId === "" ? null : Number(targetId) }),
      });
      await load();
    } catch (e: any) {
      setError(e?.message || "Generation failed");
    } finally {
      setLoading(false);
    }
  };

  const onSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setSearchErr(null);
    setSearchIds([]);
    try {
      const ids = await api<number[]>("/molecules/search", {
        method: "POST",
        body: JSON.stringify({ smiles: qSmiles, top_k: topK }),
      });
      setSearchIds(ids);
    } catch (e: any) {
      setSearchErr(e?.message || "Search failed");
    }
  };

  const base = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:8000/api/v1";

  return (
    <div>
      <h1 className="text-2xl font-semibold">Molecules</h1>

      <form onSubmit={onGenerate} className="mt-4 flex flex-wrap items-end gap-3">
        <div>
          <label className="block text-sm mb-1">Num</label>
          <input type="number" min={1} max={100} value={num} onChange={(e)=>setNum(parseInt(e.target.value||"5",10))} className="border rounded px-3 py-2 w-28" />
        </div>
        <div>
          <label className="block text-sm mb-1">Target protein ID (optional)</label>
          <input type="number" value={targetId as any} onChange={(e)=>setTargetId(e.target.value === "" ? "" : parseInt(e.target.value,10))} className="border rounded px-3 py-2 w-44" />
        </div>
        <button disabled={loading} className="px-4 py-2 rounded bg-black text-white disabled:opacity-50">
          {loading ? "Generating..." : "Generate"}
        </button>
      </form>
      {error && <p className="text-red-600 text-sm mt-2">{error}</p>}

      <div className="mt-6 flex items-center gap-3 text-sm">
        <a className="underline" href={`${base}/molecules/export.csv`} target="_blank">Export CSV</a>
        <a className="underline" href={`${base}/molecules/export.smi`} target="_blank">Export SMI</a>
        <a className="underline" href={`${base}/molecules/export.sdf`} target="_blank">Export SDF</a>
      </div>

      <h2 className="text-xl font-semibold mt-8">Your molecules</h2>
      <div className="mt-3 border rounded divide-y">
        {items.length === 0 && <div className="p-3 text-sm text-zinc-600">No molecules yet.</div>}
        {items.map((m) => (
          <div key={m.id} className="p-3 text-sm flex items-center justify-between gap-3">
            <div>
              <div className="font-medium">{m.smiles}</div>
              <div className="text-zinc-600">ID: {m.id}{m.score != null ? ` · Score: ${m.score}` : ""}</div>
            </div>
          </div>
        ))}
      </div>

      <h2 className="text-xl font-semibold mt-8">Similarity search</h2>
      <form onSubmit={onSearch} className="mt-3 flex flex-wrap items-end gap-3">
        <div className="flex-1 min-w-64">
          <label className="block text-sm mb-1">Query SMILES</label>
          <input value={qSmiles} onChange={(e)=>setQSmiles(e.target.value)} className="border rounded px-3 py-2 w-full" placeholder="e.g., C1=CC=CC=C1" />
        </div>
        <div>
          <label className="block text-sm mb-1">Top-K</label>
          <input type="number" min={1} max={100} value={topK} onChange={(e)=>setTopK(parseInt(e.target.value||"10",10))} className="border rounded px-3 py-2 w-28" />
        </div>
        <button className="px-4 py-2 rounded bg-black text-white">Search</button>
      </form>
      {searchErr && <p className="text-red-600 text-sm mt-2">{searchErr}</p>}
      {searchIds.length > 0 && (
        <div className="mt-3 text-sm">
          <div className="text-zinc-600">Top results (IDs):</div>
          <div className="mt-1 flex flex-wrap gap-2">
            {searchIds.map((id) => (
              <span key={id} className="px-2 py-1 rounded border">{id}</span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
