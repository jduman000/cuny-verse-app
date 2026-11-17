// Seed script: creates starter data that doesn't belong to anyone.
// Students are not seeded — sign in at /login with any @login.cuny.edu
// address; in local dev the code is printed in the `pnpm dev` terminal.
// Safe to re-run. Run via: pnpm db:seed

import { prisma } from "@project/db";

async function main() {
  const college = await prisma.college.upsert({
    where: { id: "queens-college" },
    update: { name: "Queens College" },
    create: { id: "queens-college", name: "Queens College" },
  });

  await prisma.space.upsert({
    where: { id: "space-queens-college" },
    update: { name: "Queens College General", collegeId: college.id },
    create: {
      id: "space-queens-college",
      name: "Queens College General",
      description: "A starter CUNYVerse space.",
      collegeId: college.id,
    },
  });

  console.log("seed: created Queens College and its starter space");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
