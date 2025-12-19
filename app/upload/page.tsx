"use client";
import { useState } from "react";

export default function UploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [resp, setResp] = useState<string>("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;
    const body = new FormData();
    body.append("file", file);
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE || "http://localhost:8000/api/v1"}/proteins/upload`, {
      method: "POST",
      body,
    });
    const json = await res.json();
    setResp(JSON.stringify(json, null, 2));
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold mt-4">Upload Protein (.pdb/.cif)</h1>
      <form onSubmit={submit} className="mt-4 flex items-center gap-3">
        <input type="file" accept=".pdb,.cif" onChange={(e) => setFile(e.target.files?.[0] || null)} />
        <button className="px-4 py-2 rounded bg-black text-white" type="submit">Upload</button>
      </form>
      {resp && (
        <pre className="mt-4 p-3 bg-zinc-100 text-sm overflow-auto">{resp}</pre>
      )}
    </div>
  );
}
