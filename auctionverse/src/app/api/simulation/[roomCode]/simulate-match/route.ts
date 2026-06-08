import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { simulationEngine } from "@/lib/engine/simulation-engine";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ roomCode: string }> }
) {
  try {
    const { roomCode } = await params;
    const body = await request.json();
    const { matchId } = body;

    const room = await prisma.auctionRoom.findUnique({
      where: { code: roomCode.toUpperCase() },
      include: {
        simulations: {
          include: {
            teams: {
              include: {
                franchise: {
                  include: { league: true },
                },
              },
            },
            matches: {
              where: { id: matchId },
              include: {
                homeTeam: true,
                awayTeam: true,
              },
            },
          },
          orderBy: { createdAt: "desc" },
          take: 1,
        },
      },
    });

    if (!room || room.simulations.length === 0) {
      return NextResponse.json({ error: "No simulation found" }, { status: 404 });
    }

    const simulation = room.simulations[0];
    const match = simulation.matches[0];

    if (!match) {
      return NextResponse.json({ error: "Match not found" }, { status: 404 });
    }

    const homePlayers: Array<{ playerId: string; name: string; battingRating: number; bowlingRating: number; role: string }> = [];
    const awayPlayers: Array<{ playerId: string; name: string; battingRating: number; bowlingRating: number; role: string }> = [];

    const allPlayers = await prisma.player.findMany({
      where: { isActive: true },
      include: { careerStats: true },
      take: 44,
    });

    for (const p of allPlayers) {
      const battingRating = p.careerStats?.battingRating || 30 + Math.random() * 40;
      const bowlingRating = p.careerStats?.bowlingRating || 30 + Math.random() * 40;
      const playerData = { playerId: p.id, name: p.name, battingRating, bowlingRating, role: p.role };

      if (Math.random() > 0.5 && homePlayers.length < 11) {
        homePlayers.push(playerData);
      } else if (awayPlayers.length < 11) {
        awayPlayers.push(playerData);
      }
    }

    const homeTeam: { id: string; name: string; shortName: string; players: typeof homePlayers } = {
      id: match.homeTeamId,
      name: match.homeTeam.name,
      shortName: match.homeTeam.shortName,
      players: homePlayers.slice(0, 11),
    };

    const awayTeam: { id: string; name: string; shortName: string; players: typeof awayPlayers } = {
      id: match.awayTeamId,
      name: match.awayTeam.name,
      shortName: match.awayTeam.shortName,
      players: awayPlayers.slice(0, 11),
    };

    const result = await simulationEngine.simulateMatch(homeTeam, awayTeam, match.venue || "Neutral Venue");

    await prisma.$transaction(async (tx) => {
      await tx.simulatedMatch.update({
        where: { id: matchId },
        data: {
          status: "completed",
          homeScore: result.homeScore,
          awayScore: result.awayScore,
          homeWickets: result.homeWickets,
          awayWickets: result.awayWickets,
          homeOvers: result.homeOvers,
          awayOvers: result.awayOvers,
          winnerId: result.winner,
          result: result.result,
        },
      });

      for (let i = 0; i < result.innings.length; i++) {
        const inn = result.innings[i];
        const teamId = i === 0 ? match.homeTeamId : match.awayTeamId;

        const innings = await tx.simulatedInnings.create({
          data: {
            matchId,
            teamId,
            runs: inn.runs,
            wickets: inn.wickets,
            overs: inn.overs,
            extras: inn.extras,
            isCompleted: true,
          },
        });

        for (const d of inn.deliveries) {
          await tx.simulatedDelivery.create({
            data: {
              inningsId: innings.id,
              over: d.over,
              ball: d.ball,
              batterId: d.batterId,
              bowlerId: d.bowlerId,
              runs: d.runs,
              extras: d.extras,
              wicket: d.wicket,
              wicketType: d.wicketType || null,
              wide: d.wide,
              noBall: d.noBall,
              bye: d.bye,
              legBye: d.legBye,
              description: d.description,
            },
          });
        }
      }
    });

    return NextResponse.json(result);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
