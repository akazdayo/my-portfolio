import type { APIContext } from "astro";
import { verifyAuthenticationResponse } from "@simplewebauthn/server";
import { isoBase64URL } from "@simplewebauthn/server/helpers";
import type { AuthenticationResponseJSON } from "@simplewebauthn/server";

export const prerender = false;

type KnownEntry = {
  name: string;
  addedAt: string;
  signature: string;
};

export async function GET(context: APIContext) {
  const { KNOWN_KV } = context.locals.runtime.env;

  const data = await KNOWN_KV.get("known:names");
  const names: KnownEntry[] = data ? JSON.parse(data) : [];

  return new Response(JSON.stringify({ names }), {
    headers: { "Content-Type": "application/json" },
  });
}

export async function POST(context: APIContext) {
  const env = context.locals.runtime.env;
  const {
    KNOWN_KV,
    FIDO2_CREDENTIAL_ID,
    FIDO2_PUBLIC_KEY,
    FIDO2_RP_ID,
    FIDO2_ORIGIN,
  } = env;

  if (!FIDO2_CREDENTIAL_ID || !FIDO2_PUBLIC_KEY || !FIDO2_RP_ID || !FIDO2_ORIGIN) {
    return new Response(JSON.stringify({ error: "FIDO2 not configured" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }

  let body: { name: string; assertion: AuthenticationResponseJSON };
  try {
    body = await context.request.json();
  } catch {
    return new Response(JSON.stringify({ error: "Invalid request body" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const { name, assertion } = body;

  if (!name || typeof name !== "string" || name.trim().length === 0) {
    return new Response(JSON.stringify({ error: "Name is required" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  if (!assertion) {
    return new Response(JSON.stringify({ error: "Assertion is required" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  // Verify challenge exists in KV (was issued by us)
  const challengeKey = `challenge:${assertion.response.clientDataJSON}`;
  // The challenge is embedded in clientDataJSON, we need to extract it
  // Instead, we decode clientDataJSON to get the challenge
  const clientDataRaw = isoBase64URL.toBuffer(assertion.response.clientDataJSON);
  const clientData = JSON.parse(new TextDecoder().decode(clientDataRaw));
  const challenge = clientData.challenge;

  const stored = await KNOWN_KV.get(`challenge:${challenge}`);
  if (!stored) {
    return new Response(JSON.stringify({ error: "Invalid or expired challenge" }), {
      status: 403,
      headers: { "Content-Type": "application/json" },
    });
  }

  // Delete challenge (one-time use)
  await KNOWN_KV.delete(`challenge:${challenge}`);

  // Get stored counter
  const counterStr = await KNOWN_KV.get("fido2:counter");
  const storedCounter = counterStr ? parseInt(counterStr, 10) : 0;

  try {
    const verification = await verifyAuthenticationResponse({
      response: assertion,
      expectedChallenge: challenge,
      expectedOrigin: FIDO2_ORIGIN,
      expectedRPID: FIDO2_RP_ID,
      credential: {
        id: FIDO2_CREDENTIAL_ID,
        publicKey: isoBase64URL.toBuffer(FIDO2_PUBLIC_KEY),
        counter: storedCounter,
      },
    });

    if (!verification.verified) {
      return new Response(JSON.stringify({ error: "Verification failed" }), {
        status: 403,
        headers: { "Content-Type": "application/json" },
      });
    }

    // Update counter
    await KNOWN_KV.put(
      "fido2:counter",
      String(verification.authenticationInfo.newCounter),
    );

    // Add name to the list
    const data = await KNOWN_KV.get("known:names");
    const names: KnownEntry[] = data ? JSON.parse(data) : [];
    names.push({
      name: name.trim(),
      addedAt: new Date().toISOString(),
      signature: assertion.response.signature,
    });
    await KNOWN_KV.put("known:names", JSON.stringify(names));

    return new Response(JSON.stringify({ ok: true }), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return new Response(JSON.stringify({ error: message }), {
      status: 403,
      headers: { "Content-Type": "application/json" },
    });
  }
}
