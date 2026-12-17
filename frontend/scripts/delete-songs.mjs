import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

console.log(await db.like.deleteMany());
console.log(await db.song.deleteMany());
await db.$disconnect();