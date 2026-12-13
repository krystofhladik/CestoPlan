import OpenAI from "openai";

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

const planSchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    title: { type: "string" },
    summary: { type: "string" },
    estimatedTotalCostCzk: { type: "number" },
    budgetNote: { type: "string" },
    days: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          dayNumber: { type: "integer" },
          date: { type: "string" },
          title: { type: "string" },
          activities: {
            type: "array",
            items: {
              type: "object",
              additionalProperties: false,
              properties: {
                startTime: { type: "string" },
                endTime: { type: "string" },
                title: { type: "string" },
                description: { type: "string" },
                placeName: { type: "string" },
                estimatedCostCzk: { type: "number" },
              },
              required: ["startTime", "endTime", "title", "description", "placeName", "estimatedCostCzk"],
            },
          },
        },
        required: ["dayNumber", "date", "title", "activities"],
      },
    },
  },
  required: ["title", "summary", "estimatedTotalCostCzk", "budgetNote", "days"],
} as const;

export async function POST(request: Request) {
  let input: unknown;
  try {
    input = await request.json();
  } catch {
    return Response.json({ error: "Požadavek nemá platný JSON formát." }, { status: 400 });
  }

  if (!input || typeof input !== "object") {
    return Response.json({ error: "Zadané údaje nejsou platné." }, { status: 400 });
  }

  const data = input as Record<string, unknown>;
  const destination = typeof data.destination === "string" ? data.destination : "";
  const startDate = typeof data.startDate === "string" ? data.startDate : "";
  const people = Number(data.people);
  const days = Number(data.days);
  const budget = Number(data.budget);
  const tripType = typeof data.tripType === "string" ? data.tripType : "";
  const mood = typeof data.mood === "string" ? data.mood : "";

  if (
    !destinations[destination] ||
    !/^\d{4}-\d{2}-\d{2}$/.test(startDate) ||
    Number.isNaN(Date.parse(startDate)) ||
    !Number.isInteger(people) ||
    people < 1 ||
    people > 5 ||
    !tripLengths.includes(days) ||
    !Number.isFinite(budget) ||
    budget < 0 ||
    budget > 10_000_000 ||
    !tripTypes.includes(tripType) ||
    !tripMoods.includes(mood)
  ) {
    return Response.json({ error: "Zkontrolujte zadané údaje a zkuste to znovu." }, { status: 400 });
  }

  if (!process.env.OPENAI_API_KEY) {
    return Response.json({ error: "Na serveru chybí nastavení OpenAI API klíče." }, { status: 503 });
  }

  try {
    const openai = new OpenAI({ timeout: 60_000, maxRetries: 0 });
    const response = await openai.responses.create({
      model: "gpt-4.1-mini",
      store: false,
      max_output_tokens: 6000,
      instructions:
        "Jsi český cestovní plánovač. Vytvoř praktický itinerář v češtině podle zadaných údajů. " +
        "Rozlož aktivity do všech zadaných dnů v přiměřeném tempu. U každé aktivity uveď realistický čas, název, krátký popis, místo a odhad nákladů v Kč. " +
        "Rozpočet je celkový pro všechny cestující; ber jej v úvahu a případné omezení vysvětli v budgetNote. " +
        "Ceny a časy ber jako orientační odhady, netvrď, že znáš aktuální otevírací dobu nebo dostupnost. Nezahrnuj cestu do destinace ani ubytování do odhadovaného součtu, protože pro ně formulář nemá samostatné údaje.",
      input: JSON.stringify({
        destination,
        country: destinations[destination],
        startDate,
        numberOfDays: days,
        travelers: people === 5 ? "5 a více" : people,
        totalBudgetCzk: budget,
        tripType,
        preferredMood: mood,
      }),
      text: {
        format: {
          type: "json_schema",
          name: "travel_itinerary",
          strict: true,
          schema: planSchema,
        },
      },
    });

    if (response.status !== "completed" || !response.output_text) {
      return Response.json({ error: "OpenAI nedokončilo vytvoření plánu. Zkuste to prosím znovu." }, { status: 502 });
    }

    const plan = JSON.parse(response.output_text) as {
      days: Array<{ dayNumber: number; date: string; activities: unknown[] }>;
    };
    if (plan.days.length !== days || plan.days.some((day, index) => day.dayNumber !== index + 1 || day.activities.length === 0)) {
      return Response.json({ error: "Vytvořený plán nemá očekávanou strukturu. Zkuste to prosím znovu." }, { status: 502 });
    }

    return Response.json({ plan });
  } catch (error) {
    const apiError = error as { status?: number; code?: string };
    if (apiError.code === "credit_balance_exhausted") {
      return Response.json({ error: "Na OpenAI API účtu nejsou dostupné kredity. Doplňte kredity a zkuste plán vytvořit znovu." }, { status: 402 });
    }
    if (apiError.status === 429) {
      return Response.json({ error: "OpenAI API je právě omezené. Zkuste to prosím za chvíli." }, { status: 429 });
    }
    if (apiError.status === 401) {
      return Response.json({ error: "OpenAI API klíč není platný. Zkontrolujte nastavení na serveru." }, { status: 503 });
    }
    return Response.json({ error: "Plán se nepodařilo vytvořit. Zkuste to prosím znovu." }, { status: 502 });
  }
}


