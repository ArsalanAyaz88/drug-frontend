"use client";
import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { api } from "@/lib/auth";

type Protein = { id: number; filename: string; format: string; path: string; created_at?: string };

const ProteinViewer3D = dynamic(() => import("@/components/ProteinViewer3D"), { ssr: false });

export default function ProteinsPage() {
  const [items, setItems] = useState<Protein[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastResp, setLastResp] = useState<any>(null);
  const [selected, setSelected] = useState<Protein | null>(null);
  const [selectedText, setSelectedText] = useState<string | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const fileHost = (process.env.NEXT_PUBLIC_API_BASE || "http://localhost:8000/api/v1").replace(/\/api\/v1\/?$/, "");

  type ProteinStats = {
    totalAtoms: number;
    totalBonds: number;
    elements: Record<string, number>;
    residues: number;
    hetAtoms: number;
    helices: number;
    sheets: number;
    chains: { id: string; length: number }[];
  };
  const [stats, setStats] = useState<ProteinStats | null>(null);
  const [statsError, setStatsError] = useState<string | null>(null);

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
    if (!file) {
      setError("Please choose a file to upload.");
      fileInputRef.current?.click();
      return;
    }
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

  const loadProteinDetails = async (p: Protein) => {
    // Toggle: clicking the same protein closes the detail panel
    if (selected?.id === p.id) {
      setSelected(null);
      setSelectedText(null);
      setStats(null);
      setDetailError(null);
      setStatsError(null);
      return;
    }

    setSelected(p);
    setSelectedText(null);
    setDetailError(null);
    setStats(null);
    setStatsError(null);
    setDetailLoading(true);
    try {
      const cleanPath = p.path.replace(/\\/g, "/");
      const res = await fetch(`${fileHost}/${cleanPath}`);
      if (!res.ok) throw new Error("Unable to fetch protein file");
      const text = await res.text();
      setSelectedText(text);
      setStats(computeStats(text));
    } catch (e: any) {
      setDetailError(e?.message || "Failed to load protein file");
      setStatsError("Unable to parse statistics");
    } finally {
      setDetailLoading(false);
    }
  };

  const triggerFilePicker = () => {
    fileInputRef.current?.click();
  };

  const computeStats = (text: string): ProteinStats => {
    const lines = text.split(/\r?\n/);
    const elements: Record<string, number> = {};
    const residues = new Set<string>();
    let totalAtoms = 0;
    let hetAtoms = 0;
    const bonds = new Set<string>();
    const chainLengths: Record<string, number> = {};
    let helices = 0;
    let sheets = 0;

    for (const line of lines) {
      if (line.startsWith("ATOM") || line.startsWith("HETATM")) {
        totalAtoms++;
        if (line.startsWith("HETATM")) hetAtoms++;
        const elem = (line.slice(76, 78).trim() || line.slice(12, 14).trim() || "UNK").toUpperCase();
        elements[elem] = (elements[elem] || 0) + 1;
        const resName = line.slice(17, 20).trim();
        const resSeq = line.slice(22, 26).trim();
        if (resName && resSeq) residues.add(`${resName}-${resSeq}`);
      } else if (line.startsWith("SEQRES")) {
        const chain = line.slice(11, 12).trim() || line.split(/\s+/)[2] || "";
        const tokens = line.trim().split(/\s+/).slice(4);
        if (chain) chainLengths[chain] = (chainLengths[chain] || 0) + tokens.length;
      } else if (line.startsWith("HELIX")) {
        helices++;
      } else if (line.startsWith("SHEET")) {
        sheets++;
      } else if (line.startsWith("CONECT")) {
        const parts = line.trim().split(/\s+/).slice(1).map(Number).filter(Boolean);
        if (parts.length > 1) {
          const base = parts[0];
          for (let i = 1; i < parts.length; i++) {
            const pair = [base, parts[i]].sort((a, b) => a - b).join("-");
            bonds.add(pair);
          }
        }
      }
    }

    return {
      totalAtoms,
      totalBonds: bonds.size,
      elements,
      residues: residues.size,
      hetAtoms,
      helices,
      sheets,
      chains: Object.entries(chainLengths).map(([id, length]) => ({ id, length })),
    };
  };

  const atomColorLegend = [
    { el: "C", label: "Carbon", color: "#33cc33" },
    { el: "O", label: "Oxygen", color: "#ff0000" },
    { el: "N", label: "Nitrogen", color: "#0000ff" },
    { el: "S", label: "Sulfur", color: "#ffc832" },
    { el: "H", label: "Hydrogen", color: "#cccccc" },
    { el: "P", label: "Phosphorus", color: "#ff9900" },
  ];

  return (
    <div>
      <h1 className="text-2xl font-semibold">Proteins</h1>

      <form onSubmit={onUpload} className="mt-4 flex items-center gap-4 flex-wrap">
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdb,.cif"
          onChange={(e) => setFile(e.target.files?.[0] || null)}
          className="sr-only"
        />
        <button
          type="button"
          onClick={triggerFilePicker}
          className="px-4 py-2 rounded border border-slate-300 bg-white text-slate-800 shadow-sm hover:bg-slate-50"
        >
          Choose file
        </button>
        <span className="text-sm text-slate-600 min-w-[180px]">
          {file ? file.name : "No file chosen"}
        </span>
        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2 rounded bg-black text-white disabled:opacity-50"
        >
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
          <button
            key={p.id}
            onClick={() => loadProteinDetails(p)}
            className={`w-full text-left p-3 text-sm flex items-center justify-between gap-3 hover:bg-indigo-50 transition ${
              selected?.id === p.id ? "bg-indigo-50" : ""
            }`}
          >
            <div>
              <div className="font-medium">{p.filename}</div>
              <div className="text-zinc-600">Format: {p.format} · Path: {p.path}</div>
            </div>
            <span className="text-xs text-indigo-600">View</span>
          </button>
        ))}
      </div>

      {selected && (
        <div className="mt-6 border rounded-lg bg-white shadow-sm p-4 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-semibold">{selected.filename}</h3>
              <p className="text-sm text-zinc-600">
                Format: {selected.format.toUpperCase()} · Path: {selected.path}
                {selected.created_at ? ` · Uploaded: ${new Date(selected.created_at).toLocaleString()}` : ""}
              </p>
            </div>
            <div className="text-xs text-zinc-500">{detailLoading ? "Loading..." : "Ready"}</div>
          </div>

          {detailError && <div className="text-sm text-red-600">{detailError}</div>}

          <div className="grid grid-cols-1 xl:grid-cols-5 gap-4">
            <div className="xl:col-span-2 space-y-3">
              <h4 className="font-semibold">Properties & composition</h4>
              <div className="rounded border border-zinc-200 bg-zinc-50 p-3 text-sm space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-zinc-600">Format</span>
                  <span className="font-medium">{selected.format.toUpperCase()}</span>
                </div>
                <div className="flex items-start justify-between gap-2">
                  <span className="text-zinc-600">File path</span>
                  <span className="font-mono text-xs break-all">{selected.path}</span>
                </div>
                {selected.created_at && (
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-zinc-600">Uploaded</span>
                    <span className="font-medium">
                      {new Date(selected.created_at).toLocaleDateString()} {new Date(selected.created_at).toLocaleTimeString()}
                    </span>
                  </div>
                )}
                <div className="flex items-start justify-between gap-2">
                  <span className="text-zinc-600">Download</span>
                  <a
                    href={`${fileHost}/${selected.path.replace(/\\/g, "/")}`}
                    target="_blank"
                    className="text-indigo-600 hover:underline"
                    rel="noreferrer"
                  >
                    Raw file
                  </a>
                </div>
                <div className="h-px bg-zinc-200 my-1" />
                {stats && (
                  <>
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-zinc-600">Total atoms</span>
                      <span className="font-medium">{stats.totalAtoms.toLocaleString()}</span>
                    </div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-zinc-600">Bonds (CONECT)</span>
                      <span className="font-medium">{stats.totalBonds.toLocaleString()}</span>
                    </div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-zinc-600">Residues</span>
                      <span className="font-medium">{stats.residues.toLocaleString()}</span>
                    </div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-zinc-600">HETATM</span>
                      <span className="font-medium">{stats.hetAtoms.toLocaleString()}</span>
                    </div>
                    <div className="space-y-1">
                      <div className="text-zinc-600">Element counts</div>
                      <div className="grid grid-cols-2 gap-1 text-xs">
                        {Object.entries(stats.elements)
                          .sort((a, b) => b[1] - a[1])
                          .map(([el, count]) => (
                            <div
                              key={el}
                              className="flex items-center justify-between rounded border border-zinc-200 bg-white px-2 py-1"
                            >
                              <span className="font-medium">{el}</span>
                              <span>{count}</span>
                            </div>
                          ))}
                      </div>
                    </div>
                  </>
                )}
                {statsError && <div className="text-xs text-red-600">{statsError}</div>}
                <div className="text-xs text-zinc-500">
                  Tip: Use these coordinates for docking and structure inspection.
                </div>
              </div>

              <div className="flex items-center justify-between">
                <h4 className="font-semibold">Stick (planar) view</h4>
                <div className="flex flex-wrap gap-2 text-xs text-zinc-600">
                  {atomColorLegend.map((a) => (
                    <div key={a.el} className="flex items-center gap-1">
                      <span className="inline-block w-3 h-3 rounded-full border border-zinc-200" style={{ backgroundColor: a.color }} />
                      <span className="font-medium">{a.el}</span>
                      <span>{a.label}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="rounded border border-zinc-200 overflow-hidden">
                {selectedText ? (
                  <ProteinViewer3D
                    dataText={selectedText}
                    format={selected.format as "pdb" | "cif"}
                    hidePicker
                    height={300}
                    style="stick"
                  />
                ) : (
                  <div className="p-4 text-sm text-zinc-600">{detailLoading ? "Loading structure..." : "Select a protein."}</div>
                )}
              </div>
            </div>

            <div className="xl:col-span-3 space-y-3">
              <h4 className="font-semibold">3D structure</h4>
              <div className="rounded border border-zinc-200 overflow-hidden">
                {selectedText ? (
                  <ProteinViewer3D
                    dataText={selectedText}
                    format={selected.format as "pdb" | "cif"}
                    hidePicker
                    height={520}
                    style="cartoon"
                  />
                ) : (
                  <div className="p-4 text-sm text-zinc-600">{detailLoading ? "Loading structure..." : "Select a protein to view."}</div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
