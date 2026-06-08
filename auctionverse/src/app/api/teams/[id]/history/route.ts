import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const team = await prisma.franchise.findUnique({
      where: { id },
      include: {
        historicalTeams: {
          include: { season: true },
          orderBy: { season: { year: "desc" } },
        },
        tournamentTeams: {
          include: { simulation: true },
          orderBy: { simulation: { createdAt: "desc" } },
          take: 10,
        },
      },
    });

    if (!team) {
      return NextResponse.json({ error: "Team not found" }, { status: 404 });
    }

    return NextResponse.json(team);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
