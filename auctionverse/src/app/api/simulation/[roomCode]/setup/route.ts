import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/supabase/auth-helpers";
import { simulationSetupSchema } from "@/lib/validations/simulation";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ roomCode: string }> }
) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { roomCode } = await params;
    const body = await request.json();
    const validated = simulationSetupSchema.parse(body);

    const room = await prisma.auctionRoom.findUnique({
      where: { code: roomCode.toUpperCase() },
      include: {
        participants: {
          where: { teamId: { not: null } },
        },
        auctions: {
          include: {
            players: { where: { status: "sold", soldToId: { not: null } } },
          },
          orderBy: { createdAt: "desc" },
          take: 1,
        },
      },
    });

    if (!room) {
      return NextResponse.json({ error: "Room not found" }, { status: 404 });
    }

    const franchises = await prisma.franchise.findMany({
      where: {
        shortName: { in: room.participants.map((p) => p.teamName!).filter(Boolean) },
      },
    });

    const simulation = await prisma.tournamentSimulation.create({
      data: {
        roomId: room.id,
        name: validated.name,
        format: validated.format,
        hasPlayoffs: validated.hasPlayoffs,
        impactPlayer: validated.impactPlayer,
        homeAdvantage: validated.homeAdvantage,
        momentum: validated.momentum,
        simulationDepth: validated.simulationDepth,
        teams: {
          create: franchises.map((f) => ({
            franchiseId: f.id,
            name: f.name,
            shortName: f.shortName,
            color: f.color,
            logoUrl: f.logoUrl,
            purse: room.purse,
          })),
        },
      },
      include: { teams: true },
    });

    return NextResponse.json(simulation, { status: 201 });
  } catch (error: any) {
    if (error.name === "ZodError") {
      return NextResponse.json({ error: "Validation failed", details: error.errors }, { status: 400 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
