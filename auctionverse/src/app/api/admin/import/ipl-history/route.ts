import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/supabase/auth-helpers";

export async function POST(request: Request) {
  try {
    const user = await getAuthenticatedUser();
    if (!user || !user.isAdmin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { seasonYear, data } = body;

    if (!seasonYear || !data) {
      return NextResponse.json({ error: "seasonYear and data are required" }, { status: 400 });
    }

    const importRecord = await prisma.historicalImport.create({
      data: {
        userId: user.id,
        importType: "ipl-history",
        seasonYear,
        status: "processing",
        totalRecords: data.length || 0,
        startedAt: new Date(),
      },
    });

    try {
      let season = await prisma.historicalSeason.findUnique({
        where: { year: seasonYear },
      });

      if (!season) {
        season = await prisma.historicalSeason.create({
          data: { year: seasonYear, name: `IPL ${seasonYear}` },
        });
      }

      if (data.teams) {
        for (const team of data.teams) {
          await prisma.historicalTeam.upsert({
            where: { id: team.id || `hist-${seasonYear}-${team.shortName}` },
            update: { name: team.name, shortName: team.shortName, color: team.color },
            create: {
              id: team.id || `hist-${seasonYear}-${team.shortName}`,
              seasonId: season.id,
              name: team.name,
              shortName: team.shortName,
              color: team.color,
            },
          });
        }
      }

      if (data.players) {
        for (const player of data.players) {
          await prisma.historicalPlayer.create({
            data: {
              playerId: player.playerId,
              seasonId: season.id,
              name: player.name,
              teamName: player.teamName,
              role: player.role,
              nationality: player.nationality,
              runs: player.runs || 0,
              wickets: player.wickets || 0,
              matches: player.matches || 0,
            },
          });
        }
      }

      if (data.matches) {
        for (const match of data.matches) {
          const homeTeam = await prisma.historicalTeam.findFirst({
            where: { seasonId: season.id, shortName: match.homeTeam },
          });
          const awayTeam = await prisma.historicalTeam.findFirst({
            where: { seasonId: season.id, shortName: match.awayTeam },
          });

          if (homeTeam && awayTeam) {
            await prisma.historicalMatch.create({
              data: {
                seasonId: season.id,
                matchNumber: match.matchNumber,
                date: match.date ? new Date(match.date) : null,
                venue: match.venue,
                homeTeamId: homeTeam.id,
                awayTeamId: awayTeam.id,
                winnerId: null,
                result: match.result,
                homeScore: match.homeScore,
                awayScore: match.awayScore,
                homeWickets: match.homeWickets,
                awayWickets: match.awayWickets,
                homeOvers: match.homeOvers,
                awayOvers: match.awayOvers,
                isPlayoff: match.isPlayoff || false,
                playoffRound: match.playoffRound,
              },
            });
          }
        }
      }

      await prisma.historicalImport.update({
        where: { id: importRecord.id },
        data: {
          status: "completed",
          importedRecords: (data.players?.length || 0) + (data.matches?.length || 0),
          completedAt: new Date(),
        },
      });

      return NextResponse.json({ success: true, importId: importRecord.id });
    } catch (error) {
      await prisma.historicalImport.update({
        where: { id: importRecord.id },
        data: { status: "failed", errors: error as any },
      });
      throw error;
    }
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
