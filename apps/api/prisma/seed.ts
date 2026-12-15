import { randomBytes, scryptSync } from "node:crypto";

import { PrismaClient } from "@prisma/client";

// Same local default as the API. Production sets DATABASE_URL.
process.env.DATABASE_URL ??= "postgresql://parivaar:parivaar@127.0.0.1:5432/parivaar";

const prisma = new PrismaClient();

const APARTMENTS = [
  { name: "Green Valley Residency", city: "Hyderabad", inviteCode: "GREENVALLEY" },
  { name: "Palm Grove Apartments", city: "Bengaluru", inviteCode: "PALMGROVE" },
  { name: "Sunrise Heights", city: "Pune", inviteCode: "SUNRISE" },
  { name: "Lake View Enclave", city: "Chennai", inviteCode: "LAKEVIEW" },
];

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

async function main(): Promise<void> {
  const apartments = [];

  for (const apartment of APARTMENTS) {
    apartments.push(
      await prisma.apartment.upsert({
        where: { inviteCode: apartment.inviteCode },
        update: { name: apartment.name, city: apartment.city },
        create: apartment,
      }),
    );
  }

  const demoApartment = apartments[0];

  await prisma.user.upsert({
    where: { email: "asha@gmail.com" },
    update: {},
    create: {
      name: "Asha Rao",
      email: "asha@gmail.com",
      whatsapp: "9876543210",
      passwordHash: hashPassword("parivaar123"),
      role: "admin",
      apartmentId: demoApartment.id,
    },
  });

  console.log(`Seeded ${apartments.length} apartments and 1 demo user.`);
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
