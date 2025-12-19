"use client";
import { useState } from "react";
import Nav from "@/components/Nav";

export default function GeneratePage() {
  const [targetId, setTargetId] = useState("prot_1");
  const [num, setNum] = useState(5);
  const [resp, setResp] = useState<string>("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE || "http://localhost:8000/api/v1"}/molecules/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ target_id: targetId, num }),
    });
    const json = await res.json();
    setResp(JSON.stringify(json, null, 2));
  };

  return (
    <div className="p-6">
      <Nav />
      <h1 className="text-2xl font-semibold mt-4">Generate Molecules</h1>
      <form onSubmit={submit} className="mt-4 flex items-center gap-3">
        <input className="border p-2" value={targetId} onChange={(e) => setTargetId(e.target.value)} />
        <input className="border p-2 w-20" type="number" value={num} onChange={(e) => setNum(parseInt(e.target.value))} />
        <button className="px-4 py-2 rounded bg-black text-white" type="submit">Generate</button>
      </form>
      {resp && <pre className="mt-4 p-3 bg-zinc-100 text-sm overflow-auto">{resp}</pre>}
    </div>
  );
}
