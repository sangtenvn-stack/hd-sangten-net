import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";
import { generateContractPdf } from "@/lib/pdf";
import type { Contract } from "@/lib/types";

const MAX_SIGNATURE_BYTES = 500_000;

function getClientIp(request: NextRequest) {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return request.headers.get("x-real-ip") ?? "unknown";
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const body = await request.json().catch(() => null);
  const signatureDataUrl = body?.signatureDataUrl;
  const agree = body?.agree;

  if (agree !== true) {
    return NextResponse.json({ error: "Bạn cần đồng ý với điều khoản hợp đồng trước khi ký" }, { status: 400 });
  }
  if (typeof signatureDataUrl !== "string" || !signatureDataUrl.startsWith("data:image/png;base64,")) {
    return NextResponse.json({ error: "Chữ ký không hợp lệ" }, { status: 400 });
  }
  const base64 = signatureDataUrl.slice("data:image/png;base64,".length);
  const sizeBytes = Math.ceil((base64.length * 3) / 4);
  if (sizeBytes > MAX_SIGNATURE_BYTES) {
    return NextResponse.json({ error: "Ảnh chữ ký quá lớn" }, { status: 400 });
  }

  const supabase = getSupabaseAdmin();

  const { data: existing, error: fetchError } = await supabase
    .from("contracts")
    .select("*")
    .eq("token", token)
    .maybeSingle();

  if (fetchError) {
    return NextResponse.json({ error: fetchError.message }, { status: 500 });
  }
  if (!existing) {
    return NextResponse.json({ error: "Không tìm thấy hợp đồng" }, { status: 404 });
  }
  if (existing.status === "da_ky") {
    return NextResponse.json({ error: "Hợp đồng này đã được ký trước đó" }, { status: 409 });
  }

  const signedAt = new Date().toISOString();
  const signerIp = getClientIp(request);
  const signerUserAgent = request.headers.get("user-agent") ?? "unknown";

  const contractForPdf: Contract = {
    ...(existing as Contract),
    status: "da_ky",
    signed_at: signedAt,
    signer_ip: signerIp,
    signer_user_agent: signerUserAgent,
    signature_data_url: signatureDataUrl,
  };

  let pdfBytes: Uint8Array;
  try {
    pdfBytes = await generateContractPdf(contractForPdf);
  } catch (err) {
    console.error("PDF generation error:", err);
    return NextResponse.json({ error: "Không thể tạo PDF hợp đồng" }, { status: 500 });
  }

  const pdfPath = `${existing.id}.pdf`;
  const { error: uploadError } = await supabase.storage
    .from("contracts-pdf")
    .upload(pdfPath, Buffer.from(pdfBytes), { contentType: "application/pdf", upsert: true });

  if (uploadError) {
    return NextResponse.json({ error: uploadError.message }, { status: 500 });
  }

  const { data: updated, error: updateError } = await supabase
    .from("contracts")
    .update({
      status: "da_ky",
      signed_at: signedAt,
      signer_ip: signerIp,
      signer_user_agent: signerUserAgent,
      signature_data_url: signatureDataUrl,
      pdf_path: pdfPath,
    })
    .eq("token", token)
    .eq("status", "cho_ky")
    .select("*")
    .maybeSingle();

  if (updateError) {
    return NextResponse.json({ error: updateError.message }, { status: 500 });
  }
  if (!updated) {
    return NextResponse.json({ error: "Hợp đồng này đã được ký trước đó" }, { status: 409 });
  }

  return NextResponse.json({ contract: updated });
}
