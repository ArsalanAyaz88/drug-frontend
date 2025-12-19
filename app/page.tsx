import Link from "next/link";

export default function Home() {
  return (
    <div className="space-y-10">
      <section className="text-center md:text-left">
        <h1 className="text-3xl md:text-4xl font-bold">DrugGenix</h1>
        <p className="text-zinc-600 mt-2 max-w-2xl">
          AI-Powered Drug Discovery Accelerator. Upload proteins, generate candidate molecules,
          run docking and ADMET predictions — all in one streamlined workflow.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link href="/proteins" className="px-4 py-2 rounded bg-black text-white">Upload Protein</Link>
          <Link href="/molecules" className="px-4 py-2 rounded border">Generate Molecules</Link>
          <Link href="/docking" className="px-4 py-2 rounded border">Run Docking</Link>
          <Link href="/admet" className="px-4 py-2 rounded border">ADMET Predict</Link>
        </div>
      </section>

      <section>
        <h2 className="text-xl font-semibold">Kaise kaam karta hai?</h2>
        <ol className="mt-3 space-y-2 text-sm text-zinc-700 list-decimal list-inside">
          <li>Protein structure (.pdb/.cif) upload karein.</li>
          <li>Molecules generate ya search karein (ChemBERTa + Qdrant).</li>
          <li>AutoDock Vina se docking run/enqueue karein aur pose download karein.</li>
          <li>ADMET predictions chalayein aur top hits ko shortlist karein.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-xl font-semibold">Key Features</h2>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          <div className="border rounded p-4">
            <div className="font-medium">Protein Upload</div>
            <div className="text-sm text-zinc-600">PDB/CIF file storage and listing.</div>
          </div>
          <div className="border rounded p-4">
            <div className="font-medium">AI Molecules</div>
            <div className="text-sm text-zinc-600">ChemBERTa embeddings with Qdrant similarity search.</div>
          </div>
          <div className="border rounded p-4">
            <div className="font-medium">Docking</div>
            <div className="text-sm text-zinc-600">AutoDock Vina CPU runs with job queue and pose export.</div>
          </div>
          <div className="border rounded p-4">
            <div className="font-medium">ADMET</div>
            <div className="text-sm text-zinc-600">admet-ai integration for quick in-silico profiling.</div>
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-xl font-semibold">Quick Links</h2>
        <div className="mt-3 grid gap-3 md:grid-cols-3 text-sm">
          <Link href="/workspaces" className="border rounded p-3 hover:bg-zinc-50">Workspaces</Link>
          <Link href="/proteins" className="border rounded p-3 hover:bg-zinc-50">Proteins</Link>
          <Link href="/molecules" className="border rounded p-3 hover:bg-zinc-50">Molecules</Link>
          <Link href="/docking" className="border rounded p-3 hover:bg-zinc-50">Docking</Link>
          <Link href="/admet" className="border rounded p-3 hover:bg-zinc-50">ADMET</Link>
          <Link href="/results" className="border rounded p-3 hover:bg-zinc-50">Results</Link>
        </div>
      </section>

      <section>
        <h2 className="text-xl font-semibold">Getting Started</h2>
        <ul className="mt-3 space-y-1 text-sm text-zinc-700 list-disc list-inside">
          <li>Backend run ho: <code>http://127.0.0.1:8000</code></li>
          <li>Frontend env: <code>NEXT_PUBLIC_API_BASE=http://127.0.0.1:8000/api/v1</code></li>
          <li>Account banayein, login karein, aur above flow follow karein.</li>
        </ul>
      </section>
    </div>
  );
}
