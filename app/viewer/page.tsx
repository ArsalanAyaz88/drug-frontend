"use client";
import Nav from "@/components/Nav";
import dynamic from "next/dynamic";

const ProteinViewer3D = dynamic(() => import("@/components/ProteinViewer3D"), { ssr: false });

export default function ViewerPage() {
  return (
    <div className="p-6">
      <Nav />
      <h1 className="text-2xl font-semibold mt-4">3D Protein Viewer</h1>
      <p className="text-zinc-600 mt-2">Load a local .pdb or .cif file to visualize it in 3D.</p>
      <div className="mt-4">
        <ProteinViewer3D />
      </div>
    </div>
  );
}
