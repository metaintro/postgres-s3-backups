import { PutObjectCommandInput } from "@aws-sdk/client-s3";

const SSE_ALGORITHMS = ["AES256", "aws:kms", "aws:kms:dsse"] as const;

export type SseAlgorithm = (typeof SSE_ALGORITHMS)[number];

export function parseSseAlgorithm(value: string): SseAlgorithm | undefined {
  if (value === "") {
    return undefined;
  }

  if (value === "AES256" || value === "aws:kms" || value === "aws:kms:dsse") {
    return value;
  }

  throw new Error(
    `Unsupported AWS_S3_SERVER_SIDE_ENCRYPTION "${value}". Use AES256, aws:kms, aws:kms:dsse, or leave empty for bucket default encryption.`
  );
}

export function applyServerSideEncryption(
  params: PutObjectCommandInput,
  algorithm: SseAlgorithm,
  kmsKeyId: string
): void {
  switch (algorithm) {
    case "AES256":
      params.ServerSideEncryption = "AES256";
      return;
    case "aws:kms":
      params.ServerSideEncryption = "aws:kms";
      if (kmsKeyId !== "") {
        params.SSEKMSKeyId = kmsKeyId;
      }
      return;
    case "aws:kms:dsse":
      params.ServerSideEncryption = "aws:kms:dsse";
      if (kmsKeyId !== "") {
        params.SSEKMSKeyId = kmsKeyId;
      }
      return;
    default: {
      const _never: never = algorithm;
      throw new Error(`Unhandled SSE algorithm: ${_never}`);
    }
  }
}
