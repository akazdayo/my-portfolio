/// <reference types="astro/client" />

type KVNamespace = import("@cloudflare/workers-types").KVNamespace;

type Runtime = import("@astrojs/cloudflare").Runtime<Env>;

interface Env {
  KNOWN_KV: KVNamespace;
  FIDO2_CREDENTIAL_ID: string;
  FIDO2_PUBLIC_KEY: string;
  FIDO2_RP_ID: string;
  FIDO2_ORIGIN: string;
}

declare namespace App {
  interface Locals extends Runtime {}
}
