import type { APIRoute } from "astro";
import {
  type RegistrationResponseJSON,
  verifyRegistrationResponse,
} from "@simplewebauthn/server";
import { isoBase64URL } from "@simplewebauthn/server/helpers";

import {
  consumePendingRegistration,
  DEV_REGISTRATION_COOKIE,
} from "@/lib/dev/webauthn-registration";

export const prerender = false;

function jsonError(message: string, status = 400) {
  return Response.json(
    { error: message },
    {
      headers: {
        "Cache-Control": "no-store",
      },
      status,
    },
  );
}

export const POST: APIRoute = async ({ cookies, request }) => {
  const token = cookies.get(DEV_REGISTRATION_COOKIE)?.value;
  const pendingRegistration = await consumePendingRegistration(token);

  cookies.delete(DEV_REGISTRATION_COOKIE, {
    path: "/dev/register",
  });

  if (!pendingRegistration) {
    return jsonError(
      "登録用challengeが見つからないか期限切れです。もう一度やり直してください。",
    );
  }

  let registrationResponse: RegistrationResponseJSON;

  try {
    registrationResponse = (await request.json()) as RegistrationResponseJSON;
  } catch {
    return jsonError("登録レスポンスをJSONとして読み取れませんでした。");
  }

  try {
    const verification = await verifyRegistrationResponse({
      expectedChallenge: pendingRegistration.challenge,
      expectedOrigin: pendingRegistration.expectedOrigin,
      expectedRPID: pendingRegistration.expectedRPID,
      requireUserVerification: false,
      response: registrationResponse,
    });

    if (!verification.verified) {
      return jsonError("WebAuthn登録の検証に失敗しました。");
    }

    const credentialID = verification.registrationInfo.credential.id;
    const publicKey = isoBase64URL.fromBuffer(
      verification.registrationInfo.credential.publicKey,
    );

    console.log("Paste these lines into your .env:");
    console.log(`FIDO2_CREDENTIAL_ID=${credentialID}`);
    console.log(`FIDO2_PUBLIC_KEY=${publicKey}`);

    return Response.json(
      { verified: true },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "WebAuthn登録の検証中に不明なエラーが発生しました。";

    return jsonError(message);
  }
};
