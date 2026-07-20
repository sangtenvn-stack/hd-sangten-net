import { notFound } from "next/navigation";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";
import type { Contract } from "@/lib/types";
import { formatCurrency, formatDate, buildContractSections, CONTRACT_TITLE } from "@/lib/contractText";
import AdminHeader from "../AdminHeader";

export const dynamic = "force-dynamic";

async function getContract(token: string): Promise<Contract | null> {
  const supabase = getSupabaseAdmin();
  const { data } = await supabase.from("contracts").select("*").eq("token", token).maybeSingle();
  return data as Contract | null;
}

export default async function AdminContractDetailPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const contract = await getContract(token);
  if (!contract) notFound();

  const signLink = `/ky/${contract.token}`;

  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <AdminHeader title={contract.customer_name} />

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <span
          className={
            contract.status === "da_ky"
              ? "rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700"
              : "rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700"
          }
        >
          {contract.status === "da_ky" ? "Đã ký" : "Chờ ký"}
        </span>

        {contract.status === "cho_ky" && (
          <a href={signLink} target="_blank" className="text-sm text-emerald-700 hover:underline">
            Xem link ký: {signLink}
          </a>
        )}

        {contract.status === "da_ky" && (
          <a
            href={`/api/contracts/${contract.token}/pdf`}
            className="rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            Tải PDF hợp đồng đã ký
          </a>
        )}
      </div>

      <div className="mb-8 grid grid-cols-2 gap-4 rounded-xl border border-slate-200 p-5 text-sm">
        <Info label="CCCD/CMND" value={contract.customer_id_number} />
        <Info label="Điện thoại" value={contract.customer_phone} />
        <Info label="Địa chỉ khách hàng" value={contract.customer_address} />
        <Info label="Bất động sản" value={contract.property_address} />
        <Info label="Loại dịch vụ" value={contract.service_type} />
        <Info label="Phí dịch vụ" value={formatCurrency(contract.service_fee)} />
        <Info label="Ngày tạo" value={formatDate(contract.created_at)} />
        {contract.signed_at && <Info label="Ngày ký" value={formatDate(contract.signed_at)} />}
        {contract.signer_ip && <Info label="IP khi ký" value={contract.signer_ip} />}
      </div>

      <h2 className="mb-3 text-lg font-bold text-slate-800">{CONTRACT_TITLE}</h2>
      <div className="space-y-5 rounded-xl border border-slate-200 p-6 text-sm leading-relaxed text-slate-700">
        {buildContractSections(contract).map((section) => (
          <div key={section.heading}>
            <h3 className="mb-1.5 font-semibold text-emerald-700">{section.heading}</h3>
            {section.paragraphs.map((p, i) => (
              <p key={i} className="mb-1.5">
                {p}
              </p>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-xs uppercase text-slate-400">{label}</div>
      <div className="text-slate-800">{value}</div>
    </div>
  );
}
