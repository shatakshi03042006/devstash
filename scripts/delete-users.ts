// Deletes every user except the demo user, along with all of their content.
// Dry run by default: npm run db:delete-users
// To really delete:   npm run db:delete-users -- --confirm
// Must be the first import: src/lib/prisma reads DATABASE_URL when it loads.
import "dotenv/config";

import { DEMO_USER_EMAIL } from "../src/lib/db/demo-user";
import { prisma } from "../src/lib/prisma";
import { PASSWORD_RESET_PREFIX } from "../src/lib/tokens";

const others = { email: { not: DEMO_USER_EMAIL } };

async function findUsersToDelete() {
  // Without this check, a database with no demo user would be emptied completely.
  const demo = await prisma.user.findUnique({
    where: { email: DEMO_USER_EMAIL },
    select: { id: true },
  });
  if (!demo) throw new Error(`${DEMO_USER_EMAIL} not found. Nothing was deleted.`);

  return prisma.user.findMany({
    where: others,
    select: { email: true, _count: { select: { items: true, collections: true } } },
    orderBy: { createdAt: "asc" },
  });
}

async function deleteUsers(emails: string[]) {
  const identifiers = [...emails, ...emails.map((email) => PASSWORD_RESET_PREFIX + email)];

  const [, , users] = await prisma.$transaction([
    // Verification and reset links aren't related to users, so they don't cascade.
    prisma.verificationToken.deleteMany({ where: { identifier: { in: identifiers } } }),
    // Items go first because they reference the users' custom item types.
    prisma.item.deleteMany({ where: { user: others } }),
    // Everything else belonging to a user is removed by cascade.
    prisma.user.deleteMany({ where: { email: { in: emails } } }),
  ]);

  return users.count;
}

async function main() {
  const users = await findUsersToDelete();
  if (users.length === 0) return console.log("No users to delete.");

  console.table(
    users.map(({ email, _count }) => ({
      email,
      items: _count.items,
      collections: _count.collections,
    })),
  );

  if (!process.argv.includes("--confirm")) {
    console.log(`Dry run: ${users.length} user(s) would be deleted. Add --confirm to delete them.`);
    return;
  }

  const count = await deleteUsers(users.map((user) => user.email));
  console.log(`Deleted ${count} user(s). Kept ${DEMO_USER_EMAIL}.`);
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
