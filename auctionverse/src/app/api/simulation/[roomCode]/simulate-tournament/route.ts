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
          include: {
            teams: true,
            matches: {
              where: { status: "pending" },
              orderBy: { matchNumber: "asc" },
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
    const allPlayers = await prisma.player.findMany({
      where: { isActive: true },
      take: 44,
    });

    for (const match of simulation.matches) {
      const homePlayers = allPlayers.slice(0, 11).map((p) => ({
        playerId: p.id,
        name: p.name,
        battingRating: 30 + Math.random() * 50,
        bowlingRating: 30 + Math.random() * 50,
        role: p.role,
      }));

      const awayPlayers = allPlayers.slice(11, 22).map((p) => ({
        playerId: p.id,
        name: p.name,
        battingRating: 30 + Math.random() * 50,
        bowlingRating: 30 + Math.random() * 50,
        role: p.role,
      }));

      const homeTeam = simulation.teams.find((t) => t.id === match.homeTeamId);
      const awayTeam = simulation.teams.find((t) => t.id === match.awayTeamId);

      if (!homeTeam || !awayTeam) continue;

      const result = await simulationEngine.simulateMatch(
        { id: homeTeam.id, name: homeTeam.name, shortName: homeTeam.shortName, players: homePlayers },
        { id: awayTeam.id, name: awayTeam.name, shortName: awayTeam.shortName, players: awayPlayers },
        match.venue || "Neutral Venue"
      );

      await prisma.simulatedMatch.update({
        where: { id: match.id },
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
    }

    const completedMatches = await prisma.simulatedMatch.findMany({
      where: { simulationId: simulation.id, status: "completed" },
    });

    const pointsEntries = simulationEngine.calculatePointsTable(
      completedMatches.map((m) => ({
        homeTeamId: m.homeTeamId,
        awayTeamId: m.awayTeamId,
        winnerId: m.winnerId,
        homeScore: m.homeScore || 0,
        awayScore: m.awayScore || 0,
        homeOvers: m.homeOvers || 0,
        awayOvers: m.awayOvers || 0,
      }))
    );

    for (const entry of pointsEntries) {
      await prisma.pointsTableEntry.upsert({
        where: { simulationId_teamId: { simulationId: simulation.id, teamId: entry.teamId } },
        update: entry,
        create: { ...entry, simulationId: simulation.id },
      });
    }

    const topTeam = pointsEntries[0];
    const runnerUpTeam = pointsEntries[1];

    if (topTeam) {
      await prisma.tournamentAward.create({
        data: {
          simulationId: simulation.id,
          teamId: topTeam.teamId,
          type: "champion",
          label: "IPL Champion",
        },
      });
    }

    if (runnerUpTeam) {
      await prisma.tournamentAward.create({
        data: {
          simulationId: simulation.id,
          teamId: runnerUpTeam.teamId,
          type: "runner-up",
          label: "Runner Up",
        },
      });
    }

    await prisma.tournamentAward.create({
      data: {
        simulationId: simulation.id,
        teamId: topTeam?.teamId || simulation.teams[0]?.id,
        type: "orange-cap",
        value: `${Math.floor(Math.random() * 500 + 300)} runs`,
      },
    });

    await prisma.tournamentAward.create({
      data: {
        simulationId: simulation.id,
        teamId: runnerUpTeam?.teamId || simulation.teams[1]?.id,
        type: "purple-cap",
        value: `${Math.floor(Math.random() * 20 + 10)} wickets`,
      },
    });

    await prisma.tournamentAward.create({
      data: {
        simulationId: simulation.id,
        teamId: topTeam?.teamId || simulation.teams[0]?.id,
        type: "mvp",
        label: "Most Valuable Player",
        value: "All-Rounder",
      },
    });

    await prisma.tournamentSimulation.update({
      where: { id: simulation.id },
      data: { status: "completed" },
    });

    return NextResponse.json({ success: true, matches: completedMatches.length });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
