import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { simulationEngine } from "@/lib/engine/simulation-engine";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ roomCode: string }> }
) {
  try {
    const { roomCode } = await params;
    const room = await prisma.auctionRoom.findUnique({
      where: { code: roomCode.toUpperCase() },
      include: {
        simulations: {
          include: { teams: true },
          orderBy: { createdAt: "desc" },
          take: 1,
        },
      },
    });

    if (!room || room.simulations.length === 0) {
      return NextResponse.json({ error: "No simulation found" }, { status: 404 });
    }

    const simulation = room.simulations[0];
    const fixtures = await simulationEngine.simulateTournament(simulation.id);

    const created = await prisma.$transaction(
      fixtures.map((f) =>
        prisma.simulatedMatch.create({
          data: {
            simulationId: simulation.id,
            matchNumber: f.matchNumber,
            homeTeamId: f.homeTeamId,
            awayTeamId: f.awayTeamId,
            venue: f.venue,
          },
        })
      )
    );

    await prisma.tournamentSimulation.update({
      where: { id: simulation.id },
      data: { status: "fixtures_generated" },
    });

    return NextResponse.json({ matches: created }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
