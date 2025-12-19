"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/auth";

type Molecule = { id: number; smiles: string };

export default function AdmetPage() {
  const [molecules, setMolecules] = useState<Molecule[]>([]);
  const [moleculeId, setMoleculeId] = useState<number | "">("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resp, setResp] = useState<any>(null);

  const load = async () => {
    try {
      const data = await api<Molecule[]>("/molecules");
      setMolecules(data);
      if (data.length && moleculeId === "") setMoleculeId(data[0].id);
    } catch (e: any) {
      setError(e?.message || "Failed to load molecules");
    }
  };

  useEffect(() => {
    load();
  }, []);

  const predict = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setResp(null);
    if (moleculeId === "") return;
    try {
      setLoading(true);
      const r = await api("/admet/predict", {
        method: "POST",
        body: JSON.stringify({ molecule_id: Number(moleculeId) }),
      });
      setResp(r);
    } catch (e: any) {
      setError(e?.message || "Prediction failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-semibold">ADMET Prediction</h1>

      <form onSubmit={predict} className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3">
        <div>
          <label className="block text-sm mb-1">Molecule</label>
          <select className="border rounded px-3 py-2 w-full" value={moleculeId as any} onChange={(e)=>setMoleculeId(e.target.value === "" ? "" : Number(e.target.value))}>
            <option value="">Select molecule</option>
            {molecules.map(m => (
              <option key={m.id} value={m.id}>{m.smiles} (#{m.id})</option>
            ))}
          </select>
        </div>
        <div className="flex items-end">
          <button disabled={loading || moleculeId === ""} className="px-4 py-2 rounded bg-black text-white disabled:opacity-50">{loading?"Predicting...":"Predict"}</button>
        </div>
      </form>
      {error && <p className="text-red-600 text-sm mt-2">{error}</p>}

      {resp && (
        <div className="mt-6 border rounded p-3 text-sm">
          <div className="font-medium mb-2">Result</div>
          <pre className="bg-zinc-100 p-3 overflow-auto text-sm">{JSON.stringify(resp, null, 2)}</pre>
        </div>
      )}
    </div>
  );
}
