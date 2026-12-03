import type { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { computePrice, computePriceTnd } from "../lib/pricing";
import { daysFromNow, seedAllContent } from "./seed-content";

/**
 * Demo data: the whole database is emptied, then refilled with the site contents, demo
 * accounts (admin, client, three other clients), bookings, a wishlist, a tailor-made
 * request and contact messages. Only in demo mode: prisma/seed.ts refuses otherwise.
 */

let prisma: PrismaClient;

async function reset() {
  // Children first.
  await prisma.payment.deleteMany();
  await prisma.bookingOption.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.wishlist.deleteMany();
  await prisma.tourImage.deleteMany();
  await prisma.tourDay.deleteMany();
  await prisma.tour.deleteMany();
  await prisma.experience.deleteMany();
  await prisma.article.deleteMany();
  await prisma.customRequest.deleteMany();
  await prisma.contactMessage.deleteMany();
  await prisma.backupCode.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.user.deleteMany();
}

async function seedUsers() {
  const [adminHash, clientHash, otherHash] = await Promise.all([
    bcrypt.hash("Admin1234!", 10),
    bcrypt.hash("Client1234!", 10),
    bcrypt.hash("Voyage8888!", 10),
  ]);

  const admin = await prisma.user.create({
    data: { email: "admin@jasminsecret.tn", passwordHash: adminHash, name: "Yasmine Dhaou", role: "ADMIN", preferredLocale: "fr", emailVerified: new Date() },
  });
  const client = await prisma.user.create({
    data: {
      email: "client@demo.cn",
      passwordHash: clientHash,
      emailVerified: new Date(),
      name: "张伟",
      phone: "+86 138 0000 8888",
      wechatId: "zhangwei_travel",
      preferredLocale: "zh",
    },
  });
  const others = await Promise.all(
    [
      { email: "li.na@example.cn", name: "李娜" },
      { email: "chen.hao@example.cn", name: "陈浩" },
      { email: "wang.fang@example.cn", name: "王芳" },
    ].map((u) => prisma.user.create({ data: { ...u, passwordHash: otherHash, preferredLocale: "zh", emailVerified: new Date() } })),
  );
  return { admin, client, others };
}

type DemoBooking = {
  userKey: "client" | 0 | 1 | 2;
  slug: string;
  createdDaysAgo: number;
  departInDays: number;
  travelers: number;
  status: "PENDING" | "CONFIRMED" | "CANCELLED";
  guide?: boolean;
  singles?: number;
  transfer?: boolean;
  cuisine?: boolean;
  method?: "WECHAT" | "ALIPAY" | "UNIONPAY" | "CARD";
};

const DEMO_BOOKINGS: DemoBooking[] = [
  { userKey: "client", slug: "ksour-et-etoiles-du-sud", createdDaysAgo: 20, departInDays: 75, travelers: 2, status: "CONFIRMED", guide: true, transfer: true, method: "WECHAT" },
  { userKey: "client", slug: "djerba-secrete", createdDaysAgo: 3, departInDays: 22, travelers: 2, status: "CONFIRMED", cuisine: true, method: "ALIPAY" },
  { userKey: "client", slug: "oasis-de-montagne", createdDaysAgo: 1, departInDays: 120, travelers: 3, status: "PENDING", guide: true },
  { userKey: 0, slug: "sahara-prive-douz", createdDaysAgo: 160, departInDays: -120, travelers: 4, status: "CONFIRMED", guide: true, cuisine: true, method: "ALIPAY" },
  { userKey: 0, slug: "grand-sud-absolu", createdDaysAgo: 130, departInDays: -60, travelers: 2, status: "CONFIRMED", guide: true, singles: 1, transfer: true, method: "UNIONPAY" },
  { userKey: 1, slug: "ksour-et-etoiles-du-sud", createdDaysAgo: 100, departInDays: -30, travelers: 6, status: "CONFIRMED", guide: true, cuisine: true, transfer: true, method: "WECHAT" },
  { userKey: 1, slug: "tunisie-romaine-et-kairouan", createdDaysAgo: 75, departInDays: 10, travelers: 2, status: "CANCELLED" },
  { userKey: 2, slug: "sahara-prive-douz", createdDaysAgo: 45, departInDays: 50, travelers: 2, status: "CONFIRMED", singles: 0, method: "CARD" },
  { userKey: 2, slug: "oasis-de-montagne", createdDaysAgo: 30, departInDays: 90, travelers: 1, status: "PENDING", singles: 1 },
  { userKey: 0, slug: "grand-sud-absolu", createdDaysAgo: 10, departInDays: 140, travelers: 3, status: "CONFIRMED", guide: true, transfer: true, method: "WECHAT" },
];

async function seedBookings(users: Awaited<ReturnType<typeof seedUsers>>) {
  const tours = await prisma.tour.findMany({ select: { id: true, slug: true, priceEur: true, singleSupplementEur: true, priceTnd: true, singleSupplementTnd: true, durationDays: true } });
  const bySlug = new Map(tours.map((t) => [t.slug, t]));
  const codes = ["8KQ2MA", "W3RT8N", "P8XH2C", "D8MZ6Q", "T6Y8RB", "H8NC2V", "G2W8XL", "Q8RT6M", "M6PZ8D", "S8VN2K"];

  for (const [i, b] of DEMO_BOOKINGS.entries()) {
    const tour = bySlug.get(b.slug);
    if (!tour) throw new Error(`Unknown tour ${b.slug}`);
    const user = b.userKey === "client" ? users.client : users.others[b.userKey];
    const choices = {
      durationDays: tour.durationDays,
      travelers: b.travelers,
      mandarinGuide: Boolean(b.guide),
      singleRooms: b.singles ?? 0,
      airportTransfer: Boolean(b.transfer),
      chineseCuisine: Boolean(b.cuisine),
    };
    const price = computePrice({ ...choices, priceEur: tour.priceEur, singleSupplementEur: tour.singleSupplementEur });
    const tnd = computePriceTnd({ ...choices, priceTnd: tour.priceTnd, singleSupplementTnd: tour.singleSupplementTnd });
    const createdAt = daysFromNow(-b.createdDaysAgo);
    const paid = b.status === "CONFIRMED";

    await prisma.booking.create({
      data: {
        reference: `JS-${createdAt.getUTCFullYear()}-${codes[i]}`,
        userId: user.id,
        tourId: tour.id,
        startDate: daysFromNow(b.departInDays),
        travelers: b.travelers,
        status: b.status,
        baseEur: price.baseEur,
        optionsEur: price.optionsEur,
        totalEur: price.totalEur,
        baseTnd: tnd.baseTnd,
        optionsTnd: tnd.optionsTnd,
        totalTnd: tnd.totalTnd,
        createdAt,
        options: {
          create: price.lines.map((l, j) => ({
            code: l.code,
            quantity: l.quantity,
            unitEur: l.unitEur,
            totalEur: l.totalEur,
            unitTnd: tnd.lines[j].unitTnd,
            totalTnd: tnd.lines[j].totalTnd,
          })),
        },
        payment: {
          create: {
            amountEur: price.totalEur,
            amountTnd: tnd.totalTnd,
            provider: paid ? "SIMULATED" : null,
            method: paid ? b.method : null,
            status: paid ? "SUCCEEDED" : b.status === "CANCELLED" ? "FAILED" : "PENDING",
            transactionId: paid ? `SIM-${codes[i]}` : null,
            paidAt: paid ? new Date(createdAt.getTime() + 10 * 60_000) : null,
            createdAt,
          },
        },
      },
    });
  }

  // Wishlist for the demo client.
  for (const slug of ["sahara-prive-douz", "grand-sud-absolu"]) {
    const tour = bySlug.get(slug);
    if (tour) await prisma.wishlist.create({ data: { userId: users.client.id, tourId: tour.id } });
  }
}

async function seedRequests(clientId: string) {
  await prisma.customRequest.create({
    data: {
      userId: clientId,
      name: "张伟",
      email: "client@demo.cn",
      wechatId: "zhangwei_travel",
      startDate: daysFromNow(150),
      endDate: daysFromNow(160),
      adults: 2,
      children: 1,
      interests: "desert,family,photography",
      budget: "b3",
      guideLanguage: "zh",
      message: "希望安排一晚沙漠营地，孩子 8 岁。",
      locale: "zh",
      status: "HANDLED",
      reply: "您好！我们为您准备了 10 天的家庭行程，包含杜兹一晚私人营地。详细方案已发送至您的邮箱。",
      repliedAt: daysFromNow(-2),
      createdAt: daysFromNow(-5),
    },
  });
  await prisma.customRequest.create({
    data: {
      name: "Sophie Laurent",
      email: "sophie.laurent@example.fr",
      flexibleDates: true,
      adults: 4,
      children: 0,
      interests: "history,gastronomy",
      budget: "b2",
      guideLanguage: "fr",
      message: "Voyage entre amies, plutôt au printemps.",
      locale: "fr",
      createdAt: daysFromNow(-1),
    },
  });
  await prisma.contactMessage.create({
    data: {
      name: "刘洋",
      email: "liu.yang@example.cn",
      wechatId: "liuyang88",
      subject: "签证问题",
      message: "请问持中国护照去突尼斯需要提前办理签证吗？",
      locale: "zh",
      createdAt: daysFromNow(-1),
    },
  });
  await prisma.contactMessage.create({
    data: {
      name: "Marc Dubois",
      email: "marc.dubois@example.fr",
      subject: "Groupe de 10 personnes",
      message: "Bonjour, organisez-vous des voyages pour un groupe de dix personnes en mars ?",
      locale: "fr",
      status: "HANDLED",
      reply: "Bonjour, oui, jusqu’à douze voyageurs. Nous vous envoyons une proposition.",
      repliedAt: daysFromNow(-3),
      createdAt: daysFromNow(-4),
    },
  });
}

export async function seedDemo(client: PrismaClient) {
  prisma = client;
  await reset();
  await seedAllContent(prisma);
  const users = await seedUsers();
  await seedBookings(users);
  await seedRequests(users.client.id);
}
