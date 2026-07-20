import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";

export async function GET(request: NextRequest, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const supabase = getSupabaseAdmin();

  const { data: contract, error } = await supabase
    .from("contracts")
    .select("id, status, pdf_path, customer_name")
    .eq("token", token)
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  if (!contract || contract.status !== "da_ky" || !contract.pdf_path) {
    return NextResponse.json({ error: "Hợp đồng chưa được ký" }, { status: 404 });
  }

  const { data: file, error: downloadError } = await supabase.storage
    .from("contracts-pdf")
    .download(contract.pdf_path);

  if (downloadError || !file) {
    return NextResponse.json({ error: "Không thể tải PDF" }, { status: 500 });
  }

  const asciiName = contract.customer_name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/gi, "d")
    .replace(/[^a-zA-Z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");

  const arrayBuffer = await file.arrayBuffer();
  return new NextResponse(Buffer.from(arrayBuffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="hop-dong-sang-ten-${asciiName || "khach-hang"}.pdf"`,
      "Cache-Control": "no-store",
    },
  });
}
