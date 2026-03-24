/**
 * Real WebAuthn assertion builder for E2E testing.
 * Generates actual ECDSA P-256 key pairs and produces cryptographically
 * valid authenticator responses — no mocking of WebAuthn.
 */
import crypto from "node:crypto";

export type FidoKeyPair = {
  privateKey: crypto.KeyObject;
  credentialId: string; // base64url
  cosePublicKey: Uint8Array;
  cosePublicKeyBase64url: string;
};

/** Generate a real ECDSA P-256 key pair and return COSE-encoded public key */
export function generateFidoKeyPair(): FidoKeyPair {
  const { privateKey, publicKey } = crypto.generateKeyPairSync("ec", {
    namedCurve: "P-256",
  });

  const jwk = publicKey.export({ format: "jwk" });
  const x = Buffer.from(jwk.x!, "base64url");
  const y = Buffer.from(jwk.y!, "base64url");
  const cosePublicKey = encodeCoseEC2PublicKey(x, y);

  const credentialIdRaw = crypto.randomBytes(32);
  const credentialId = credentialIdRaw.toString("base64url");

  return {
    privateKey,
    credentialId,
    cosePublicKey,
    cosePublicKeyBase64url: Buffer.from(cosePublicKey).toString("base64url"),
  };
}

/**
 * CBOR-encode an EC2 P-256 public key in COSE_Key format.
 *
 * Map(5) {
 *   1: 2,    // kty: EC2
 *   3: -7,   // alg: ES256
 *  -1: 1,    // crv: P-256
 *  -2: x,    // x coordinate (32 bytes)
 *  -3: y,    // y coordinate (32 bytes)
 * }
 */
function encodeCoseEC2PublicKey(x: Buffer, y: Buffer): Uint8Array {
  const header = Buffer.from([
    0xa5, // map(5)
    0x01,
    0x02, // 1: 2
    0x03,
    0x26, // 3: -7 (negative: -1 - 6)
    0x20,
    0x01, // -1: 1
    0x21,
    0x58,
    0x20, // -2: bytes(32)
  ]);
  const ySep = Buffer.from([
    0x22,
    0x58,
    0x20, // -3: bytes(32)
  ]);
  return Buffer.concat([header, x, ySep, y]);
}

/**
 * Build a cryptographically valid AuthenticationResponseJSON.
 * This performs the same operations a real FIDO2 authenticator would:
 * hash the RP ID, set flags, serialize clientDataJSON, and sign.
 */
export function buildAuthenticationResponse(opts: {
  keyPair: FidoKeyPair;
  challenge: string; // base64url challenge from server
  origin: string;
  rpId: string;
  counter?: number;
}) {
  const { keyPair, challenge, origin, rpId, counter = 1 } = opts;

  // 1. clientDataJSON
  const clientDataJSON = Buffer.from(
    JSON.stringify({
      type: "webauthn.get",
      challenge,
      origin,
      crossOrigin: false,
    }),
  );

  // 2. authenticatorData: rpIdHash (32) + flags (1) + signCount (4) = 37 bytes
  const rpIdHash = crypto.createHash("sha256").update(rpId).digest();
  const flags = Buffer.from([0x05]); // UP (0x01) + UV (0x04)
  const signCount = Buffer.alloc(4);
  signCount.writeUInt32BE(counter);
  const authenticatorData = Buffer.concat([rpIdHash, flags, signCount]);

  // 3. Signature over authenticatorData || SHA-256(clientDataJSON)
  const clientDataHash = crypto
    .createHash("sha256")
    .update(clientDataJSON)
    .digest();
  const signedData = Buffer.concat([authenticatorData, clientDataHash]);
  const signature = crypto.sign("sha256", signedData, keyPair.privateKey);

  // 4. Assemble AuthenticationResponseJSON
  return {
    id: keyPair.credentialId,
    rawId: keyPair.credentialId,
    type: "public-key" as const,
    response: {
      clientDataJSON: clientDataJSON.toString("base64url"),
      authenticatorData: authenticatorData.toString("base64url"),
      signature: signature.toString("base64url"),
    },
    authenticatorAttachment: "cross-platform" as const,
    clientExtensionResults: {},
  };
}

/** Minimal in-memory KV that satisfies the Cloudflare KVNamespace interface used by our code */
export class InMemoryKV {
  private store = new Map<string, { value: string; expiration?: number }>();

  async get(key: string): Promise<string | null> {
    const entry = this.store.get(key);
    if (!entry) return null;
    if (entry.expiration && Date.now() / 1000 > entry.expiration) {
      this.store.delete(key);
      return null;
    }
    return entry.value;
  }

  async put(
    key: string,
    value: string,
    options?: { expirationTtl?: number },
  ): Promise<void> {
    const expiration = options?.expirationTtl
      ? Date.now() / 1000 + options.expirationTtl
      : undefined;
    this.store.set(key, { value, expiration });
  }

  async delete(key: string): Promise<void> {
    this.store.delete(key);
  }
}

/** Build a minimal APIContext-compatible object for handler testing */
export function createMockContext(
  env: Record<string, unknown>,
  request: Request,
) {
  return {
    locals: { runtime: { env } },
    request,
  } as unknown as import("astro").APIContext;
}
