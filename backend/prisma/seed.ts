import bcrypt from "bcryptjs";
import { prisma } from "../src/config/prisma.js";

const adminEmail = "admin@example.com";
const adminPassword = "Admin@12345";
const departments = [
  { name: "Engineering", description: "Product development, platform tooling, and internal systems." },
  { name: "Finance", description: "Budgeting, accounting, spend controls, and procurement workflows." },
  { name: "Human Resources", description: "People operations, recruiting, onboarding, and employee systems." },
  { name: "Marketing", description: "Campaign tools, analytics platforms, and creative operations." },
  { name: "Sales", description: "CRM, prospecting, enablement, and customer engagement tools." }
];

async function main() {
  const passwordHash = await bcrypt.hash(adminPassword, 12);

  await prisma.user.upsert({
    where: {
      email: adminEmail
    },
    update: {
      name: "System Admin",
      passwordHash,
      role: "ADMIN",
      isActive: true
    },
    create: {
      email: adminEmail,
      name: "System Admin",
      passwordHash,
      role: "ADMIN",
      isActive: true
    }
  });

  console.log(`Seeded admin user: ${adminEmail}`);

  for (const department of departments) {
    await prisma.department.upsert({
      where: {
        name: department.name
      },
      update: {
        description: department.description
      },
      create: department
    });
  }

  console.log(`Seeded ${departments.length} departments`);

  const adminUser = await prisma.user.findUniqueOrThrow({ where: { email: adminEmail } });
  const engineeringDept = await prisma.department.findUniqueOrThrow({ where: { name: "Engineering" } });
  const marketingDept = await prisma.department.findUniqueOrThrow({ where: { name: "Marketing" } });
  const salesDept = await prisma.department.findUniqueOrThrow({ where: { name: "Sales" } });

  const subscriptions = [
    {
      name: "GitHub Enterprise",
      vendor: "GitHub",
      description: "Source control and CI/CD platform for the engineering team.",
      status: "ACTIVE" as const,
      billingCycle: "YEARLY" as const,
      amount: 2400.00,
      currency: "INR",
      startDate: new Date("2025-01-01"),
      renewalDate: new Date("2026-01-01"),
      expiresAt: new Date("2026-01-01"),
      userId: adminUser.id,
      departmentIds: [engineeringDept.id],
    },
    {
      name: "Figma Professional",
      vendor: "Figma",
      description: "Collaborative design and prototyping tool.",
      status: "ACTIVE" as const,
      billingCycle: "MONTHLY" as const,
      amount: 45.00,
      currency: "INR",
      startDate: new Date("2025-03-01"),
      renewalDate: new Date("2026-06-01"),
      expiresAt: null,
      userId: adminUser.id,
      departmentIds: [marketingDept.id],
    },
    {
      name: "Salesforce CRM",
      vendor: "Salesforce",
      description: "Customer relationship management and sales pipeline platform.",
      status: "ACTIVE" as const,
      billingCycle: "YEARLY" as const,
      amount: 5000.00,
      currency: "INR",
      startDate: new Date("2025-01-15"),
      renewalDate: new Date("2026-01-15"),
      expiresAt: new Date("2026-01-15"),
      userId: adminUser.id,
      departmentIds: [salesDept.id],
    },
    {
      name: "Vercel Pro",
      vendor: "Vercel",
      description: "Frontend cloud platform for deploying web applications.",
      status: "TRIAL" as const,
      billingCycle: "MONTHLY" as const,
      amount: 20.00,
      currency: "INR",
      startDate: new Date("2026-04-01"),
      renewalDate: new Date("2026-06-01"),
      expiresAt: new Date("2026-06-01"),
      userId: adminUser.id,
      departmentIds: [engineeringDept.id],
    },
  ];

  for (const { departmentIds, ...sub } of subscriptions) {
    await prisma.subscription.upsert({
      where: { subscriptions_name_vendor_unique: { name: sub.name, vendor: sub.vendor } },
      update: {},
      create: {
        ...sub,
        departments: {
          create: departmentIds.map((departmentId) => ({ departmentId })),
        },
      },
    });
  }

  console.log(`Seeded ${subscriptions.length} subscriptions`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });