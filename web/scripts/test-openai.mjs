import "dotenv/config";
import OpenAI from "openai";

if (!process.env.OPENAI_API_KEY) {
  console.error("Chybí OPENAI_API_KEY v souboru .env.");
  process.exit(1);
}

const openai = new OpenAI();

try {
  const response = await openai.responses.create({
    model: "gpt-4.1-mini",
    input: "Odpověz pouze: API funguje.",
  });

  console.log(response.output_text);
} catch (error) {
  const status = typeof error?.status === "number" ? ` (HTTP ${error.status})` : "";
  const code = typeof error?.code === "string" ? ` Kód: ${error.code}.` : "";
  console.error(`Test OpenAI API se nezdařil${status}.${code}`);
  process.exit(1);
}
