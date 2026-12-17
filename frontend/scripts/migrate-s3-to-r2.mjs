import {
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

const s3 = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

const r2 = new S3Client({
  region: "auto",
  endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
  },
});

async function existsInR2(key) {
  try {
    await r2.send(
      new HeadObjectCommand({ Bucket: process.env.R2_BUCKET_NAME, Key: key }),
    );
    return true;
  } catch (error) {
    if (error.$metadata?.httpStatusCode === 404) return false;
    throw error;
  }
}

async function copy(key) {
  const source = await s3.send(
    new GetObjectCommand({ Bucket: process.env.S3_BUCKET_NAME, Key: key }),
  );

  await r2.send(
    new PutObjectCommand({
      Bucket: process.env.R2_BUCKET_NAME,
      Key: key,
      Body: await source.Body.transformToByteArray(),
      ContentType: key.endsWith(".png") ? "image/png" : "audio/wav",
    }),
  );
}

const songs = await db.song.findMany({
  select: { s3Key: true, thumbnailS3Key: true },
});

const keys = songs
  .flatMap((song) => [song.s3Key, song.thumbnailS3Key])
  .filter(Boolean);

let copied = 0;
let skipped = 0;
let failed = 0;

for (const key of keys) {
  try {
    if (await existsInR2(key)) {
      skipped++;
      continue;
    }
    await copy(key);
    copied++;
    console.log(`Copied ${key}`);
  } catch (error) {
    failed++;
    console.error(`Failed ${key}: ${error.name} ${error.message}`);
  }
}

console.log({ total: keys.length, copied, skipped, failed });

await db.$disconnect();
if (failed > 0) process.exitCode = 1;
