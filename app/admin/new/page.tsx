"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import AdminHeader from "../AdminHeader";

const initialForm = {
  customer_name: "",
  customer_id_number: "",
  customer_phone: "",
  customer_address: "",
  property_address: "",
  service_type: "Sang tên quyền sử dụng đất và tài sản gắn liền với đất",
  service_fee: "",
  service_fee_text: "",
  extra_terms: "",
};

export default function NewContractPage() {
  const router = useRouter();
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [createdLink, setCreatedLink] = useState<string | null>(null);

  function update<K extends keyof typeof initialForm>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/contracts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, service_fee: Number(form.service_fee) }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Không thể tạo hợp đồng");
        return;
      }
      const link = `${window.location.origin}/ky/${data.contract.token}`;
      setCreatedLink(link);
    } finally {
      setLoading(false);
    }
  }

  if (createdLink) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-10">
        <AdminHeader title="Tạo hợp đồng thành công" />
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-6">
          <p className="mb-3 text-sm text-emerald-900">
            Gửi đường dẫn dưới đây cho khách hàng (Zalo/SMS) để họ xem và ký hợp đồng:
          </p>
          <div className="flex items-center gap-2">
            <input
              readOnly
              value={createdLink}
              className="flex-1 rounded-lg border border-emerald-300 bg-white px-3 py-2 text-sm"
              onFocus={(e) => e.currentTarget.select()}
            />
            <button
              onClick={() => navigator.clipboard.writeText(createdLink)}
              className="rounded-lg bg-emerald-600 px-3 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              Sao chép
            </button>
          </div>
          <div className="mt-6 flex gap-3">
            <button
              onClick={() => router.push("/admin")}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-100"
            >
              Về danh sách
            </button>
            <button
              onClick={() => {
                setCreatedLink(null);
                setForm(initialForm);
              }}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-100"
            >
              Tạo thêm hợp đồng khác
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-6 py-10">
      <AdminHeader title="Tạo hợp đồng mới" />

      <form onSubmit={handleSubmit} className="space-y-5">
        <Field label="Họ tên khách hàng">
          <input
            required
            value={form.customer_name}
            onChange={(e) => update("customer_name", e.target.value)}
            className={inputClass}
          />
        </Field>

        <Field label="Số CCCD/CMND">
          <input
            required
            value={form.customer_id_number}
            onChange={(e) => update("customer_id_number", e.target.value)}
            className={inputClass}
          />
        </Field>

        <Field label="Số điện thoại">
          <input
            required
            value={form.customer_phone}
            onChange={(e) => update("customer_phone", e.target.value)}
            className={inputClass}
          />
        </Field>

        <Field label="Địa chỉ khách hàng">
          <input
            required
            value={form.customer_address}
            onChange={(e) => update("customer_address", e.target.value)}
            className={inputClass}
          />
        </Field>

        <Field label="Địa chỉ bất động sản cần sang tên">
          <input
            required
            value={form.property_address}
            onChange={(e) => update("property_address", e.target.value)}
            className={inputClass}
          />
        </Field>

        <Field label="Loại dịch vụ">
          <input
            required
            value={form.service_type}
            onChange={(e) => update("service_type", e.target.value)}
            className={inputClass}
          />
        </Field>

        <Field label="Phí dịch vụ (VNĐ)">
          <input
            required
            type="number"
            min={0}
            value={form.service_fee}
            onChange={(e) => update("service_fee", e.target.value)}
            className={inputClass}
          />
        </Field>

        <Field label="Phí dịch vụ bằng chữ">
          <input
            required
            placeholder="Ví dụ: Mười triệu đồng"
            value={form.service_fee_text}
            onChange={(e) => update("service_fee_text", e.target.value)}
            className={inputClass}
          />
        </Field>

        <Field label="Điều khoản bổ sung (không bắt buộc)">
          <textarea
            rows={4}
            value={form.extra_terms}
            onChange={(e) => update("extra_terms", e.target.value)}
            className={inputClass}
          />
        </Field>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
        >
          {loading ? "Đang tạo..." : "Tạo hợp đồng"}
        </button>
      </form>
    </div>
  );
}

const inputClass =
  "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-slate-700">{label}</label>
      {children}
    </div>
  );
}
