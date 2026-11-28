import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { PHOTOS } from "../lib/images";
import { computePrice } from "../lib/pricing";
import { TOURS as TOURS_SUD } from "./seed-data/tours";
import { TOURS_NORD_SAHEL } from "./seed-data/tours-nord-sahel";

/**
 * Display order (sortOrder): one featured circuit per region first (North,
 * Sahel, South), then the grand tour across the three, then the rest.
 */
const ORDER = [
  "kroumirie-forets-et-neige",
  "sahel-ribats-et-rivages",
  "ksour-et-etoiles-du-sud",
  "les-trois-tunisie",
  "tunisie-romaine-du-nord",
  "oasis-de-montagne",
  "sahara-prive-douz",
  "tunisie-romaine-et-kairouan",
  "grand-sud-absolu",
  "djerba-secrete",
];
const TOURS = [...TOURS_NORD_SAHEL, ...TOURS_SUD].sort((a, b) => ORDER.indexOf(a.slug) - ORDER.indexOf(b.slug));
if (TOURS.some((t) => !ORDER.includes(t.slug))) throw new Error("Every tour needs a place in ORDER");
import { ARTICLES, EXPERIENCES, TESTIMONIALS } from "./seed-data/content";

const prisma = new PrismaClient();

const DAY = 86_400_000;
const today = new Date(Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), new Date().getUTCDate()));
const daysFromNow = (n: number) => new Date(today.getTime() + n * DAY);

async function reset() {
  // Children first.
  await prisma.payment.deleteMany();
  await prisma.bookingOption.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.wishlist.deleteMany();
  await prisma.testimonial.deleteMany();
  await prisma.tourImage.deleteMany();
  await prisma.tourDay.deleteMany();
  await prisma.tour.deleteMany();
  await prisma.experience.deleteMany();
  await prisma.article.deleteMany();
  await prisma.customRequest.deleteMany();
  await prisma.contactMessage.deleteMany();
  await prisma.user.deleteMany();
}

async function seedUsers() {
  const [adminHash, clientHash, otherHash] = await Promise.all([
    bcrypt.hash("Admin1234!", 10),
    bcrypt.hash("Client1234!", 10),
    bcrypt.hash("Voyage8888!", 10),
  ]);

  const admin = await prisma.user.create({
    data: { email: "admin@jasminsecret.tn", passwordHash: adminHash, name: "Amira Ben Salem", role: "ADMIN", preferredLocale: "fr" },
  });
  const client = await prisma.user.create({
    data: {
      email: "client@demo.cn",
      passwordHash: clientHash,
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
    ].map((u) => prisma.user.create({ data: { ...u, passwordHash: otherHash, preferredLocale: "zh" } })),
  );
  return { admin, client, others };
}

async function seedTours() {
  const created = [];
  for (const [i, t] of TOURS.entries()) {
    const hero = PHOTOS[t.hero];
    const tour = await prisma.tour.create({
      data: {
        slug: t.slug,
        titleZh: t.title.zh,
        titleFr: t.title.fr,
        titleEn: t.title.en,
        subtitleZh: t.subtitle.zh,
        subtitleFr: t.subtitle.fr,
        subtitleEn: t.subtitle.en,
        descriptionZh: t.description.zh,
        descriptionFr: t.description.fr,
        descriptionEn: t.description.en,
        includedZh: t.included.zh,
        includedFr: t.included.fr,
        includedEn: t.included.en,
        excludedZh: t.excluded.zh,
        excludedFr: t.excluded.fr,
        excludedEn: t.excluded.en,
        accommodationsZh: t.accommodations.zh,
        accommodationsFr: t.accommodations.fr,
        accommodationsEn: t.accommodations.en,
        whyLoveZh: t.whyLove.zh,
        whyLoveFr: t.whyLove.fr,
        whyLoveEn: t.whyLove.en,
        region: t.region,
        theme: t.theme,
        durationDays: t.durationDays,
        priceEur: t.priceEur,
        singleSupplementEur: t.singleSupplementEur,
        heroImage: t.hero,
        heroAlt: hero.alt.fr,
        published: true,
        featured: t.featured,
        sortOrder: i,
        days: {
          create: t.days.map((d, n) => ({
            dayNumber: n + 1,
            titleZh: d.title.zh,
            titleFr: d.title.fr,
            titleEn: d.title.en,
            descriptionZh: d.text.zh,
            descriptionFr: d.text.fr,
            descriptionEn: d.text.en,
            place: d.place,
            lat: d.lat,
            lng: d.lng,
          })),
        },
        images: {
          create: t.gallery.map((key, n) => {
            const p = PHOTOS[key];
            return {
              url: p.src,
              altZh: p.alt.zh,
              altFr: p.alt.fr,
              altEn: p.alt.en,
              credit: p.credit,
              width: p.width,
              height: p.height,
              sortOrder: n,
            };
          }),
        },
      },
    });
    if (t.days.length !== t.durationDays) {
      throw new Error(`Tour ${t.slug}: ${t.days.length} days for durationDays=${t.durationDays}`);
    }
    created.push(tour);
  }
  return created;
}

async function seedContent(tourIdBySlug: Map<string, string>) {
  for (const [i, e] of EXPERIENCES.entries()) {
    await prisma.experience.create({
      data: {
        slug: e.slug,
        titleZh: e.title.zh,
        titleFr: e.title.fr,
        titleEn: e.title.en,
        descriptionZh: e.description.zh,
        descriptionFr: e.description.fr,
        descriptionEn: e.description.en,
        placeZh: e.place.zh,
        placeFr: e.place.fr,
        placeEn: e.place.en,
        durationHours: e.durationHours,
        priceEur: e.priceEur,
        image: e.image,
        imageCredit: PHOTOS[e.image].credit,
        region: e.region,
        sortOrder: i,
      },
    });
  }

  for (const a of ARTICLES) {
    await prisma.article.create({
      data: {
        slug: a.slug,
        titleZh: a.title.zh,
        titleFr: a.title.fr,
        titleEn: a.title.en,
        excerptZh: a.excerpt.zh,
        excerptFr: a.excerpt.fr,
        excerptEn: a.excerpt.en,
        bodyZh: a.body.zh,
        bodyFr: a.body.fr,
        bodyEn: a.body.en,
        coverImage: a.cover,
        coverCredit: PHOTOS[a.cover].credit,
        author: a.author,
        publishedAt: daysFromNow(-a.daysAgo),
      },
    });
  }

  for (const [i, t] of TESTIMONIALS.entries()) {
    await prisma.testimonial.create({
      data: {
        name: t.name,
        cityZh: t.city.zh,
        cityFr: t.city.fr,
        cityEn: t.city.en,
        quoteZh: t.quote.zh,
        quoteFr: t.quote.fr,
        quoteEn: t.quote.en,
        tourId: tourIdBySlug.get(t.tourSlug) ?? null,
        sortOrder: i,
      },
    });
  }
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

async function seedBookings(users: Awaited<ReturnType<typeof seedUsers>>, tours: Awaited<ReturnType<typeof seedTours>>) {
  const bySlug = new Map(tours.map((t) => [t.slug, t]));
  const codes = ["8KQ2MA", "W3RT8N", "P8XH2C", "D8MZ6Q", "T6Y8RB", "H8NC2V", "G2W8XL", "Q8RT6M", "M6PZ8D", "S8VN2K"];

  for (const [i, b] of DEMO_BOOKINGS.entries()) {
    const tour = bySlug.get(b.slug);
    if (!tour) throw new Error(`Unknown tour ${b.slug}`);
    const user = b.userKey === "client" ? users.client : users.others[b.userKey];
    const price = computePrice({
      priceEur: tour.priceEur,
      singleSupplementEur: tour.singleSupplementEur,
      durationDays: tour.durationDays,
      travelers: b.travelers,
      mandarinGuide: Boolean(b.guide),
      singleRooms: b.singles ?? 0,
      airportTransfer: Boolean(b.transfer),
      chineseCuisine: Boolean(b.cuisine),
    });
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
        createdAt,
        options: { create: price.lines.map((l) => ({ code: l.code, quantity: l.quantity, unitEur: l.unitEur, totalEur: l.totalEur })) },
        payment: {
          create: {
            amountEur: price.totalEur,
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

async function main() {
  await reset();
  const users = await seedUsers();
  const tours = await seedTours();
  await seedContent(new Map(tours.map((t) => [t.slug, t.id])));
  await seedBookings(users, tours);
  await seedRequests(users.client.id);

  const counts = await Promise.all([
    prisma.user.count(),
    prisma.tour.count(),
    prisma.experience.count(),
    prisma.article.count(),
    prisma.testimonial.count(),
    prisma.booking.count(),
  ]);
  console.log(
    `Seed OK: ${counts[0]} users, ${counts[1]} tours, ${counts[2]} experiences, ${counts[3]} articles, ${counts[4]} testimonials, ${counts[5]} bookings`,
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
