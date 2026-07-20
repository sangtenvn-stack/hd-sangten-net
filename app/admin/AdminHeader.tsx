"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

export default function AdminHeader({ title }: { title: string }) {
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <header className="mb-8 flex items-center justify-between border-b border-slate-200 pb-4">
      <div>
        <Link href="/admin" className="text-sm font-medium text-emerald-700 hover:underline">
          hd.sangten.net · Quản trị
        </Link>
        <h1 className="mt-1 text-2xl font-bold text-slate-800">{title}</h1>
      </div>
      <button
        onClick={handleLogout}
        className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-100"
      >
        Đăng xuất
      </button>
    </header>
  );
}
