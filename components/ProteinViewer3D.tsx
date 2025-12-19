"use client";
import { useEffect, useRef, useState } from "react";

// Load 3Dmol.js from CDN dynamically to avoid SSR issues
function use3Dmol() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined") return;
    // @ts-ignore
    if (window.$3Dmol) {
      setReady(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://unpkg.com/3dmol/build/3Dmol-min.js";
    script.async = true;
    script.onload = () => setReady(true);
    document.body.appendChild(script);
    return () => {
      document.body.removeChild(script);
    };
  }, []);
  return ready;
}

export default function ProteinViewer3D() {
  const viewerRef = useRef<HTMLDivElement | null>(null);
  const [info, setInfo] = useState<string>("Choose a .pdb or .cif file to render.");
  const ready = use3Dmol();

  const handleFile = async (file: File) => {
    if (!file.name.endsWith(".pdb") && !file.name.endsWith(".cif")) {
      setInfo("Unsupported file. Please upload .pdb or .cif");
      return;
    }
    const text = await file.text();
    const format = file.name.endsWith(".pdb") ? "pdb" : "cif";

    // @ts-ignore
    const $3Dmol = (window as any).$3Dmol;
    if (!$3Dmol || !viewerRef.current) return;

    // Clear existing canvas
    viewerRef.current.innerHTML = "";

    const config = { backgroundColor: "white" } as any;
    const viewer = $3Dmol.createViewer(viewerRef.current, config);
    viewer.addModel(text, format);
    viewer.setStyle({}, { cartoon: { color: "spectrum" } });
    viewer.addStyle({ hetflag: true }, { stick: { colorscheme: "greenCarbon" } });
    viewer.zoomTo();
    viewer.render();
    viewer.zoom(1.0, 1000);
    setInfo(`${file.name} loaded as ${format.toUpperCase()}`);
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <input
          type="file"
          accept=".pdb,.cif"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f && ready) handleFile(f);
          }}
          disabled={!ready}
        />
        <span className="text-sm text-zinc-600">{ready ? info : "Loading 3D engine..."}</span>
      </div>
      <div
        ref={viewerRef}
        className="w-full h-[600px] border border-zinc-200 rounded"
        style={{ position: "relative" }}
      />
    </div>
  );
}
