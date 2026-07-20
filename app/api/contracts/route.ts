import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";
import { generateContractToken } from "@/lib/token";
import { isAdminRequest } from "@/lib/session";
import type { CreateContractInput } from "@/lib/types";

const REQUIRED_FIELDS: (keyof CreateContractInput)[] = [
  "customer_name",
  "customer_id_number",
  "customer_phone",
  "customer_address",
  "property_address",
  "service_type",
  "service_fee",
  "service_fee_text",
];

export async function GET(request: NextRequest) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("contracts")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ contracts: data });
}

export async function POST(request: NextRequest) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as Partial<CreateContractInput> | null;
  if (!body) {
    return NextResponse.json({ error: "Dữ liệu không hợp lệ" }, { status: 400 });
  }

  for (const field of REQUIRED_FIELDS) {
    const value = body[field];
    if (value === undefined || value === null || value === "") {
      return NextResponse.json({ error: `Thiếu trường bắt buộc: ${field}` }, { status: 400 });
    }
  }

  const serviceFee = Number(body.service_fee);
  if (!Number.isFinite(serviceFee) || serviceFee < 0) {
    return NextResponse.json({ error: "Phí dịch vụ không hợp lệ" }, { status: 400 });
  }

  const supabase = getSupabaseAdmin();
  const token = generateContractToken();

  const { data, error } = await supabase
    .from("contracts")
    .insert({
      token,
      customer_name: body.customer_name,
      customer_id_number: body.customer_id_number,
      customer_phone: body.customer_phone,
      customer_address: body.customer_address,
      property_address: body.property_address,
      service_type: body.service_type,
      service_fee: serviceFee,
      service_fee_text: body.service_fee_text,
      extra_terms: body.extra_terms || null,
      status: "cho_ky",
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ contract: data }, { status: 201 });
}
