import { prisma } from "@/lib/prisma";
import { calculateEconomy, calculateStrikeRate } from "@/lib/utils";

interface BallOutcome {
  runs: number;
  extras: number;
  wicket: boolean;
  wicketType?: string;
  wide: boolean;
  noBall: boolean;
  bye: boolean;
  legBye: boolean;
  description: string;
}

interface PlayerInMatch {
  playerId: string;
  name: string;
  battingRating: number;
  bowlingRating: number;
  role: string;
}

interface TeamInMatch {
  id: string;
  name: string;
  shortName: string;
  players: PlayerInMatch[];
}

interface MatchContext {
  venue: string;
  phase: "powerplay" | "middle" | "death";
  requiredRate: number;
  pressure: number;
  momentum: number;
}

export class SimulationEngine {
  private phases = ["powerplay", "middle", "death"] as const;

  private getPhase(over: number): MatchContext["phase"] {
    if (over < 6) return "powerplay";
    if (over < 16) return "middle";
    return "death";
  }

  private getPressure(runsNeeded: number, ballsLeft: number): number {
    if (ballsLeft === 0) return 100;
    const requiredRate = (runsNeeded / ballsLeft) * 6;
    if (requiredRate > 12) return 95;
    if (requiredRate > 10) return 85;
    if (requiredRate > 8) return 70;
    if (requiredRate > 6) return 50;
    return 30;
  }

  private getRequiredRate(runsNeeded: number, ballsLeft: number): number {
    if (ballsLeft === 0) return 99;
    return (runsNeeded / ballsLeft) * 6;
  }

  private simulateBall(
    batter: PlayerInMatch,
    bowler: PlayerInMatch,
    context: MatchContext,
    randomness: number
  ): BallOutcome {
    const battingSkill = batter.battingRating / 100;
    const bowlingSkill = bowler.bowlingRating / 100;
    const phaseModifier =
      context.phase === "powerplay" ? 1.1 : context.phase === "death" ? 1.15 : 1.0;
    const pressureModifier = 1 - context.pressure / 200;

    const effectiveBatting = battingSkill * phaseModifier * (1 + randomness * 0.3);
    const effectiveBowling = bowlingSkill * (1 + (1 - randomness) * 0.3) * pressureModifier;

    const outcomeRoll = Math.random();
    const weightedSkill = effectiveBatting - effectiveBowling * 0.6;

    if (weightedSkill > 0.3) {
      if (outcomeRoll < 0.02) return { runs: 0, extras: 0, wicket: true, wicketType: "bowled", wide: false, noBall: false, bye: false, legBye: false, description: "Bowled!" };
      if (outcomeRoll < 0.05) return { runs: 0, extras: 0, wicket: true, wicketType: "caught", wide: false, noBall: false, bye: false, legBye: false, description: "Caught!" };
      if (outcomeRoll < 0.08) return { runs: 0, extras: 0, wicket: true, wicketType: "lbw", wide: false, noBall: false, bye: false, legBye: false, description: "LBW!" };
      if (outcomeRoll < 0.12) return { runs: 0, extras: 1, wicket: false, wide: true, noBall: false, bye: false, legBye: false, description: "Wide ball" };
      if (outcomeRoll < 0.18) return { runs: 0, extras: 0, wicket: false, wide: false, noBall: false, bye: false, legBye: false, description: "Dot ball" };
      if (outcomeRoll < 0.35) return { runs: 1, extras: 0, wicket: false, wide: false, noBall: false, bye: false, legBye: false, description: "1 run" };
      if (outcomeRoll < 0.42) return { runs: 2, extras: 0, wicket: false, wide: false, noBall: false, bye: false, legBye: false, description: "2 runs" };
      if (outcomeRoll < 0.45) return { runs: 3, extras: 0, wicket: false, wide: false, noBall: false, bye: false, legBye: false, description: "3 runs" };
      if (outcomeRoll < 0.62) return { runs: 4, extras: 0, wicket: false, wide: false, noBall: false, bye: false, legBye: false, description: "FOUR!" };
      if (outcomeRoll < 0.7) return { runs: 6, extras: 0, wicket: false, wide: false, noBall: false, bye: false, legBye: false, description: "SIX!" };
      return { runs: 1, extras: 0, wicket: false, wide: false, noBall: false, bye: false, legBye: false, description: "1 run" };
    }

    if (outcomeRoll < 0.04) return { runs: 0, extras: 0, wicket: true, wicketType: "bowled", wide: false, noBall: false, bye: false, legBye: false, description: "Bowled!" };
    if (outcomeRoll < 0.09) return { runs: 0, extras: 0, wicket: true, wicketType: "caught", wide: false, noBall: false, bye: false, legBye: false, description: "Caught!" };
    if (outcomeRoll < 0.12) return { runs: 0, extras: 0, wicket: true, wicketType: "lbw", wide: false, noBall: false, bye: false, legBye: false, description: "LBW!" };
    if (outcomeRoll < 0.18) return { runs: 0, extras: 1, wicket: false, wide: true, noBall: false, bye: false, legBye: false, description: "Wide ball" };
    if (outcomeRoll < 0.35) return { runs: 0, extras: 0, wicket: false, wide: false, noBall: false, bye: false, legBye: false, description: "Dot ball" };
    if (outcomeRoll < 0.55) return { runs: 1, extras: 0, wicket: false, wide: false, noBall: false, bye: false, legBye: false, description: "1 run" };
    if (outcomeRoll < 0.65) return { runs: 2, extras: 0, wicket: false, wide: false, noBall: false, bye: false, legBye: false, description: "2 runs" };
    if (outcomeRoll < 0.78) return { runs: 4, extras: 0, wicket: false, wide: false, noBall: false, bye: false, legBye: false, description: "FOUR!" };
    if (outcomeRoll < 0.85) return { runs: 6, extras: 0, wicket: false, wide: false, noBall: false, bye: false, legBye: false, description: "SIX!" };
    return { runs: 1, extras: 0, wicket: false, wide: false, noBall: false, bye: false, legBye: false, description: "1 run" };
  }

  async simulateInnings(
    battingTeam: TeamInMatch,
    bowlingTeam: TeamInMatch,
    maxOvers: number,
    venue: string
  ) {
    let runs = 0;
    let wickets = 0;
    let extras = 0;
    let balls = 0;
    const deliveries: Array<{
      over: number;
      ball: number;
      batterId: string;
      bowlerId: string;
      runs: number;
      extras: number;
      wicket: boolean;
      wicketType?: string;
      wide: boolean;
      noBall: boolean;
      bye: boolean;
      legBye: boolean;
      description: string;
    }> = [];

    const battingOrder = [...battingTeam.players].sort(
      (a, b) => (b.battingRating - a.battingRating) * (a.role === "batsman" ? 1.5 : 1)
    );
    const bowlingOrder = [...bowlingTeam.players].sort(
      (a, b) => b.bowlingRating - a.bowlingRating
    );

    let strikerIdx = 0;
    let nonStrikerIdx = 1;
    let bowlerIdx = 0;
    let currentBowlerOver = 0;
    let totalBalls = maxOvers * 6;

    for (let ball = 0; ball < totalBalls && wickets < 10; ball++) {
      const over = Math.floor(ball / 6);
      const ballInOver = ball % 6;
      const phase = this.getPhase(over);
      const pressure = this.getPressure(0, totalBalls - ball);
      const requiredRate = this.getRequiredRate(0, totalBalls - ball);

      const striker = battingOrder[strikerIdx];
      const bowler = bowlingOrder[bowlerIdx % bowlingOrder.length];

      if (!striker || !bowler) break;

      const context: MatchContext = {
        venue,
        phase,
        requiredRate,
        pressure,
        momentum: 50,
      };

      const randomness = Math.random();
      const outcome = this.simulateBall(striker, bowler, context, randomness);

      deliveries.push({
        over,
        ball: ballInOver,
        batterId: striker.playerId,
        bowlerId: bowler.playerId,
        runs: outcome.runs,
        extras: outcome.extras,
        wicket: outcome.wicket,
        wicketType: outcome.wicketType,
        wide: outcome.wide,
        noBall: outcome.noBall,
        bye: outcome.bye,
        legBye: outcome.legBye,
        description: outcome.description,
      });

      runs += outcome.runs + outcome.extras;
      extras += outcome.extras;
      balls++;

      if (outcome.wide || outcome.noBall) {
        totalBalls++;
        continue;
      }

      if (outcome.wicket) {
        wickets++;
        strikerIdx = Math.max(strikerIdx, nonStrikerIdx) + 1;
      } else if (outcome.runs % 2 === 1) {
        [strikerIdx, nonStrikerIdx] = [nonStrikerIdx, strikerIdx];
      }

      if (ballInOver === 5) {
        [strikerIdx, nonStrikerIdx] = [nonStrikerIdx, strikerIdx];
        bowlerIdx++;
        currentBowlerOver = 0;
      }

      if (strikerIdx >= battingOrder.length) break;
    }

    return {
      runs,
      wickets,
      extras,
      overs: Math.floor(balls / 6) + (balls % 6) / 10,
      balls,
      deliveries,
    };
  }

  async simulateMatch(
    homeTeam: TeamInMatch,
    awayTeam: TeamInMatch,
    venue: string,
    maxOvers: number = 20
  ) {
    const firstInnings = await this.simulateInnings(homeTeam, awayTeam, maxOvers, venue);
    const secondInnings = await this.simulateInnings(awayTeam, homeTeam, maxOvers, venue);

    let winner: string | null = null;
    let result: string;

    if (firstInnings.runs > secondInnings.runs) {
      winner = homeTeam.id;
      result = `${homeTeam.shortName} won by ${firstInnings.runs - secondInnings.runs} runs`;
    } else if (secondInnings.runs > firstInnings.runs) {
      winner = awayTeam.id;
      result = `${awayTeam.shortName} won by ${10 - secondInnings.wickets} wickets`;
    } else {
      result = "Match tied";
    }

    return {
      homeScore: firstInnings.runs,
      awayScore: secondInnings.runs,
      homeWickets: firstInnings.wickets,
      awayWickets: secondInnings.wickets,
      homeOvers: firstInnings.overs,
      awayOvers: secondInnings.overs,
      winner,
      result,
      innings: [firstInnings, secondInnings],
    };
  }

  async simulateTournament(simulationId: string) {
    const simulation = await prisma.tournamentSimulation.findUnique({
      where: { id: simulationId },
      include: {
        teams: true,
        matches: true,
      },
    });

    if (!simulation) throw new Error("Simulation not found");

    const teams = simulation.teams;
    const matches: Array<{
      homeTeamId: string;
      awayTeamId: string;
      matchNumber: number;
      venue: string;
    }> = [];

    let matchNumber = 1;

    for (let i = 0; i < teams.length; i++) {
      for (let j = i + 1; j < teams.length; j++) {
        matches.push({
          matchNumber: matchNumber++,
          homeTeamId: teams[i].id,
          awayTeamId: teams[j].id,
          venue: "Neutral Venue",
        });
        matches.push({
          matchNumber: matchNumber++,
          homeTeamId: teams[j].id,
          awayTeamId: teams[i].id,
          venue: "Neutral Venue",
        });
      }
    }

    return matches;
  }

  calculatePointsTable(matches: Array<{
    homeTeamId: string;
    awayTeamId: string;
    winnerId: string | null;
    homeScore: number;
    awayScore: number;
    homeOvers: number;
    awayOvers: number;
  }>) {
    const table = new Map<string, {
      played: number;
      won: number;
      lost: number;
      tied: number;
      points: number;
      forRuns: number;
      forOvers: number;
      againstRuns: number;
      againstOvers: number;
    }>();

    for (const match of matches) {
      for (const teamId of [match.homeTeamId, match.awayTeamId]) {
        if (!table.has(teamId)) {
          table.set(teamId, { played: 0, won: 0, lost: 0, tied: 0, points: 0, forRuns: 0, forOvers: 0, againstRuns: 0, againstOvers: 0 });
        }
      }

      const home = table.get(match.homeTeamId)!;
      const away = table.get(match.awayTeamId)!;

      home.played++;
      away.played++;
      home.forRuns += match.homeScore;
      home.forOvers += match.homeOvers;
      home.againstRuns += match.awayScore;
      home.againstOvers += match.awayOvers;
      away.forRuns += match.awayScore;
      away.forOvers += match.awayOvers;
      away.againstRuns += match.homeScore;
      away.againstOvers += match.homeOvers;

      if (match.winnerId === match.homeTeamId) {
        home.won++;
        home.points += 2;
        away.lost++;
      } else if (match.winnerId === match.awayTeamId) {
        away.won++;
        away.points += 2;
        home.lost++;
      } else {
        home.tied++;
        away.tied++;
        home.points += 1;
        away.points += 1;
      }
    }

    const entries = Array.from(table.entries()).map(([teamId, stats]) => ({
      teamId,
      ...stats,
      nrr: stats.forOvers > 0 && stats.againstOvers > 0
        ? (stats.forRuns / stats.forOvers) - (stats.againstRuns / stats.againstOvers)
        : 0,
    }));

    entries.sort((a, b) => b.points - a.points || b.nrr - a.nrr);

    return entries;
  }
}

export const simulationEngine = new SimulationEngine();
