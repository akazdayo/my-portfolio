import type { APIContext } from "astro";
import { generateAuthenticationOptions } from "@simplewebauthn/server";

export const prerender = false;

export async function POST(context: APIContext) {
  const env = context.locals.runtime.env;
  const { FIDO2_CREDENTIAL_ID, FIDO2_RP_ID, KNOWN_KV } = env;

  if (!FIDO2_CREDENTIAL_ID || !FIDO2_RP_ID) {
    return new Response(JSON.stringify({ error: "FIDO2 not configured" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }

  const options = await generateAuthenticationOptions({
    rpID: FIDO2_RP_ID,
    allowCredentials: [{ id: FIDO2_CREDENTIAL_ID }],
    userVerification: "preferred",
    timeout: 120_000,
  });

  // Store challenge in KV with 5 min TTL
  await KNOWN_KV.put(`challenge:${options.challenge}`, "1", {
    expirationTtl: 300,
  });

  return new Response(JSON.stringify(options), {
    headers: { "Content-Type": "application/json" },
  });
}
