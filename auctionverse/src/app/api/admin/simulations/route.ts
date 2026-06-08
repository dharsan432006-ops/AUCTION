import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/supabase/auth-helpers";

export async function GET() {
  try {
    const user = await getAuthenticatedUser();
    if (!user || !user.isAdmin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const simulations = await prisma.tournamentSimulation.findMany({
      include: { _count: { select: { teams: true, matches: true } } },
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    return NextResponse.json(simulations);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
