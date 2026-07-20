import { randomBytes } from "crypto";

// 32 random bytes -> 64 hex chars. Unguessable capability token used both as
// the customer signing link and as the download key for the signed PDF.
export function generateContractToken() {
  return randomBytes(32).toString("hex");
}
