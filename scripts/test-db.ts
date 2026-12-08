// Read-only check that the database is reachable and holds the seeded demo data.
// Must be the first import: src/lib/prisma reads DATABASE_URL when it loads.
import "dotenv/config";

import { prisma } from "../src/lib/prisma";

const DEMO_EMAIL = "demo@devstash.io";

async function showUser() {
  // Select explicitly so that the password hash is never printed.
  const user = await prisma.user.findUnique({
    where: { email: DEMO_EMAIL },
    select: { id: true, name: true, email: true, emailVerified: true },
  });
  if (!user) throw new Error(`${DEMO_EMAIL} not found. Run: npm run db:seed`);

  console.log("\nDemo user");
  console.table([user]);
  return user.id;
}

async function showItemTypes() {
  const types = await prisma.itemType.findMany({
    where: { isSystem: true },
    select: { name: true, icon: true, color: true },
    orderBy: { name: "asc" },
  });

  console.log("\nSystem item types");
  console.table(types);
}

async function showCollections(userId: string) {
  const collections = await prisma.collection.findMany({
    where: { userId },
    orderBy: { name: "asc" },
    include: {
      items: {
        include: { item: { include: { itemType: true } } },
        orderBy: { item: { title: "asc" } },
      },
    },
  });

  for (const { name, description, items } of collections) {
    console.log(`\n${name} (${items.length} items): ${description}`);
    for (const { item } of items) {
      const preview = item.url ?? item.content?.split("\n")[0] ?? "";
      console.log(`  [${item.itemType.name}] ${item.title}: ${preview.slice(0, 60)}`);
    }
  }
}

async function main() {
  const [{ now }] = await prisma.$queryRaw<{ now: Date }[]>`SELECT now() AS now`;
  console.log(`Connected. Database time: ${now.toISOString()}`);

  const userId = await showUser();
  await showItemTypes();
  await showCollections(userId);

  console.log("\nTotals");
  console.table({
    users: await prisma.user.count(),
    itemTypes: await prisma.itemType.count(),
    items: await prisma.item.count(),
    collections: await prisma.collection.count(),
    tags: await prisma.tag.count(),
  });
}

main()
  .catch((error: unknown) => {
    console.error("Database test failed:", error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
