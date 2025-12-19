"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/auth";

type Protein = { id: number; filename: string; path: string };
type Molecule = { id: number; smiles: string };
type DockJob = { id: number; status: string; score?: number; pose_path?: string };

export default function DockingPage() {
  const [proteins, setProteins] = useState<Protein[]>([]);
  const [molecules, setMolecules] = useState<Molecule[]>([]);
  const [proteinId, setProteinId] = useState<number | "">("");
  const [moleculeId, setMoleculeId] = useState<number | "">("");
  const [resp, setResp] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [job, setJob] = useState<DockJob | null>(null);
  const [polling, setPolling] = useState(false);

  const base = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:8000/api/v1";

  const loadLists = async () => {
    try {
      const [ps, ms] = await Promise.all([
        api<Protein[]>("/proteins"),
        api<Molecule[]>("/molecules"),
      ]);
      setProteins(ps);
      setMolecules(ms);
      if (ps.length && proteinId === "") setProteinId(ps[0].id);
      if (ms.length && moleculeId === "") setMoleculeId(ms[0].id);
    } catch (e: any) {
      setError(e?.message || "Failed to load lists");
    }
  };

  useEffect(() => {
    loadLists();
  }, []);

  const runSync = async () => {
    if (proteinId === "" || moleculeId === "") return;
    setError(null);
    setLoading(true);
    try {
      const r = await api<DockJob>("/docking/run", {
        method: "POST",
        body: JSON.stringify({ protein_id: Number(proteinId), molecule_id: Number(moleculeId) }),
      });
      setResp(r);
      setJob(r);
    } catch (e: any) {
      setError(e?.message || "Docking failed");
    } finally {
      setLoading(false);
    }
  };

  const enqueueRQ = async () => {
    if (proteinId === "" || moleculeId === "") return;
    setError(null);
    setLoading(true);
    try {
      const r = await api<DockJob>("/docking/enqueue", {
        method: "POST",
        body: JSON.stringify({ protein_id: Number(proteinId), molecule_id: Number(moleculeId) }),
      });
      setJob(r);
      setPolling(true);
    } catch (e: any) {
      setError(e?.message || "Enqueue failed");
    } finally {
      setLoading(false);
    }
  };

  const enqueueCelery = async () => {
    if (proteinId === "" || moleculeId === "") return;
    setError(null);
    setLoading(true);
    try {
      const r = await api<DockJob>("/docking/enqueue_celery", {
        method: "POST",
        body: JSON.stringify({ protein_id: Number(proteinId), molecule_id: Number(moleculeId) }),
      });
      setJob(r);
      setPolling(true);
    } catch (e: any) {
      setError(e?.message || "Enqueue (Celery) failed");
    } finally {
      setLoading(false);
    }
  };

  // Poll job status when queued/running
  useEffect(() => {
    if (!job || !polling) return;
    const t = setInterval(async () => {
      try {
        const j = await api<DockJob>(`/docking/job/${job.id}`);
        setJob(j);
        if (j.status === "completed" || j.status === "failed") {
          setPolling(false);
        }
      } catch (_) {}
    }, 2000);
    return () => clearInterval(t);
  }, [job, polling]);

  const downloadPose = (format: "pdbqt" | "sdf") => {
    if (!job) return;
    window.open(`${base}/docking/pose/${job.id}?format=${format}`, "_blank");
  };

  return (
    <div>
      <h1 className="text-2xl font-semibold">Docking</h1>

      <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3">
        <div>
          <label className="block text-sm mb-1">Protein</label>
          <select className="border rounded px-3 py-2 w-full" value={proteinId as any} onChange={(e)=>setProteinId(e.target.value === "" ? "" : Number(e.target.value))}>
            <option value="">Select protein</option>
            {proteins.map(p => (
              <option key={p.id} value={p.id}>{p.filename} (#{p.id})</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm mb-1">Molecule</label>
          <select className="border rounded px-3 py-2 w-full" value={moleculeId as any} onChange={(e)=>setMoleculeId(e.target.value === "" ? "" : Number(e.target.value))}>
            <option value="">Select molecule</option>
            {molecules.map(m => (
              <option key={m.id} value={m.id}>{m.smiles} (#{m.id})</option>
            ))}
          </select>
        </div>
        <div className="flex items-end gap-2">
          <button onClick={runSync} disabled={loading || proteinId === "" || moleculeId === ""} className="px-3 py-2 rounded bg-black text-white disabled:opacity-50">Run sync</button>
          <button onClick={enqueueRQ} disabled={loading || proteinId === "" || moleculeId === ""} className="px-3 py-2 rounded border">Enqueue (RQ)</button>
          <button onClick={enqueueCelery} disabled={loading || proteinId === "" || moleculeId === ""} className="px-3 py-2 rounded border">Enqueue (Celery)</button>
        </div>
      </div>
      {error && <p className="text-red-600 text-sm mt-2">{error}</p>}

      {job && (
        <div className="mt-6 border rounded p-3 text-sm">
          <div><span className="font-medium">Job:</span> #{job.id}</div>
          <div><span className="font-medium">Status:</span> {job.status}</div>
          {job.score != null && <div><span className="font-medium">Score:</span> {job.score}</div>}
          {job.pose_path && (
            <div className="mt-2 flex items-center gap-3">
              <button onClick={()=>downloadPose("pdbqt")} className="px-3 py-1 rounded border">Download PDBQT</button>
              <button onClick={()=>downloadPose("sdf")} className="px-3 py-1 rounded border">Download SDF</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
