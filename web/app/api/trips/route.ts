import { prisma } from "@/lib/prisma";
import { syncAuthProfile } from "@/lib/auth-profile";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const destinations: Record<string, string> = {
  Porto: "Portugalsko",
  Lisabon: "Portugalsko",
  Faro: "Portugalsko",
  Dolomity: "Itálie",
  Mallorca: "Španělsko",
};
const tripLengths = [2, 3, 4, 5, 7, 14];
const tripTypes = ["Moře", "Hory", "Město"];
const tripMoods = ["Relax", "Dobrodružství", "Poznávání"];

type ActivityInput = {
  startTime: string;
  endTime: string;
  title: string;
  description: string;
  placeName: string;
  estimatedCostCzk: number;
};
type DayInput = {
  dayNumber: number;
  title: string;
  activities: ActivityInput[];
};
type PlanInput = {
  title: string;
  summary: string;
  estimatedTotalCostCzk: number;
  budgetNote: string;
  days: DayInput[];
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isText(value: unknown, maxLength: number): value is string {
  return typeof value === "string" && value.trim().length > 0 && value.length <= maxLength;
}

function parseDate(value: unknown) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const parsed = new Date(value + "T00:00:00.000Z");
  return Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value ? null : parsed;
}

function addDays(date: Date, count: number) {
  const result = new Date(date);
  result.setUTCDate(result.getUTCDate() + count);
  return result;
}

function parseTime(value: string) {
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) return null;
  return new Date("1970-01-01T" + value + ":00.000Z");
}

function validatePlan(value: unknown, expectedDays: number): PlanInput | null {
  if (!isRecord(value) || !isText(value.title, 120) || !isText(value.summary, 5000) ||
      !isText(value.budgetNote, 2000) || !Number.isFinite(value.estimatedTotalCostCzk) ||
      Number(value.estimatedTotalCostCzk) < 0 || !Array.isArray(value.days) ||
      value.days.length !== expectedDays) {
    return null;
  }

  const days: DayInput[] = [];
  for (let index = 0; index < value.days.length; index += 1) {
    const day = value.days[index];
    if (!isRecord(day) || day.dayNumber !== index + 1 || !isText(day.title, 150) ||
        !Array.isArray(day.activities) || day.activities.length === 0 || day.activities.length > 10) {
      return null;
    }

    const activities: ActivityInput[] = [];
    for (const activity of day.activities) {
      if (!isRecord(activity) || !isText(activity.startTime, 5) || !isText(activity.endTime, 5) ||
          !isText(activity.title, 150) || typeof activity.description !== "string" ||
          activity.description.length > 5000 || !isText(activity.placeName, 150) ||
          !Number.isFinite(activity.estimatedCostCzk) || Number(activity.estimatedCostCzk) < 0) {
        return null;
      }
      const startTime = parseTime(activity.startTime);
      const endTime = parseTime(activity.endTime);
      if (!startTime || !endTime || endTime <= startTime) return null;
      activities.push({
        startTime: activity.startTime,
        endTime: activity.endTime,
        title: activity.title.trim(),
        description: activity.description.trim(),
        placeName: activity.placeName.trim(),
        estimatedCostCzk: Number(activity.estimatedCostCzk),
      });
    }
    days.push({ dayNumber: day.dayNumber, title: day.title.trim(), activities });
  }

  return {
    title: value.title.trim(),
    summary: value.summary.trim(),
    budgetNote: value.budgetNote.trim(),
    estimatedTotalCostCzk: Number(value.estimatedTotalCostCzk),
    days,
  };
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Požadavek nemá platný JSON formát." }, { status: 400 });
  }
  if (!isRecord(body)) {
    return Response.json({ error: "Zadané údaje nejsou platné." }, { status: 400 });
  }

  const destination = typeof body.destination === "string" ? body.destination : "";
  const startDate = parseDate(body.startDate);
  const travelersCount = Number(body.people);
  const dayCount = Number(body.days);
  const budget = Number(body.budget);
  const tripType = typeof body.tripType === "string" ? body.tripType : "";
  const mood = typeof body.mood === "string" ? body.mood : "";
  const plan = validatePlan(body.plan, dayCount);

  if (
    !destinations[destination] ||
    !startDate ||
    !Number.isInteger(travelersCount) ||
    travelersCount < 1 ||
    travelersCount > 5 ||
    !tripLengths.includes(dayCount) ||
    !Number.isFinite(budget) ||
    budget < 0 ||
    budget > 10_000_000 ||
    !tripTypes.includes(tripType) ||
    !tripMoods.includes(mood) ||
    !plan
  ) {
    return Response.json({ error: "Plán nebo údaje cesty nejsou platné." }, { status: 400 });
  }

  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user?.email) {
      return Response.json({ error: "Pro uložení plánu se nejdřív přihlaste." }, { status: 401 });
    }

    const profile = await syncAuthProfile(
      data.user.id,
      data.user.email,
      data.user.user_metadata.name ?? data.user.email.split("@")[0],
    );

    const trip = await prisma.trip.create({
      data: {
        userId: profile.id,
        name: plan.title,
        destination,
        country: destinations[destination],
        startDate,
        endDate: addDays(startDate, dayCount - 1),
        travelersCount,
        budget,
        currencyCode: "CZK",
        travelStyle: tripType,
        wishes: plan.summary,
        notes: "Orientační náklady na program: " + plan.estimatedTotalCostCzk + " Kč. " + plan.budgetNote,
        days: {
          create: plan.days.map((day) => ({
            dayNumber: day.dayNumber,
            dayDate: addDays(startDate, day.dayNumber - 1),
            title: day.title,
            activities: {
              create: day.activities.map((activity, index) => ({
                title: activity.title,
                description: activity.description,
                placeName: activity.placeName,
                startTime: parseTime(activity.startTime),
                endTime: parseTime(activity.endTime),
                estimatedCost: activity.estimatedCostCzk,
                sortOrder: index,
              })),
            },
          })),
        },
      },
      select: { id: true, name: true, destination: true },
    });

    return Response.json({ trip }, { status: 201 });
  } catch {
    return Response.json({ error: "Plán se nepodařilo uložit. Zkuste to prosím znovu." }, { status: 500 });
  }
}


export async function GET() {
  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user?.email) {
      return Response.json({ error: "Pro zobrazení cest se přihlaste." }, { status: 401 });
    }

    const profile = await syncAuthProfile(
      data.user.id,
      data.user.email,
      data.user.user_metadata.name ?? data.user.email.split("@")[0],
    );
    const trips = await prisma.trip.findMany({
      where: { userId: profile.id },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        destination: true,
        country: true,
        startDate: true,
        endDate: true,
        travelersCount: true,
        budget: true,
        currencyCode: true,
        wishes: true,
        notes: true,
        days: {
          orderBy: { dayNumber: "asc" },
          select: {
            dayNumber: true,
            dayDate: true,
            title: true,
            activities: {
              orderBy: { sortOrder: "asc" },
              select: {
                title: true,
                description: true,
                placeName: true,
                startTime: true,
                endTime: true,
                estimatedCost: true,
              },
            },
          },
        },
      },
    });

    return Response.json({
      trips: trips.map((trip) => ({
        ...trip,
        startDate: trip.startDate.toISOString().slice(0, 10),
        endDate: trip.endDate.toISOString().slice(0, 10),
        budget: trip.budget === null ? null : Number(trip.budget),
        days: trip.days.map((day) => ({
          ...day,
          dayDate: day.dayDate.toISOString().slice(0, 10),
          activities: day.activities.map((activity) => ({
            ...activity,
            startTime: activity.startTime?.toISOString().slice(11, 16) ?? null,
            endTime: activity.endTime?.toISOString().slice(11, 16) ?? null,
            estimatedCost: activity.estimatedCost === null ? null : Number(activity.estimatedCost),
          })),
        })),
      })),
    });
  } catch {
    return Response.json({ error: "Cesty se nepodařilo načíst. Zkuste to prosím znovu." }, { status: 500 });
  }
}

