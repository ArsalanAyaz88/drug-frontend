"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Fragment } from "react";
import { useAuth } from "@/components/AuthProvider";

const sections = [
  {
    label: "Workspace",
    items: [{ href: "/workspaces", name: "Workspaces" }],
  },
  {
    label: "",
    items: [
      { href: "/proteins", name: "Proteins" },
      { href: "/molecules", name: "Molecules" },
      { href: "/docking", name: "Docking" },
      { href: "/admet", name: "ADMET" },
    ],
  },
];

export default function Nav() {
  const pathname = usePathname();
  const router = useRouter();
  const { logout, token } = useAuth();

  const isActive = (href: string) =>
    pathname === href || (href !== "/" && pathname.startsWith(href));

  return (
    <nav className="h-full flex flex-col px-4 py-6 text-sm text-slate-700">
      <div className="flex items-center gap-2 px-3 mt-2">
        <div className="h-9 w-9 rounded-2xl bg-gradient-to-br from-indigo-500 via-purple-500 to-cyan-400 flex items-center justify-center text-white font-semibold shadow-lg shadow-indigo-200/60">
          DG
        </div>
        <div>
          <div className="text-base font-semibold text-slate-900">DrugGenix</div>
          <div className="text-xs text-slate-500">AI Drug Discovery</div>
        </div>
      </div>

      <div className="mt-6 flex-1 space-y-6">
        {sections.map((section) => (
          <Fragment key={section.label}>
            {section.label ? (
              <div className="px-3 text-xs uppercase tracking-[0.08em] text-slate-500">{section.label}</div>
            ) : null}
            <div className="space-y-2">
              {section.items.map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`group relative flex items-center gap-3 rounded-xl px-3 py-2 transition-all duration-200 ${
                      active
                        ? "bg-gradient-to-r from-indigo-50 to-slate-50 text-indigo-700 shadow-sm"
                        : "hover:bg-slate-50 text-slate-700"
                    }`}
                  >
                    <span
                      className={`absolute left-0 top-1/2 -translate-y-1/2 h-8 w-1 rounded-full transition-all duration-200 ${
                        active ? "bg-indigo-500 shadow-[0_0_12px_rgba(79,70,229,0.35)]" : "bg-transparent group-hover:bg-slate-200"
                      }`}
                    />
                    <span className="font-medium">{item.name}</span>
                  </Link>
                );
              })}
            </div>
          </Fragment>
        ))}
      </div>

      {token ? (
        <div className="mt-auto pt-6 border-t border-slate-100">
          <button
            onClick={() => {
              logout();
              router.push("/");
            }}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:border-red-200 hover:bg-red-50 hover:text-red-600 transition"
          >
            Logout
          </button>
        </div>
      ) : null}
    </nav>
  );
}