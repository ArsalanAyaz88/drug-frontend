"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/auth";

type Workspace = { id: number; name: string; created_at: string };

export default function WorkspacesPage() {
  const [items, setItems] = useState<Workspace[]>([]);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    try {
      const data = await api<Workspace[]>("/workspaces");
      setItems(data);
    } catch (e: any) {
      setError(e?.message || "Failed to load workspaces");
    }
  };

  useEffect(() => {
    load();
  }, []);

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!name.trim()) return;
    try {
      setLoading(true);
      await api<Workspace>("/workspaces", {
        method: "POST",
        body: JSON.stringify({ name }),
      });
      setName("");
      await load();
    } catch (e: any) {
      setError(e?.message || "Failed to create workspace");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-semibold">Workspaces</h1>

      <form onSubmit={create} className="mt-4 flex items-center gap-3">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Workspace name"
          className="border rounded px-3 py-2"
        />
        <button disabled={loading} className="px-4 py-2 rounded bg-black text-white disabled:opacity-50">
          {loading ? "Creating..." : "Create"}
        </button>
      </form>
      {error && <p className="text-red-600 text-sm mt-2">{error}</p>}

      <div className="mt-6 border rounded divide-y">
        {items.length === 0 && (
          <div className="p-3 text-sm text-zinc-600">No workspaces yet.</div>
        )}
        {items.map((w) => (
          <div key={w.id} className="p-3 text-sm flex items-center justify-between">
            <div>
              <div className="font-medium">{w.name}</div>
              <div className="text-zinc-600">Created: {new Date(w.created_at).toLocaleString()}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
