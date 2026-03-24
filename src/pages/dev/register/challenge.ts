import type { APIRoute } from "astro";
import { generateRegistrationOptions } from "@simplewebauthn/server";

import {
  createPendingRegistration,
  DEV_REGISTRATION_COOKIE,
  DEV_REGISTRATION_RP_NAME,
  generateRegistrationUserID,
  getRegistrationCookieOptions,
  getWebAuthnRPID,
} from "@/lib/dev/webauthn-registration";

export const prerender = false;

export const GET: APIRoute = async ({ cookies, url }) => {
  const options = await generateRegistrationOptions({
    authenticatorSelection: {
      authenticatorAttachment: "cross-platform",
      residentKey: "discouraged",
      userVerification: "discouraged",
    },
    attestationType: "none",
    rpID: getWebAuthnRPID(url),
    rpName: DEV_REGISTRATION_RP_NAME,
    timeout: 60_000,
    userDisplayName: "Temporary WebAuthn Registration",
    userID: generateRegistrationUserID(),
    userName: "dev-register@odango.app",
  });

  const token = await createPendingRegistration({
    challenge: options.challenge,
    url,
  });

  cookies.set(
    DEV_REGISTRATION_COOKIE,
    token,
    getRegistrationCookieOptions(url),
  );

  return Response.json(options, {
    headers: {
      "Cache-Control": "no-store",
    },
  });
};
