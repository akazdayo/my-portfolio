import { isoBase64URL } from "@simplewebauthn/server/helpers";

export const DEV_REGISTRATION_COOKIE = "dev-webauthn-registration";
export const DEV_REGISTRATION_RP_NAME = "odango.app Dev WebAuthn Registration";

const PRODUCTION_RP_ID = "odango.app";
const CHALLENGE_TTL_MS = 10 * 60 * 1000;
const DEV_REGISTRATION_SIGNING_SECRET =
  "delete-this-webauthn-dev-route-after-registration";

type PendingRegistration = {
  challenge: string;
  expectedOrigin: string;
  expectedRPID: string;
  createdAt: number;
};

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

function randomBytes(size: number): Uint8Array<ArrayBuffer> {
  const bytes = new Uint8Array(new ArrayBuffer(size));

  crypto.getRandomValues(bytes);

  return bytes;
}

function isLocalhost(hostname: string): boolean {
  return (
    hostname === "localhost" || hostname === "127.0.0.1" || hostname === "[::1]"
  );
}

function isExpired(entry: PendingRegistration): boolean {
  return Date.now() - entry.createdAt > CHALLENGE_TTL_MS;
}

async function getSigningKey() {
  return crypto.subtle.importKey(
    "raw",
    textEncoder.encode(DEV_REGISTRATION_SIGNING_SECRET),
    {
      hash: "SHA-256",
      name: "HMAC",
    },
    false,
    ["sign", "verify"],
  );
}

function encodeRegistrationPayload(payload: PendingRegistration): string {
  return isoBase64URL.fromBuffer(textEncoder.encode(JSON.stringify(payload)));
}

function decodeRegistrationPayload(payload: string): PendingRegistration {
  return JSON.parse(
    textDecoder.decode(isoBase64URL.toBuffer(payload)),
  ) as PendingRegistration;
}

async function signRegistrationPayload(payload: string): Promise<string> {
  const signature = await crypto.subtle.sign(
    "HMAC",
    await getSigningKey(),
    textEncoder.encode(payload),
  );

  return isoBase64URL.fromBuffer(new Uint8Array(signature));
}

async function verifyRegistrationPayload(
  payload: string,
  signature: string,
): Promise<boolean> {
  return crypto.subtle.verify(
    "HMAC",
    await getSigningKey(),
    isoBase64URL.toBuffer(signature),
    textEncoder.encode(payload),
  );
}

export function getWebAuthnRPID(url: URL): string {
  return isLocalhost(url.hostname) ? url.hostname : PRODUCTION_RP_ID;
}

export function generateRegistrationUserID(): Uint8Array<ArrayBuffer> {
  return randomBytes(32);
}

export async function createPendingRegistration(input: {
  challenge: string;
  url: URL;
}): Promise<string> {
  const payload = encodeRegistrationPayload({
    challenge: input.challenge,
    expectedOrigin: input.url.origin,
    expectedRPID: getWebAuthnRPID(input.url),
    createdAt: Date.now(),
  });

  const signature = await signRegistrationPayload(payload);

  return `${payload}.${signature}`;
}

export async function consumePendingRegistration(
  token: string | undefined,
): Promise<PendingRegistration | undefined> {
  if (!token) {
    return undefined;
  }

  const [payload, signature] = token.split(".");

  if (!payload || !signature) {
    return undefined;
  }

  const isValid = await verifyRegistrationPayload(payload, signature);

  if (!isValid) {
    return undefined;
  }

  const entry = decodeRegistrationPayload(payload);

  if (isExpired(entry)) {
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
