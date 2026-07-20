import { createHmac, timingSafeEqual } from "crypto";

const COOKIE_NAME = "hd_admin_session";
const MAX_AGE_SECONDS = 60 * 60 * 12; // 12h

function sign(value: string) {
  const secret = process.env.SESSION_SECRET!;
  return createHmac("sha256", secret).update(value).digest("hex");
}

export function createSessionCookieValue() {
  const issuedAt = Date.now().toString();
  const sig = sign(issuedAt);
  return `${issuedAt}.${sig}`;
}

export function isValidSessionCookieValue(cookieValue: string | undefined) {
  if (!cookieValue) return false;
  const [issuedAt, sig] = cookieValue.split(".");
  if (!issuedAt || !sig) return false;

  const expected = sign(issuedAt);
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expected);
  if (sigBuf.length !== expectedBuf.length) return false;
  if (!timingSafeEqual(sigBuf, expectedBuf)) return false;

  const age = (Date.now() - Number(issuedAt)) / 1000;
  return age >= 0 && age <= MAX_AGE_SECONDS;
}

export function isAdminRequest(request: Request) {
  const cookieHeader = request.headers.get("cookie") ?? "";
  const match = cookieHeader
    .split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${COOKIE_NAME}=`));
  const value = match?.slice(COOKIE_NAME.length + 1);
  return isValidSessionCookieValue(value ? decodeURIComponent(value) : undefined);
}

export { COOKIE_NAME, MAX_AGE_SECONDS };
