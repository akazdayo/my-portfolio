import { isoBase64URL } from "@simplewebauthn/server/helpers";

export const DEV_REGISTRATION_COOKIE = "dev-webauthn-registration";
export const DEV_REGISTRATION_RP_NAME = "odango.app Dev WebAuthn Registration";

const PRODUCTION_RP_ID = "odango.app";
const CHALLENGE_TTL_MS = 10 * 60 * 1000;

type PendingRegistration = {
  challenge: string;
  expectedOrigin: string;
  expectedRPID: string;
  createdAt: number;
};

const pendingRegistrations = new Map<string, PendingRegistration>();

function randomBytes(size: number): Uint8Array {
  return crypto.getRandomValues(new Uint8Array(size));
}

function isLocalhost(hostname: string): boolean {
  return (
    hostname === "localhost" || hostname === "127.0.0.1" || hostname === "[::1]"
  );
}

function isExpired(entry: PendingRegistration): boolean {
  return Date.now() - entry.createdAt > CHALLENGE_TTL_MS;
}

function cleanupExpiredRegistrations() {
  for (const [token, entry] of pendingRegistrations.entries()) {
    if (isExpired(entry)) {
      pendingRegistrations.delete(token);
    }
  }
}

export function getWebAuthnRPID(url: URL): string {
  return isLocalhost(url.hostname) ? url.hostname : PRODUCTION_RP_ID;
}

export function generateRegistrationUserID(): Uint8Array {
  return randomBytes(32);
}

export function createPendingRegistration(input: {
  challenge: string;
  url: URL;
}): string {
  cleanupExpiredRegistrations();

  const token = isoBase64URL.fromBuffer(randomBytes(32));

  pendingRegistrations.set(token, {
    challenge: input.challenge,
    expectedOrigin: input.url.origin,
    expectedRPID: getWebAuthnRPID(input.url),
    createdAt: Date.now(),
  });

  return token;
}

export function consumePendingRegistration(token: string | undefined) {
  cleanupExpiredRegistrations();

  if (!token) {
    return undefined;
  }

  const entry = pendingRegistrations.get(token);

  pendingRegistrations.delete(token);

  if (!entry || isExpired(entry)) {
    return undefined;
  }

  return entry;
}

export function getRegistrationCookieOptions(url: URL) {
  return {
    httpOnly: true,
    maxAge: CHALLENGE_TTL_MS / 1000,
    path: "/dev/register",
    sameSite: "strict" as const,
    secure: url.protocol === "https:",
  };
}
