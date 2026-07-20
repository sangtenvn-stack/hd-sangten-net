import Link from "next/link";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";
import type { Contract } from "@/lib/types";
import { formatCurrency } from "@/lib/contractText";
import AdminHeader from "./AdminHeader";

export const dynamic = "force-dynamic";

async function getContracts(): Promise<Contract[]> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("contracts")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return data as Contract[];
}

function StatusBadge({ status }: { status: Contract["status"] }) {
  if (status === "da_ky") {
    return (
      <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-700">
        Đã ký
      </span>
    );
  }
  return (
    <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-700">
      Chờ ký
    </span>
  );
}

export default async function AdminDashboardPage() {
  const contracts = await getContracts();

  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      <AdminHeader title="Danh sách hợp đồng" />

      <div className="mb-6 flex justify-end">
        <Link
          href="/admin/new"
          className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          + Tạo hợp đồng mới
        </Link>
      </div>

      {contracts.length === 0 ? (
        <p className="text-sm text-slate-500">Chưa có hợp đồng nào.</p>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Khách hàng</th>
                <th className="px-4 py-3">Điện thoại</th>
                <th className="px-4 py-3">BĐS</th>
                <th className="px-4 py-3">Phí</th>
                <th className="px-4 py-3">Trạng thái</th>
                <th className="px-4 py-3">Ngày tạo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {contracts.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <Link href={`/admin/${c.token}`} className="font-medium text-emerald-700 hover:underline">
                      {c.customer_name}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{c.customer_phone}</td>
                  <td className="px-4 py-3 max-w-[220px] truncate text-slate-600">{c.property_address}</td>
                  <td className="px-4 py-3 text-slate-600">{formatCurrency(c.service_fee)}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={c.status} />
                  </td>
                  <td className="px-4 py-3 text-slate-500">
                    {new Date(c.created_at).toLocaleDateString("vi-VN")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
