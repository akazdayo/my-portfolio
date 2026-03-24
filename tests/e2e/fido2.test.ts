import crypto from "node:crypto";
import { describe, it, expect, beforeEach } from "vitest";
import { POST as challengeHandler } from "../../src/pages/api/auth/challenge";
import {
  GET as getKnown,
  POST as postKnown,
} from "../../src/pages/api/known";
import {
  generateFidoKeyPair,
  buildAuthenticationResponse,
  InMemoryKV,
  createMockContext,
  type FidoKeyPair,
} from "./fido2-helpers";

const RP_ID = "localhost";
const ORIGIN = "http://localhost:4321";

describe("FIDO2 /known E2E", () => {
  let keyPair: FidoKeyPair;
  let kv: InMemoryKV;

  function env() {
    return {
      KNOWN_KV: kv,
      FIDO2_CREDENTIAL_ID: keyPair.credentialId,
      FIDO2_PUBLIC_KEY: keyPair.cosePublicKeyBase64url,
      FIDO2_RP_ID: RP_ID,
      FIDO2_ORIGIN: ORIGIN,
    };
  }

  /** Helper: request a challenge from the server */
  async function getChallenge() {
    const ctx = createMockContext(
      env(),
      new Request("http://localhost/api/auth/challenge", { method: "POST" }),
    );
    const res = await challengeHandler(ctx);
    expect(res.status).toBe(200);
    return res.json();
  }

  /** Helper: full authenticated add-name flow */
  async function addNameAuthenticated(name: string, counter = 1) {
    const options = await getChallenge();
    const assertion = buildAuthenticationResponse({
      keyPair,
      challenge: options.challenge,
      origin: ORIGIN,
      rpId: RP_ID,
      counter,
    });
    const ctx = createMockContext(
      env(),
      new Request("http://localhost/api/known", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, assertion }),
      }),
    );
    return postKnown(ctx);
  }

  beforeEach(() => {
    keyPair = generateFidoKeyPair();
    kv = new InMemoryKV();
  });

  // ---------- Challenge endpoint ----------

  it("POST /api/auth/challenge returns valid WebAuthn options", async () => {
    const options = await getChallenge();

    expect(options).toHaveProperty("challenge");
    expect(typeof options.challenge).toBe("string");
    expect(options.challenge.length).toBeGreaterThan(0);
    expect(options.rpId).toBe(RP_ID);
    expect(options.allowCredentials).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ id: keyPair.credentialId }),
      ]),
    );
  });

  it("challenge is stored in KV", async () => {
    const options = await getChallenge();
    const stored = await kv.get(`challenge:${options.challenge}`);
    expect(stored).toBe("1");
  });

  // ---------- GET /api/known ----------

  it("GET /api/known returns empty list initially", async () => {
    const ctx = createMockContext(
      env(),
      new Request("http://localhost/api/known"),
    );
    const res = await getKnown(ctx);
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.names).toEqual([]);
  });

  // ---------- Happy path ----------

  it("adds a name with valid FIDO2 authentication", async () => {
    const res = await addNameAuthenticated("Alice");
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.ok).toBe(true);

    // Verify name is now listed
    const listCtx = createMockContext(
      env(),
      new Request("http://localhost/api/known"),
    );
    const listRes = await getKnown(listCtx);
    const listData = await listRes.json();

    expect(listData.names).toHaveLength(1);
    expect(listData.names[0].name).toBe("Alice");
    expect(listData.names[0].addedAt).toBeTruthy();
    expect(listData.names[0].signature).toBeTruthy();
  });

  it("adds multiple names sequentially", async () => {
    await addNameAuthenticated("Alice", 1);
    await addNameAuthenticated("Bob", 2);
    await addNameAuthenticated("Charlie", 3);

    const ctx = createMockContext(
      env(),
      new Request("http://localhost/api/known"),
    );
    const res = await getKnown(ctx);
    const data = await res.json();

    expect(data.names).toHaveLength(3);
    expect(data.names.map((n: { name: string }) => n.name)).toEqual([
      "Alice",
      "Bob",
      "Charlie",
    ]);
    expect(
      data.names.every((n: { signature?: string }) => Boolean(n.signature)),
    ).toBe(true);
  });

  // ---------- Challenge consumed (one-time use) ----------

  it("rejects reuse of the same challenge", async () => {
    const options = await getChallenge();
    const assertion = buildAuthenticationResponse({
      keyPair,
      challenge: options.challenge,
      origin: ORIGIN,
      rpId: RP_ID,
    });

    // First use — should succeed
    const req1 = new Request("http://localhost/api/known", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Alice", assertion }),
    });
    const res1 = await postKnown(createMockContext(env(), req1));
    expect(res1.status).toBe(200);

    // Second use with same challenge — should fail
    const req2 = new Request("http://localhost/api/known", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Bob", assertion }),
    });
    const res2 = await postKnown(createMockContext(env(), req2));
    expect(res2.status).toBe(403);

    const data = await res2.json();
    expect(data.error).toMatch(/expired|invalid/i);
  });

  // ---------- Wrong key ----------

  it("rejects assertion signed with a different private key", async () => {
    const options = await getChallenge();

    // Generate a completely different key pair and sign with it
    const wrongKeyPair = generateFidoKeyPair();
    const assertion = buildAuthenticationResponse({
      keyPair: wrongKeyPair, // wrong key!
      challenge: options.challenge,
      origin: ORIGIN,
      rpId: RP_ID,
    });
    // Use the original credential ID so the server attempts verification
    assertion.id = keyPair.credentialId;
    assertion.rawId = keyPair.credentialId;

    const ctx = createMockContext(
      env(),
      new Request("http://localhost/api/known", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "Mallory", assertion }),
      }),
    );
    const res = await postKnown(ctx);
    expect(res.status).toBe(403);
  });

  // ---------- Wrong origin ----------

  it("rejects assertion with wrong origin", async () => {
    const options = await getChallenge();
    const assertion = buildAuthenticationResponse({
      keyPair,
      challenge: options.challenge,
      origin: "https://evil.example.com", // wrong origin
      rpId: RP_ID,
    });

    const ctx = createMockContext(
      env(),
      new Request("http://localhost/api/known", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "Mallory", assertion }),
      }),
    );
    const res = await postKnown(ctx);
    expect(res.status).toBe(403);
  });

  // ---------- Wrong RP ID ----------

  it("rejects assertion with wrong RP ID", async () => {
    const options = await getChallenge();
    const assertion = buildAuthenticationResponse({
      keyPair,
      challenge: options.challenge,
      origin: ORIGIN,
      rpId: "evil.example.com", // wrong RP ID
    });

    const ctx = createMockContext(
      env(),
      new Request("http://localhost/api/known", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "Mallory", assertion }),
      }),
    );
    const res = await postKnown(ctx);
    expect(res.status).toBe(403);
  });

  // ---------- Tampered challenge ----------

  it("rejects assertion with tampered challenge", async () => {
    await getChallenge(); // get a real challenge but ignore it

    // Use a completely fabricated challenge
    const fakeChallenge = crypto.randomBytes(32).toString("base64url");
    const assertion = buildAuthenticationResponse({
      keyPair,
      challenge: fakeChallenge,
      origin: ORIGIN,
      rpId: RP_ID,
    });

    const ctx = createMockContext(
      env(),
      new Request("http://localhost/api/known", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "Mallory", assertion }),
      }),
    );
    const res = await postKnown(ctx);
    expect(res.status).toBe(403);

    const data = await res.json();
    expect(data.error).toMatch(/expired|invalid/i);
  });

  // ---------- Validation ----------

  it("rejects empty name", async () => {
    const res = await addNameAuthenticated("   ");
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.error).toMatch(/name/i);
  });

  it("rejects request with no body", async () => {
    const ctx = createMockContext(
      env(),
      new Request("http://localhost/api/known", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "not json",
      }),
    );
    const res = await postKnown(ctx);
    expect(res.status).toBe(400);
  });

  // ---------- Env not configured ----------

  it("returns 500 when FIDO2 env vars are missing (challenge)", async () => {
    const ctx = createMockContext(
      { KNOWN_KV: kv },
      new Request("http://localhost/api/auth/challenge", { method: "POST" }),
    );
    const res = await challengeHandler(ctx);
    expect(res.status).toBe(500);
  });

  it("returns 500 when FIDO2 env vars are missing (known POST)", async () => {
    const ctx = createMockContext(
      { KNOWN_KV: kv },
      new Request("http://localhost/api/known", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "Alice", assertion: {} }),
      }),
    );
    const res = await postKnown(ctx);
    expect(res.status).toBe(500);
  });

  // ---------- Counter tracking ----------

  it("updates the authenticator counter after successful auth", async () => {
    await addNameAuthenticated("Alice", 42);

    const counter = await kv.get("fido2:counter");
    expect(counter).toBe("42");
  });
});
