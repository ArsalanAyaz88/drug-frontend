"use client";
import { useState } from "react";

export default function ResultsPage() {
  const [resultId, setResultId] = useState("dock_1");
  const [resp, setResp] = useState<string>("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE || "http://localhost:8000/api/v1"}/results/${resultId}`);
    const json = await res.json();
    setResp(JSON.stringify(json, null, 2));
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold mt-4">Results</h1>
      <form onSubmit={submit} className="mt-4 flex items-center gap-3">
        <input className="border p-2" value={resultId} onChange={(e) => setResultId(e.target.value)} />
        <button className="px-4 py-2 rounded bg-black text-white" type="submit">Fetch</button>
      </form>
      {resp && <pre className="mt-4 p-3 bg-zinc-100 text-sm overflow-auto">{resp}</pre>}
    </div>
  );
}
