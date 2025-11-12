import crypto from "crypto";

const ADMIN_EMAIL = process.env.ADMIN_EMAIL;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
const SESSION_SECRET = process.env.ADMIN_SESSION_SECRET;
const SESSION_DURATION_MS = Number(process.env.ADMIN_SESSION_DURATION_MS ?? 1000 * 60 * 60 * 12);

if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
  console.warn(
    "Admin credentials are not fully configured. Set ADMIN_EMAIL and ADMIN_PASSWORD in your environment.",
  );
}

function getSessionSecret(): string {
  if (!SESSION_SECRET) {
    throw new Error("Missing ADMIN_SESSION_SECRET environment variable.");
  }
  return SESSION_SECRET;
}

export function validateAdminCredentials(email: string, password: string): boolean {
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    return false;
  }

  return email === ADMIN_EMAIL && password === ADMIN_PASSWORD;
}

export function createAdminSessionToken(email: string): string {
  const issuedAt = Date.now();
  const expiresAt = issuedAt + SESSION_DURATION_MS;
  const payload = `${email}|${issuedAt}|${expiresAt}`;
  const signature = crypto.createHmac("sha256", getSessionSecret()).update(payload).digest("hex");

  return Buffer.from(`${payload}|${signature}`).toString("base64url");
}

export function verifyAdminSessionToken(token: string | undefined): { email: string } | null {
  if (!token) {
    return null;
  }

  try {
    const decoded = Buffer.from(token, "base64url").toString("utf8");
    const [email, issuedAt, expiresAt, signature] = decoded.split("|");

    if (!email || !issuedAt || !expiresAt || !signature) {
      return null;
    }

    const payload = `${email}|${issuedAt}|${expiresAt}`;
    const expectedSignature = crypto.createHmac("sha256", getSessionSecret()).update(payload).digest("hex");
    const now = Date.now();

    if (signature !== expectedSignature) {
      return null;
    }

    if (Number.isNaN(Number(expiresAt)) || now > Number(expiresAt)) {
      return null;
    }

    if (!ADMIN_EMAIL || email !== ADMIN_EMAIL) {
      return null;
    }

    return { email };
  } catch (error) {
    console.error("Failed to verify admin session token", error);
    return null;
  }
}
