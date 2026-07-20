"use client";

import { useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import type { Contract } from "@/lib/types";
import { buildContractSections, CONTRACT_TITLE, formatCurrency, formatDate, PARTY_A } from "@/lib/contractText";
import SignaturePadCanvas, { SignaturePadHandle } from "./SignaturePadCanvas";

type LoadState = "loading" | "not_found" | "ready" | "error";

export default function SignContractPage() {
  const params = useParams<{ token: string }>();
  const token = params.token;

  const [state, setState] = useState<LoadState>("loading");
  const [contract, setContract] = useState<Contract | null>(null);
  const [agree, setAgree] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const padRef = useRef<SignaturePadHandle>(null);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/contracts/${token}`)
      .then(async (res) => {
        if (cancelled) return;
        if (res.status === 404) {
          setState("not_found");
          return;
        }
        if (!res.ok) {
          setState("error");
          return;
        }
        const data = await res.json();
        setContract(data.contract);
        setState("ready");
      })
      .catch(() => !cancelled && setState("error"));
    return () => {
      cancelled = true;
    };
  }, [token]);

  async function handleSign() {
    if (!padRef.current || padRef.current.isEmpty()) {
      setSubmitError("Vui lòng ký tên vào ô chữ ký trước khi xác nhận.");
      return;
    }
    setSubmitError(null);
    setSubmitting(true);
    try {
      const res = await fetch(`/api/contracts/${token}/sign`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ agree: true, signatureDataUrl: padRef.current.toDataURL() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSubmitError(data.error ?? "Không thể ký hợp đồng, vui lòng thử lại.");
        return;
      }
      setContract(data.contract);
    } finally {
      setSubmitting(false);
    }
  }

  if (state === "loading") {
    return <CenteredMessage text="Đang tải hợp đồng..." />;
  }
  if (state === "not_found") {
    return <CenteredMessage text="Không tìm thấy hợp đồng. Vui lòng kiểm tra lại đường dẫn." />;
  }
  if (state === "error" || !contract) {
    return <CenteredMessage text="Có lỗi xảy ra, vui lòng thử tải lại trang." />;
  }

  return (
    <div className="mx-auto max-w-2xl px-5 py-10">
      <header className="mb-6 text-center">
        <p className="text-xs font-semibold uppercase tracking-wide text-emerald-600">Sang Tên VN · hd.sangten.net</p>
        <h1 className="mt-1 text-xl font-bold text-slate-800">{CONTRACT_TITLE}</h1>
      </header>

      <div className="mb-6 rounded-xl border border-slate-200 bg-white p-5 text-sm">
        <Row label="Khách hàng" value={contract.customer_name} />
        <Row label="Bất động sản" value={contract.property_address} />
        <Row label="Phí dịch vụ" value={formatCurrency(contract.service_fee)} />
      </div>

      <div className="mb-6 max-h-[420px] space-y-5 overflow-y-auto rounded-xl border border-slate-200 bg-white p-6 text-sm leading-relaxed text-slate-700">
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

      {contract.status === "da_ky" ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-6 text-center">
          <p className="mb-1 text-base font-semibold text-emerald-800">Hợp đồng đã được ký thành công</p>
          {contract.signed_at && (
            <p className="mb-4 text-sm text-emerald-700">Ký {formatDate(contract.signed_at)}</p>
          )}
          <a
            href={`/api/contracts/${contract.token}/pdf`}
            className="inline-block rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            Tải hợp đồng PDF
          </a>
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <label className="mb-4 flex items-start gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={agree}
              onChange={(e) => setAgree(e.target.checked)}
              className="mt-0.5 h-4 w-4"
            />
            Tôi đã đọc và đồng ý toàn bộ điều khoản của hợp đồng nêu trên, xác nhận thông tin cá nhân là chính xác.
          </label>

          <p className="mb-2 text-sm font-medium text-slate-700">Ký tên xác nhận:</p>
          <SignaturePadCanvas ref={padRef} disabled={!agree} />
          <div className="mt-2 flex justify-end">
            <button
              type="button"
              onClick={() => padRef.current?.clear()}
              className="text-xs text-slate-500 hover:underline"
            >
              Xóa chữ ký
            </button>
          </div>

          {submitError && <p className="mt-3 text-sm text-red-600">{submitError}</p>}

          <button
            type="button"
            disabled={!agree || submitting}
            onClick={handleSign}
            className="mt-5 w-full rounded-lg bg-emerald-600 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            {submitting ? "Đang xác nhận..." : "Xác nhận ký hợp đồng"}
          </button>
        </div>
      )}

      <footer className="mt-8 text-center text-xs text-slate-400">
        {PARTY_A.name} · {PARTY_A.phone} · {PARTY_A.email}
      </footer>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="mb-1 flex justify-between gap-4 last:mb-0">
      <span className="text-slate-500">{label}</span>
      <span className="text-right font-medium text-slate-800">{value}</span>
    </div>
  );
}

function CenteredMessage({ text }: { text: string }) {
  return (
    <div className="flex min-h-screen items-center justify-center px-6 text-center">
      <p className="text-sm text-slate-500">{text}</p>
    </div>
  );
}
