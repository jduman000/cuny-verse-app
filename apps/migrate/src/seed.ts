// Seed script: creates the demo user and starter data.
// Safe to re-run once the data model exists.
// Run via: pnpm db:seed

import { prisma } from "@project/db";

async function main() {
  const student = await prisma.student.upsert({
    where: { id: "demo-user" },
    update: { name: "Demo Student", major: "Computer Science" },
    create: {
      id: "demo-user",
      email: "demo-user@cuny.example",
      name: "Demo Student",
      major: "Computer Science",
      bio: "A seeded CUNYVerse student.",
    },
  });

  const college = await prisma.college.upsert({
    where: { id: "queens-college" },
    update: { name: "Queens College" },
    create: { id: "queens-college", name: "Queens College" },
  });

  const space = await prisma.space.upsert({
    where: { id: "space-queens-college" },
    update: { name: "Queens College General", collegeId: college.id },
    create: {
      id: "space-queens-college",
      name: "Queens College General",
      description: "A starter CUNYVerse space.",
      collegeId: college.id,
    },
  });

  await prisma.spaceMember.upsert({
    where: {
      studentId_spaceId: { studentId: student.id, spaceId: space.id },
    },
    update: {},
    create: { studentId: student.id, spaceId: space.id },
  });

  await prisma.post.upsert({
    where: { id: "starter-post" },
    update: { title: "Welcome to CUNYVerse", content: "Find your people and study together." },
    create: {
      id: "starter-post",
      title: "Welcome to CUNYVerse",
      content: "Find your people and study together.",
      authorId: student.id,
      spaceId: space.id,
    },
  });

  console.log("seed: created demo student, space, membership, and post");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});