// Read-only check that the app's Prisma client can reach the database.
// Must be the first import: src/lib/prisma reads DATABASE_URL when it loads.
import "dotenv/config";

import { prisma } from "../src/lib/prisma";

async function main() {
  const [{ now }] = await prisma.$queryRaw<{ now: Date }[]>`SELECT now() AS now`;
  console.log(`Connected. Database time: ${now.toISOString()}`);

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
