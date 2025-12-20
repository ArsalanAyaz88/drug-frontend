"use client";

import { usePathname } from "next/navigation";
import Nav from "./Nav";

const HIDE_SIDEBAR_ROUTES = ["/", "/login", "/signup"];

export default function LayoutShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const hideSidebar = HIDE_SIDEBAR_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );

  const background =
    "min-h-screen bg-[radial-gradient(circle_at_10%_20%,#e0e7ff_0,transparent_25%),radial-gradient(circle_at_90%_10%,#c7d2fe_0,transparent_20%),linear-gradient(135deg,#f8fafc,#eef2ff)] text-slate-900";

  if (hideSidebar) {
    return (
      <div className={background}>
        <main className="px-6 py-10 md:px-10">
          <div className="mx-auto max-w-6xl space-y-8">{children}</div>
        </main>
      </div>
    );
  }

  return (
    <div className={background}>
      <div className="flex min-h-screen">
        <aside className="w-64 shrink-0 border-r border-slate-200 bg-white/80 backdrop-blur-xl shadow-[0_10px_50px_rgba(15,23,42,0.08)] sticky top-0 h-screen overflow-y-auto">
          <Nav />
        </aside>
        <main className="flex-1 px-6 pt-6 pb-10 md:px-10 md:pt-8">
          <button
            onClick={() => (window.location.href = "/")}
            className="flex items-center px-3 py-2 w-fit rounded-full border border-slate-200 text-slate-700 hover:border-indigo-200 hover:bg-indigo-50 transition mb-6 -ml-2 md:-ml-4"
          >
            <span className="inline-block rotate-180 text-lg leading-none">➜</span>
          </button>
          <div className="mx-auto max-w-5xl space-y-8">{children}</div>
        </main>
      </div>
    </div>
  );
}
