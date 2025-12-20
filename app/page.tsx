import Link from "next/link";

export default function Home() {
  return (
    <div className="space-y-12">
      <div className="flex justify-end gap-3">
        <Link
          href="/login"
          className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-800 hover:border-indigo-200 hover:bg-indigo-50 transition"
        >
          Login
        </Link>
        <Link
          href="/signup"
          className="rounded-full bg-gradient-to-r from-indigo-500 to-cyan-500 px-5 py-2 text-sm font-semibold text-white shadow-md shadow-indigo-200/70 hover:shadow-indigo-300/80 transition"
        >
          Create Account
        </Link>
      </div>

      <section className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] items-center">
        <div className="space-y-5">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-white/70 px-3 py-1 text-xs font-semibold text-indigo-700 shadow-sm shadow-indigo-100 backdrop-blur">
            <span className="h-2 w-2 rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400 animate-pulse" />
            AI Drug Discovery Suite
          </div>
          <h1 className="text-4xl md:text-5xl font-semibold leading-tight text-slate-900">
            Discover, dock, and de-risk molecules — all in one sleek workspace.
          </h1>
          <p className="text-lg text-slate-600 max-w-2xl">
            Upload proteins, generate candidate molecules, run docking, and launch ADMET predictions with clean visibility
            of every step. Built for speed and scientific rigor.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/login"
              className="rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-500 px-5 py-3 text-white font-semibold shadow-lg shadow-indigo-200/70 hover:shadow-indigo-300/80 transition"
            >
              Get Started
            </Link>
            <Link
              href="/dashboard"
              className="rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-600 hover:border-slate-300 transition"
            >
              View Dashboard
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
            {[
              { label: "Docking jobs", value: "12,480+" },
              { label: "ADMET runs", value: "8,320+" },
              { label: "Avg. queue time", value: "2.5 min" },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-slate-100 bg-white/70 px-4 py-3 shadow-sm shadow-indigo-50"
              >
                <div className="text-xs uppercase tracking-[0.08em] text-slate-500">{item.label}</div>
                <div className="text-lg font-semibold text-slate-900">{item.value}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative">
          <div className="absolute inset-0 blur-3xl bg-gradient-to-br from-indigo-200 via-cyan-200 to-transparent opacity-70" />
          <div className="relative rounded-3xl border border-white/60 bg-white/70 p-6 shadow-[0_20px_90px_rgba(15,23,42,0.08)] backdrop-blur">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs uppercase tracking-[0.1em] text-slate-500">Pipeline preview</div>
                <div className="text-lg font-semibold text-slate-900">Protein → Molecules → Docking → ADMET</div>
              </div>
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
                Live
              </span>
            </div>
            <div className="mt-6 space-y-3">
              {[
                { title: "Protein upload", desc: "PDB/CIF validated & stored", status: "Ready" },
                { title: "AI molecule generation", desc: "ChemBERTa embeddings + Qdrant search", status: "Queued" },
                { title: "Docking", desc: "AutoDock Vina CPU jobs with pose export", status: "Running" },
                { title: "ADMET", desc: "admet-ai profiling for toxicity & PK", status: "Pending" },
              ].map((card) => (
                <div
                  key={card.title}
                  className="rounded-xl border border-slate-100 bg-slate-50/60 px-4 py-3 flex items-start justify-between"
                >
                  <div>
                    <div className="font-semibold text-slate-900">{card.title}</div>
                    <div className="text-xs text-slate-600">{card.desc}</div>
                  </div>
                  <span className="text-xs font-semibold text-indigo-600">{card.status}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-3xl border border-white/70 bg-white/80 p-6 shadow-[0_12px_60px_rgba(15,23,42,0.08)] backdrop-blur">
        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-slate-900">Workflow</h2>
            <p className="text-sm text-slate-600">Step-by-step from protein to ranked candidates.</p>
          </div>
          <Link
            href="/results"
            className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-800 hover:border-indigo-200 hover:bg-indigo-50 transition"
          >
            View Results
          </Link>
        </div>
        <div className="mt-5 grid gap-4 md:grid-cols-4">
          {[
            { title: "Upload", desc: "Protein structure (.pdb/.cif) ingestion & validation." },
            { title: "Generate", desc: "AI molecules via ChemBERTa with similarity filtering." },
            { title: "Dock", desc: "AutoDock Vina queue with pose downloads." },
            { title: "Profile", desc: "ADMET predictions to shortlist stable candidates." },
          ].map((item) => (
            <div key={item.title} className="rounded-2xl border border-slate-100 bg-slate-50/60 p-4">
              <div className="text-sm font-semibold text-slate-900">{item.title}</div>
              <div className="mt-1 text-xs text-slate-600">{item.desc}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {[
          { title: "Workspaces", href: "/workspaces", desc: "Manage datasets & protein runs.", accent: "from-indigo-500/20 to-indigo-500/5" },
          { title: "Docking", href: "/docking", desc: "Queue Vina jobs and monitor status.", accent: "from-cyan-500/20 to-cyan-500/5" },
          { title: "ADMET", href: "/admet", desc: "Run profiling to flag risks early.", accent: "from-purple-500/20 to-purple-500/5" },
        ].map((card) => (
          <Link
            key={card.title}
            href={card.href}
            className={`rounded-2xl border border-slate-100 bg-gradient-to-br ${card.accent} p-4 shadow-sm hover:shadow-md transition`}
          >
            <div className="text-sm font-semibold text-slate-900">{card.title}</div>
            <div className="mt-1 text-xs text-slate-600">{card.desc}</div>
          </Link>
        ))}
      </section>

      <section className="rounded-3xl border border-white/70 bg-white/80 p-6 shadow-[0_12px_60px_rgba(15,23,42,0.08)] backdrop-blur">
        <h2 className="text-2xl font-semibold text-slate-900">Getting Started</h2>
        <ul className="mt-3 space-y-2 text-sm text-slate-700 list-disc list-inside">
          <li>
            Backend run ho: <code className="rounded bg-slate-100 px-1 py-0.5">http://127.0.0.1:8000</code>
          </li>
          <li>
            Frontend env:{" "}
            <code className="rounded bg-slate-100 px-1 py-0.5">NEXT_PUBLIC_API_BASE=http://127.0.0.1:8000/api/v1</code>
          </li>
          <li>Account banayein, login karein, aur above flow follow karein.</li>
        </ul>
      </section>
    </div>
  );
}
