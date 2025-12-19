"use client";
import React, { createContext, useContext, useMemo, useState } from "react";

type Toast = { id: number; message: string; type?: "success" | "error" | "info" };

const ToastCtx = createContext<{
  toast: (message: string, type?: Toast["type"]) => void;
} | null>(null);

export function ToasterProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const toast = (message: string, type: Toast["type"] = "info") => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, message, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3500);
  };

  const value = useMemo(() => ({ toast }), []);

  return (
    <ToastCtx.Provider value={value}>
      {children}
      <div className="fixed z-50 bottom-4 right-4 flex flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={
              "min-w-[240px] max-w-[360px] px-3 py-2 rounded shadow text-sm text-white " +
              (t.type === "success"
                ? "bg-emerald-600"
                : t.type === "error"
                ? "bg-red-600"
                : "bg-zinc-800")
            }
          >
            {t.message}
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastCtx);
  if (!ctx) throw new Error("useToast must be used within ToasterProvider");
  return ctx.toast;
}
