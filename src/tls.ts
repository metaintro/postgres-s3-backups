import https from "node:https";
import tls from "node:tls";
import { NodeHttpHandler } from "@smithy/node-http-handler";

/** Process-wide floor so Node HTTPS (including the AWS SDK) will not fall back to TLS 1.2. */
export function enforceTls13(): void {
  tls.DEFAULT_MIN_VERSION = "TLSv1.3";
}

/** Explicit TLS 1.3 agent for S3. OpenSSL 3.5 then offers X25519MLKEM768 when the peer supports it. */
export function tls13NodeHttpHandler(): NodeHttpHandler {
  return new NodeHttpHandler({
    httpsAgent: new https.Agent({
      minVersion: "TLSv1.3",
    }),
  });
}
