import { PrismaClient } from "@prisma/client";
import data from "./seed.json";

const prisma = new PrismaClient();

async function main() {
  await prisma.agent.createMany({
    data: data.agents.map((agent) => ({
      id: agent.id,
      name: agent.name,
      skills: agent.skills,
      capacity: agent.capacityPoints,
    })),
    skipDuplicates: true,
  });

  await prisma.request.createMany({
    data: data.requests,
    skipDuplicates: true,
  });

  console.log("Database seeded successfully");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());