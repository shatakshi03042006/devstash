// Development and demo data only. Set SEED_DEMO_PASSWORD to be able to sign in as the demo user.
// Must be the first import: src/lib/prisma reads DATABASE_URL when it loads.
import "dotenv/config";

import { hash } from "bcryptjs";

import type { Prisma } from "../src/generated/prisma/client";
import { DEMO_USER_EMAIL } from "../src/lib/db/demo-user";
import { prisma } from "../src/lib/prisma";
import { COLLECTIONS, SYSTEM_TYPES } from "./seed-data";

type Tx = Prisma.TransactionClient;

async function seedUser(tx: Tx) {
  const password = process.env.SEED_DEMO_PASSWORD;
  const data = {
    name: "Demo User",
    // Without a password the demo account cannot be signed into.
    passwordHash: password ? await hash(password, 12) : null,
    emailVerified: new Date(),
  };
  const email = DEMO_USER_EMAIL;
  return tx.user.upsert({ where: { email }, update: data, create: { email, ...data } });
}

// Gives the demo user an active Pro subscription so the AI features can be tried before billing exists.
async function seedSubscription(tx: Tx, userId: string) {
  await tx.subscription.deleteMany({ where: { userId } });
  await tx.subscription.create({
    data: {
      userId,
      stripeCustomerId: "demo",
      status: "ACTIVE",
      currentPeriodStart: new Date(),
      currentPeriodEnd: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
    },
  });
}

// Not an upsert: system types have a null userId, which a unique lookup can't match.
async function seedTypes(tx: Tx) {
  const ids = new Map<string, string>();

  for (const type of SYSTEM_TYPES) {
    const data = { ...type, name: type.key, isSystem: true };
    const existing = await tx.itemType.findFirst({ where: { key: type.key, userId: null } });
    const saved = existing
      ? await tx.itemType.update({ where: { id: existing.id }, data })
      : await tx.itemType.create({ data });
    ids.set(type.key, saved.id);
  }

  return ids;
}

async function seedCollections(tx: Tx, userId: string, typeIds: Map<string, string>) {
  // Replaces the demo user's items so that re-running does not duplicate them.
  await tx.item.deleteMany({ where: { userId } });

  for (const { name, description, defaultType, items } of COLLECTIONS) {
    const data = { description, defaultTypeId: typeIds.get(defaultType)! };
    const collection = await tx.collection.upsert({
      where: { userId_name: { userId, name } },
      update: data,
      create: { userId, name, ...data },
    });

    for (const { type, tags = [], ...item } of items) {
      await tx.item.create({
        data: {
          ...item,
          contentKind: item.url ? "URL" : "TEXT",
          userId,
          itemTypeId: typeIds.get(type)!,
          collections: { create: { collectionId: collection.id } },
          tags: {
            create: tags.map((tag) => ({
              tag: {
                connectOrCreate: {
                  where: { userId_name: { userId, name: tag } },
                  create: { userId, name: tag },
                },
              },
            })),
          },
        },
      });
    }
  }
}

async function main() {
  await prisma.$transaction(
    async (tx) => {
      const user = await seedUser(tx);
      const typeIds = await seedTypes(tx);
      await seedCollections(tx, user.id, typeIds);
      await seedSubscription(tx, user.id);
    },
    // A suspended Neon database can take several seconds to wake up.
    { maxWait: 20_000, timeout: 60_000 },
  );
  console.log("Seed complete.");
}

main()
  .catch((error: unknown) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
