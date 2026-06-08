import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/supabase/auth-helpers";
import { ratingEngine } from "@/lib/engine/rating-engine";

export async function POST() {
  try {
    const user = await getAuthenticatedUser();
    if (!user || !user.isAdmin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const players = await prisma.player.findMany({
      where: { isActive: true },
      include: { careerStats: true },
    });

    let updated = 0;

    for (const player of players) {
      const stats = player.careerStats;
      if (!stats) continue;

      const battingRating = ratingEngine.calculateBattingRating({
        runs: stats.runs,
        average: stats.average,
        strikeRate: stats.strikeRate,
        boundaryPercent: stats.fours > 0 ? (stats.fours * 4 / stats.runs) * 100 : 0,
        dotBallPercent: 0,
        recentForm: stats.average,
        venuePerformance: 50,
        phasePerformance: 50,
        matchups: 50,
        knockoutForm: 50,
        chasingForm: 50,
      });

      const bowlingRating = ratingEngine.calculateBowlingRating({
        wickets: stats.wickets,
        economy: stats.economy,
        bowlingAverage: stats.bowlingAverage,
        bowlingStrikeRate: stats.bowlingStrikeRate,
        dotBallPercent: 0,
        boundaryConcessionPercent: 0,
        phasePerformance: 50,
        venuePerformance: 50,
        recentForm: 50,
      });

      const fieldingRating = ratingEngine.calculateFieldingRating({
        catches: stats.catches,
        stumpings: stats.stumpings,
        runOuts: 0,
        inningsPlayed: stats.innings,
      });

      const overallRating = ratingEngine.calculateOverallRating(
        battingRating,
        bowlingRating,
        fieldingRating,
        player.role
      );

      await prisma.playerCareerStats.update({
        where: { id: stats.id },
        data: {
          battingRating: Math.round(battingRating * 100) / 100,
          bowlingRating: Math.round(bowlingRating * 100) / 100,
          fieldingRating: Math.round(fieldingRating * 100) / 100,
          overallRating: Math.round(overallRating * 100) / 100,
        },
      });

      updated++;
    }

    return NextResponse.json({ success: true, updated });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
