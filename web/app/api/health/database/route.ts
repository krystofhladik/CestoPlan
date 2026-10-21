import { prisma } from "@/lib/prisma";


export async function GET() {
  try {
    await prisma.user.count();

    return Response.json({
      ok: true,
      database: "connected",
    });
  } catch {
    return Response.json(
      {
        ok: false,
        database: "unavailable",
      },
      { status: 503 },
    );
  }
}
