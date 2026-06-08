import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ roomCode: string }> }
) {
  try {
    const { roomCode } = await params;
    const room = await prisma.auctionRoom.findUnique({
      where: { code: roomCode.toUpperCase() },
      include: {
        simulations: {
          include: {
            teams: true,
            matches: {
              include: { homeTeam: true, awayTeam: true },
              orderBy: { matchNumber: "asc" },
            },
            points: {
              include: { team: true },
              orderBy: { points: "desc" },
            },
            awards: { include: { team: true } },
          },
          orderBy: { createdAt: "desc" },
          take: 1,
        },
      },
    });

    if (!room || room.simulations.length === 0) {
      return NextResponse.json({ error: "No simulation found" }, { status: 404 });
    }

    return NextResponse.json(room.simulations[0]);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
