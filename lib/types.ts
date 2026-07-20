export type ContractStatus = "cho_ky" | "da_ky";

export interface Contract {
  id: string;
  token: string;
  customer_name: string;
  customer_id_number: string;
  customer_phone: string;
  customer_address: string;
  property_address: string;
  service_type: string;
  service_fee: number;
  service_fee_text: string;
  extra_terms: string | null;
  status: ContractStatus;
  signed_at: string | null;
  signer_ip: string | null;
  signer_user_agent: string | null;
  pdf_path: string | null;
  signature_data_url: string | null;
  created_at: string;
}

export interface CreateContractInput {
  customer_name: string;
  customer_id_number: string;
  customer_phone: string;
  customer_address: string;
  property_address: string;
  service_type: string;
  service_fee: number;
  service_fee_text: string;
  extra_terms?: string;
}
