"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";

export default function Nav() {
  const pathname = usePathname();
  const { token, logout } = useAuth();

  const L = ({ href, children }: { href: string; children: React.ReactNode }) => (
    <Link
      href={href}
      className={
        "px-2 py-1 rounded hover:bg-zinc-100 dark:hover:bg-zinc-900 " +
        (pathname === href ? "font-semibold underline" : "")
      }
    >
      {children}
    </Link>
  );

  return (
    <nav className="w-full border-b border-zinc-200 dark:border-zinc-800 p-3 flex items-center gap-3 text-sm">
      <L href="/">Home</L>
      <L href="/dashboard">Dashboard</L>
      <L href="/workspaces">Workspaces</L>
      <L href="/proteins">Proteins</L>
      <L href="/molecules">Molecules</L>
      <L href="/docking">Docking</L>
      <L href="/admet">ADMET</L>
      <L href="/results">Results</L>
      <div className="ml-auto" />
      {!token ? (
        <div className="flex items-center gap-3">
          <L href="/login">Login</L>
          <L href="/signup">Signup</L>
        </div>
      ) : (
        <button onClick={logout} className="px-3 py-1 rounded border">Logout</button>
      )}
    </nav>
  );
}