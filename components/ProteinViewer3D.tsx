"use client";
import { useEffect, useRef, useState } from "react";

type ViewerStyle = "cartoon" | "stick" | "line";

type ViewerProps = {
  /** Raw PDB/CIF text to render. If provided, the component auto-renders this data. */
  dataText?: string;
  /** Explicit format for provided dataText. Defaults to pdb. */
  format?: "pdb" | "cif";
  /** Height of the canvas area */
  height?: number;
  /** Rendering style */
  style?: ViewerStyle;
  /** Hide the built-in file picker when embedding */
  hidePicker?: boolean;
  /** Title/help text shown next to picker */
  helperText?: string;
};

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

export default function ProteinViewer3D({
  dataText,
  format = "pdb",
  height = 600,
  style = "cartoon",
  hidePicker = false,
  helperText = "Choose a .pdb or .cif file to render.",
}: ViewerProps) {
  const viewerRef = useRef<HTMLDivElement | null>(null);
  const [info, setInfo] = useState<string>(helperText);
  const ready = use3Dmol();

  const renderText = async (text: string, fmt: "pdb" | "cif", projection: "perspective" | "orthographic" = "perspective") => {
    // @ts-ignore
    const $3Dmol = (window as any).$3Dmol;
    if (!$3Dmol || !viewerRef.current) return;

    // Clear existing canvas
    viewerRef.current.innerHTML = "";

    const config = { backgroundColor: "white" } as any;
    const viewer = $3Dmol.createViewer(viewerRef.current, config);
    viewer.addModel(text, fmt);

    const styleMap: Record<ViewerStyle, any> = {
      cartoon: { cartoon: { color: "spectrum" } },
      stick: { stick: { colorscheme: "greenCarbon" } },
      line: { line: {} },
    };
    viewer.setStyle({}, styleMap[style] || styleMap.cartoon);
    viewer.addStyle({ hetflag: true }, { stick: { colorscheme: "greenCarbon" } });
    viewer.zoomTo();
    viewer.setProjection(projection);
    viewer.render();
    viewer.zoom(1.0, 1000);
  };

  const handleFile = async (file: File) => {
    if (!file.name.endsWith(".pdb") && !file.name.endsWith(".cif")) {
      setInfo("Unsupported file. Please upload .pdb or .cif");
      return;
    }
    const text = await file.text();
    const format = file.name.endsWith(".pdb") ? "pdb" : "cif";
    renderText(text, format);
    setInfo(`${file.name} loaded as ${format.toUpperCase()}`);
  };

  useEffect(() => {
    if (ready && dataText) {
      renderText(dataText, format, style === "stick" || style === "line" ? "orthographic" : "perspective");
      setInfo(`Loaded ${format.toUpperCase()} data`);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, dataText, format, style]);

  return (
    <div className="flex flex-col gap-3">
      {!hidePicker && (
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
      )}
      {hidePicker && <span className="text-sm text-zinc-600">{ready ? info : "Loading 3D engine..."}</span>}
      <div
        ref={viewerRef}
        className="w-full border border-zinc-200 rounded"
        style={{ position: "relative", height }}
      />
    </div>
  );
}
