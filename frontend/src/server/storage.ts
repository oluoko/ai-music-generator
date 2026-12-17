import { GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { env } from "@/env";
import { r2 } from "@/server/r2";

export async function getPresignedUrl(key: string) {
  const command = new GetObjectCommand({
    Bucket: env.R2_BUCKET_NAME,
    Key: key,
  });

  return await getSignedUrl(r2, command, {
    expiresIn: 3600,
  });
}