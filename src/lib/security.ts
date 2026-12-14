import crypto from "crypto";
import path from "path";
import fs from "fs/promises";
import {
  ALLOWED_UPLOAD_EXTENSIONS,
  ALLOWED_UPLOAD_MIME_TYPES,
} from "./constants";

function getSecret(): string {
  return (
    process.env.SESSION_SECRET ||
    "codexa-fallback-dev-secret-do-not-use-in-production"
  );
}

export function sanitizeText(value: unknown, maxLength = 2000): string {
  if (typeof value !== "string") return "";
  // Remove null bytes and non-printable control characters except newline/tab
  const cleaned = value
    .replace(/\0/g, "")
    .replace(/[\x01-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "")
    .trim();
  return cleaned.slice(0, maxLength);
}

export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function csvSafeCell(value: unknown): string {
  const raw = value == null ? "" : String(value);
  const neutralized = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${neutralized.replace(/"/g, '""')}"`;
}

export function hashIp(ip: string): string {
  return crypto
    .createHmac("sha256", getSecret())
    .update(ip)
    .digest("hex")
    .slice(0, 24);
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && email.length <= 254;
}

export function isValidPhone(phone: string): boolean {
  const stripped = phone.replace(/[\s\-().]/g, "");
  return /^\+?[0-9]{7,16}$/.test(stripped);
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  return request.headers.get("x-real-ip") || "127.0.0.1";
}

export function verifyOriginForCsrf(request: Request): boolean {
  const method = request.method.toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") {
    return true;
  }
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (!origin) {
    // Allow same-origin requests without Origin header only when sec-fetch-site is same-origin or non-browser client
    const fetchSite = request.headers.get("sec-fetch-site");
    if (fetchSite && fetchSite !== "same-origin" && fetchSite !== "none") {
      return false;
    }
    return true;
  }
  try {
    const originUrl = new URL(origin);
    if (host && originUrl.host === host) return true;
    const appUrl = process.env.NEXT_PUBLIC_APP_URL;
    if (appUrl) {
      const configuredHost = new URL(appUrl).host;
      if (originUrl.host === configuredHost) return true;
    }
    return false;
  } catch {
    return false;
  }
}

export interface SignedChallenge {
  question: string;
  token: string;
  expiresAt: number;
}

export function createCaptchaChallenge(): SignedChallenge {
  const a = crypto.randomInt(2, 19);
  const b = crypto.randomInt(2, 19);
  const expiresAt = Date.now() + 15 * 60 * 1000;
  const nonce = crypto.randomBytes(8).toString("hex");
  const expected = String(a + b);
  const payload = `${nonce}:${expected}:${expiresAt}`;
  const sig = crypto
    .createHmac("sha256", getSecret())
    .update(payload)
    .digest("hex");
  const token = Buffer.from(`${nonce}:${expiresAt}:${sig}`).toString("base64url");
  return {
    question: `${a} + ${b}`,
    token,
    expiresAt,
  };
}

export async function verifyBotProtection(options: {
  turnstileToken?: string;
  challengeToken?: string;
  challengeAnswer?: string;
  remoteIp?: string;
}): Promise<{ ok: boolean; error?: string }> {
  const turnstileSecret = process.env.TURNSTILE_SECRET_KEY?.trim();

  if (turnstileSecret) {
    if (!options.turnstileToken) {
      return { ok: false, error: "CAPTCHA verification token is required." };
    }
    try {
      const form = new URLSearchParams();
      form.append("secret", turnstileSecret);
      form.append("response", options.turnstileToken);
      if (options.remoteIp) form.append("remoteip", options.remoteIp);

      const res = await fetch(
        "https://challenges.cloudflare.com/turnstile/v0/siteverify",
        {
          method: "POST",
          body: form,
        }
      );
      const data = (await res.json()) as { success?: boolean };
      if (!data.success) {
        return { ok: false, error: "CAPTCHA verification failed. Please retry." };
      }
      return { ok: true };
    } catch {
      return { ok: false, error: "Unable to verify CAPTCHA challenge." };
    }
  }

  // Signed challenge verification when Turnstile is not configured
  if (!options.challengeToken || !options.challengeAnswer) {
    return { ok: false, error: "Please complete the human verification challenge." };
  }
  try {
    const decoded = Buffer.from(options.challengeToken, "base64url").toString(
      "utf8"
    );
    const parts = decoded.split(":");
    if (parts.length !== 3) {
      return { ok: false, error: "Invalid verification challenge." };
    }
    const [nonce, expiresAtStr, sig] = parts;
    const expiresAt = Number(expiresAtStr);
    if (!Number.isFinite(expiresAt) || Date.now() > expiresAt) {
      return { ok: false, error: "Verification challenge expired. Please refresh." };
    }
    const cleanAnswer = options.challengeAnswer.trim();
    const expectedPayload = `${nonce}:${cleanAnswer}:${expiresAt}`;
    const expectedSig = crypto
      .createHmac("sha256", getSecret())
      .update(expectedPayload)
      .digest("hex");

    const sigBuf = Buffer.from(sig, "utf8");
    const expectedBuf = Buffer.from(expectedSig, "utf8");
    if (
      sigBuf.length !== expectedBuf.length ||
      !crypto.timingSafeEqual(sigBuf, expectedBuf)
    ) {
      return { ok: false, error: "Incorrect verification answer." };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: "Failed to validate verification challenge." };
  }
}

export function getPrivateUploadDir(): string {
  const configured = process.env.PRIVATE_UPLOAD_DIR?.trim();
  if (!configured || configured === "./private-uploads") {
    return path.join(process.cwd(), "private-uploads");
  }
  return path.isAbsolute(configured)
    ? configured
    : path.resolve(/*turbopackIgnore: true*/ process.cwd(), configured);
}

function hasValidMagicBytes(ext: string, buffer: Buffer): boolean {
  if (buffer.length < 4) return false;
  switch (ext) {
    case ".pdf":
      return buffer.subarray(0, 4).toString("ascii") === "%PDF";
    case ".png":
      return (
        buffer[0] === 0x89 &&
        buffer[1] === 0x50 &&
        buffer[2] === 0x4e &&
        buffer[3] === 0x47
      );
    case ".jpg":
    case ".jpeg":
      return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    case ".webp":
      return (
        buffer.length >= 12 &&
        buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
        buffer.subarray(8, 12).toString("ascii") === "WEBP"
      );
    case ".zip":
    case ".docx":
      return buffer[0] === 0x50 && buffer[1] === 0x4b;
    case ".doc":
      return buffer[0] === 0xd0 && buffer[1] === 0xcf;
    case ".txt":
    case ".md":
      // Reject binary executables/null bytes inside text files
      return !buffer.subarray(0, 512).includes(0x00);
    default:
      return false;
  }
}

export async function validateAndStorePrivateFile(
  file: File,
  maxSizeBytes: number
): Promise<{
  originalName: string;
  storedName: string;
  mimeType: string;
  sizeBytes: number;
  storagePath: string;
  sha256: string;
}> {
  if (file.size <= 0) {
    throw new Error(`Attachment "${file.name}" is empty.`);
  }
  if (file.size > maxSizeBytes) {
    const maxMb = Math.round((maxSizeBytes / (1024 * 1024)) * 10) / 10;
    throw new Error(`Attachment "${file.name}" exceeds the ${maxMb} MB size limit.`);
  }

  const originalName = path.basename(file.name).replace(/[^\w.\- ()]/g, "_").slice(0, 180);
  const ext = path.extname(originalName).toLowerCase();

  if (!ALLOWED_UPLOAD_EXTENSIONS.includes(ext as (typeof ALLOWED_UPLOAD_EXTENSIONS)[number])) {
    throw new Error(
      `File type "${ext || "unknown"}" is not permitted. Allowed types: ${ALLOWED_UPLOAD_EXTENSIONS.join(", ")}`
    );
  }

  const mimeType = (file.type || "application/octet-stream").toLowerCase();
  if (
    file.type &&
    !ALLOWED_UPLOAD_MIME_TYPES.includes(mimeType as (typeof ALLOWED_UPLOAD_MIME_TYPES)[number])
  ) {
    throw new Error(`MIME type "${mimeType}" is not permitted.`);
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  if (!hasValidMagicBytes(ext, buffer)) {
    throw new Error(
      `Attachment "${originalName}" failed file signature verification.`
    );
  }

  const sha256 = crypto.createHash("sha256").update(buffer).digest("hex");
  const storedName = `${Date.now()}-${crypto.randomBytes(12).toString("hex")}${ext}`;
  const uploadDir = getPrivateUploadDir();
  await fs.mkdir(uploadDir, { recursive: true });
  const storagePath = path.join(uploadDir, storedName);
  await fs.writeFile(storagePath, buffer, { mode: 0o600 });

  return {
    originalName,
    storedName,
    mimeType,
    sizeBytes: buffer.length,
    storagePath,
    sha256,
  };
}
