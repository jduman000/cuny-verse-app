// Seed script: creates starter data. The two demo students exist only as
// authors of starter posts — their @cuny.example emails cannot sign in.
// Real students sign in at /login with any @login.cuny.edu address; in local
// dev the code is printed in the `pnpm dev` terminal.
// Safe to re-run. Run via: pnpm db:seed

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

  const sampleChannels = [
    { id: "queens-college-cs-111", name: "CS 111 — Introduction to Programming" },
    { id: "queens-college-cs-211", name: "CS 211 — Object-Oriented Programming in C++" },
    { id: "queens-college-cs-313", name: "CS 313 — Data Structures" },
  ];

  for (const channel of sampleChannels) {
    await prisma.space.upsert({
      where: { id: channel.id },
      update: { name: channel.name, collegeId: college.id },
      create: { ...channel, collegeId: college.id },
    });
  }

  await prisma.spaceMember.upsert({
    where: {
      studentId_spaceId: { studentId: student.id, spaceId: space.id },
    },
    update: {},
    create: { studentId: student.id, spaceId: space.id },
  });

  for (const channel of sampleChannels) {
    await prisma.spaceMember.upsert({
      where: {
        studentId_spaceId: { studentId: student.id, spaceId: channel.id },
      },
      update: {},
      create: { studentId: student.id, spaceId: channel.id },
    });
  }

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

  const classmate = await prisma.student.upsert({
    where: { id: "demo-classmate" },
    update: { name: "Alex Rivera" },
    create: { id: "demo-classmate", email: "demo-classmate@cuny.example", name: "Alex Rivera" },
  });

  await prisma.post.upsert({
    where: { id: "starter-discussion-post" },
    update: { spaceId: "queens-college-cs-111" },
    create: {
      id: "starter-discussion-post",
      title: "Anyone else stuck on pointers in Lab 3?",
      content: "The segfault happens when I delete the array. Happy to compare notes.",
      authorId: classmate.id,
      spaceId: "queens-college-cs-111",
    },
  });
  await prisma.reply.upsert({
    where: { id: "starter-discussion-reply" },
    update: {},
    create: {
      id: "starter-discussion-reply",
      content: "Use delete[] for arrays allocated with new[] — that fixed it for me.",
      authorId: student.id,
      postId: "starter-discussion-post",
    },
  });

  console.log("seed: created demo students, space, membership, posts, and a reply");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});