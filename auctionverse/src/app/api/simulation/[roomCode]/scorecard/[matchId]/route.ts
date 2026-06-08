import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ roomCode: string; matchId: string }> }
) {
  try {
    const { matchId } = await params;

    const match = await prisma.simulatedMatch.findUnique({
      where: { id: matchId },
      include: {
        homeTeam: true,
        awayTeam: true,
        innings: {
          include: {
            deliveries: {
              orderBy: [{ over: "asc" }, { ball: "asc" }],
            },
          },
        },
        mom: true,
      },
    });

    if (!match) {
      return NextResponse.json({ error: "Match not found" }, { status: 404 });
    }

    return NextResponse.json(match);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
