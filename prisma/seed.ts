import { PrismaClient } from "./generated/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  throw new Error("DATABASE_URL is not defined in .env file, please add it");
}

const pool = new PrismaPg({ connectionString: DATABASE_URL });
const prisma = new PrismaClient({ adapter: pool });

async function main() {
  console.log(`Start seeding ...`);

  // Clear existing data in correct dependency order
  await prisma.rating.deleteMany();
  await prisma.store.deleteMany();
  await prisma.user.deleteMany();

  const adminHash = await bcrypt.hash("AdminPass!123", 10);
  const userHash = await bcrypt.hash("UserPass!123", 10);

  // Create Users
  const admin = await prisma.user.create({
    data: {
      name: "System Administrator Roxiler",
      email: "admin@roxiler.com",
      password: adminHash,
      address: "123 Admin St, Tech City, TS 12345",
      role: "ADMIN",
    },
  });
  console.log(`Created Admin user with id: ${admin.id}`);

  const owner1 = await prisma.user.create({
    data: {
      name: "John Doe Store Owner Business",
      email: "john.doe@roxiler.com",
      password: userHash,
      address: "456 Owner Ave, Commerce City, CC 67890",
      role: "STORE_OWNER",
    },
  });
  console.log(`Created Store Owner user with id: ${owner1.id}`);

  const owner2 = await prisma.user.create({
    data: {
      name: "Jane Smith Store Owner Boutique",
      email: "jane.smith@roxiler.com",
      password: userHash,
      address: "789 Business Rd, Market City, MC 11223",
      role: "STORE_OWNER",
    },
  });
  console.log(`Created Store Owner user with id: ${owner2.id}`);

  const customer1 = await prisma.user.create({
    data: {
      name: "Alice Johnson Customer User",
      email: "alice.j@roxiler.com",
      password: userHash,
      address: "101 Customer Blvd, Res City, RC 44556",
      role: "USER",
    },
  });
  console.log(`Created Customer user with id: ${customer1.id}`);

  const customer2 = await prisma.user.create({
    data: {
      name: "Bob Wilson Registered Shopper",
      email: "bob.w@roxiler.com",
      password: userHash,
      address: "202 Shopper Ln, Buy City, BC 77889",
      role: "USER",
    },
  });
  console.log(`Created Customer user with id: ${customer2.id}`);

  // Create Stores
  const store1 = await prisma.store.create({
    data: {
      name: "John's Electronics",
      email: "electronics@john.com",
      address: "456 Owner Ave, Commerce City, CC 67890",
      ownerId: owner1.id,
    },
  });
  console.log(`Created Store with id: ${store1.id}`);

  const store2 = await prisma.store.create({
    data: {
      name: "Jane's Boutique",
      email: "boutique@jane.com",
      address: "789 Business Rd, Market City, MC 11223",
      ownerId: owner2.id,
    },
  });
  console.log(`Created Store with id: ${store2.id}`);

  // Create Ratings
  await prisma.rating.create({
    data: {
      value: 5,
      userId: customer1.id,
      storeId: store1.id,
    },
  });

  await prisma.rating.create({
    data: {
      value: 4,
      userId: customer1.id,
      storeId: store2.id,
    },
  });

  await prisma.rating.create({
    data: {
      value: 3,
      userId: customer2.id,
      storeId: store1.id,
    },
  });
  console.log(`Created ratings for stores.`);

  console.log(`Seeding finished.`);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
