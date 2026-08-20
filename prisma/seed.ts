import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // Create mock users
  const users = await Promise.all([
    prisma.user.upsert({
      where: { phone: "9876543210" },
      update: {},
      create: {
        phone: "9876543210",
        name: "Gajendra Mishra",
        email: "gajendra@example.com",
        pan: "ABCDE1234F",
        upiId: "9876543210@growpay",
        upiPin: "1234",
        balance: 25000.5,
        nomineeName: "Sunita Mishra",
        nomineePhone: "9876543200",
        nomineeRelation: "spouse",
        isVerified: true,
        faceData: "mock-face-match",
      },
    }),
    prisma.user.upsert({
      where: { phone: "9876543211" },
      update: {},
      create: {
        phone: "9876543211",
        name: "Priya Sharma",
        email: "priya@example.com",
        pan: "FGHIJ5678K",
        upiId: "9876543211@growpay",
        upiPin: "5678",
        balance: 15000.0,
        nomineeName: "Rajesh Sharma",
        nomineePhone: "9876543201",
        nomineeRelation: "father",
        isVerified: true,
      },
    }),
    prisma.user.upsert({
      where: { phone: "9876543212" },
      update: {},
      create: {
        phone: "9876543212",
        name: "Rahul Verma",
        email: "rahul@example.com",
        pan: "KLMNO9012P",
        upiId: "9876543212@growpay",
        upiPin: "9012",
        balance: 8500.75,
        isVerified: true,
      },
    }),
    prisma.user.upsert({
      where: { phone: "9876543213" },
      update: {},
      create: {
        phone: "9876543213",
        name: "Amit Patel",
        email: "amit@example.com",
        pan: "PQRST3456U",
        upiId: "9876543213@growpay",
        upiPin: "3456",
        balance: 42000.0,
        nomineeName: "Neha Patel",
        nomineePhone: "9876543203",
        nomineeRelation: "spouse",
        isVerified: true,
      },
    }),
    prisma.user.upsert({
      where: { phone: "9876543214" },
      update: {},
      create: {
        phone: "9876543214",
        name: "Neha Singh",
        email: "neha@example.com",
        pan: "UVWXY7890Z",
        upiId: "9876543214@growpay",
        upiPin: "7890",
        balance: 3200.0,
        isVerified: true,
      },
    }),
  ]);

  console.log(`✅ Created ${users.length} users`);

  // Create billers
  const billers = await Promise.all([
    prisma.biller.upsert({
      where: { id: "biller-electricity-1" },
      update: {},
      create: {
        id: "biller-electricity-1",
        name: "Tata Power",
        category: "ELECTRICITY",
        icon: "💡",
        description: "Pay your Tata Power electricity bill",
      },
    }),
    prisma.biller.upsert({
      where: { id: "biller-electricity-2" },
      update: {},
      create: {
        id: "biller-electricity-2",
        name: "Adani Electricity",
        category: "ELECTRICITY",
        icon: "💡",
        description: "Pay your Adani Electricity bill",
      },
    }),
    prisma.biller.upsert({
      where: { id: "biller-water-1" },
      update: {},
      create: {
        id: "biller-water-1",
        name: "Delhi Jal Board",
        category: "WATER",
        icon: "💧",
        description: "Pay your water supply bill",
      },
    }),
    prisma.biller.upsert({
      where: { id: "biller-gas-1" },
      update: {},
      create: {
        id: "biller-gas-1",
        name: "Indane Gas",
        category: "GAS",
        icon: "🔥",
        description: "Book & pay for LPG cylinder",
      },
    }),
    prisma.biller.upsert({
      where: { id: "biller-gas-2" },
      update: {},
      create: {
        id: "biller-gas-2",
        name: "HP Gas",
        category: "GAS",
        icon: "🔥",
        description: "HP Gas cylinder booking & payment",
      },
    }),
    prisma.biller.upsert({
      where: { id: "biller-internet-1" },
      update: {},
      create: {
        id: "biller-internet-1",
        name: "Jio Fiber",
        category: "INTERNET",
        icon: "🌐",
        description: "Pay Jio Fiber broadband bill",
      },
    }),
    prisma.biller.upsert({
      where: { id: "biller-internet-2" },
      update: {},
      create: {
        id: "biller-internet-2",
        name: "Airtel Broadband",
        category: "INTERNET",
        icon: "🌐",
        description: "Pay Airtel broadband bill",
      },
    }),
    prisma.biller.upsert({
      where: { id: "biller-mobile-1" },
      update: {},
      create: {
        id: "biller-mobile-1",
        name: "Jio Prepaid",
        category: "MOBILE",
        icon: "📱",
        description: "Recharge your Jio mobile",
      },
    }),
    prisma.biller.upsert({
      where: { id: "biller-mobile-2" },
      update: {},
      create: {
        id: "biller-mobile-2",
        name: "Airtel Prepaid",
        category: "MOBILE",
        icon: "📱",
        description: "Recharge your Airtel mobile",
      },
    }),
    prisma.biller.upsert({
      where: { id: "biller-mobile-3" },
      update: {},
      create: {
        id: "biller-mobile-3",
        name: "Vi (Vodafone Idea)",
        category: "MOBILE",
        icon: "📱",
        description: "Recharge your Vi mobile",
      },
    }),
    prisma.biller.upsert({
      where: { id: "biller-dth-1" },
      update: {},
      create: {
        id: "biller-dth-1",
        name: "Tata Play",
        category: "DTH",
        icon: "📺",
        description: "Recharge Tata Play DTH",
      },
    }),
    prisma.biller.upsert({
      where: { id: "biller-dth-2" },
      update: {},
      create: {
        id: "biller-dth-2",
        name: "Airtel DTH",
        category: "DTH",
        icon: "📺",
        description: "Recharge Airtel DTH",
      },
    }),
    prisma.biller.upsert({
      where: { id: "biller-insurance-1" },
      update: {},
      create: {
        id: "biller-insurance-1",
        name: "LIC Premium",
        category: "INSURANCE",
        icon: "🛡️",
        description: "Pay LIC insurance premium",
      },
    }),
    prisma.biller.upsert({
      where: { id: "biller-insurance-2" },
      update: {},
      create: {
        id: "biller-insurance-2",
        name: "HDFC Life",
        category: "INSURANCE",
        icon: "🛡️",
        description: "Pay HDFC Life premium",
      },
    }),
  ]);

  console.log(`✅ Created ${billers.length} billers`);

  // Create mock transactions
  const transactions = await Promise.all([
    prisma.transaction.upsert({
      where: { referenceId: "GPMOCK001" },
      update: {},
      create: {
        senderId: users[0].id,
        receiverId: users[1].id,
        amount: 500,
        type: "SEND",
        status: "SUCCESS",
        description: "Lunch payment",
        referenceId: "GPMOCK001",
      },
    }),
    prisma.transaction.upsert({
      where: { referenceId: "GPMOCK002" },
      update: {},
      create: {
        senderId: users[1].id,
        receiverId: users[0].id,
        amount: 1200,
        type: "SEND",
        status: "SUCCESS",
        description: "Split rent",
        referenceId: "GPMOCK002",
      },
    }),
    prisma.transaction.upsert({
      where: { referenceId: "GPMOCK003" },
      update: {},
      create: {
        senderId: users[0].id,
        amount: 850,
        type: "BILL_PAYMENT",
        status: "SUCCESS",
        description: "Bill payment - Tata Power",
        referenceId: "GPMOCK003",
      },
    }),
    prisma.transaction.upsert({
      where: { referenceId: "GPMOCK004" },
      update: {},
      create: {
        senderId: users[2].id,
        receiverId: users[0].id,
        amount: 2000,
        type: "SEND",
        status: "SUCCESS",
        description: "Return borrowed amount",
        referenceId: "GPMOCK004",
      },
    }),
    prisma.transaction.upsert({
      where: { referenceId: "GPMOCK005" },
      update: {},
      create: {
        senderId: users[0].id,
        amount: 399,
        type: "BILL_PAYMENT",
        status: "SUCCESS",
        description: "Bill payment - Jio Fiber",
        referenceId: "GPMOCK005",
      },
    }),
    prisma.transaction.upsert({
      where: { referenceId: "GPMOCK006" },
      update: {},
      create: {
        senderId: users[0].id,
        receiverId: users[3].id,
        amount: 3000,
        type: "SEND",
        status: "SUCCESS",
        description: "Party contribution",
        referenceId: "GPMOCK006",
      },
    }),
    prisma.transaction.upsert({
      where: { referenceId: "GPMOCK007" },
      update: {},
      create: {
        senderId: users[3].id,
        receiverId: users[0].id,
        amount: 750,
        type: "SEND",
        status: "SUCCESS",
        description: "Coffee treat",
        referenceId: "GPMOCK007",
      },
    }),
  ]);

  console.log(`✅ Created ${transactions.length} transactions`);

  // Create mock bill payments
  const billPayments = await Promise.all([
    prisma.billPayment.upsert({
      where: { referenceId: "GPBILL001" },
      update: {},
      create: {
        userId: users[0].id,
        billerId: billers[0].id, // Tata Power
        amount: 850,
        accountNumber: "TP1234567890",
        status: "SUCCESS",
        referenceId: "GPBILL001",
      },
    }),
    prisma.billPayment.upsert({
      where: { referenceId: "GPBILL002" },
      update: {},
      create: {
        userId: users[0].id,
        billerId: billers[5].id, // Jio Fiber
        amount: 399,
        accountNumber: "JF9876543210",
        status: "SUCCESS",
        referenceId: "GPBILL002",
      },
    }),
  ]);

  console.log(`✅ Created ${billPayments.length} bill payments`);
  console.log("\n🎉 Seeding completed successfully!");
}

main()
  .catch((e) => {
    console.error("❌ Seeding failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
