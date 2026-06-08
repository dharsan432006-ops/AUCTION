interface TeamComposition {
  players: Array<{
    role: string;
    battingRating: number;
    bowlingRating: number;
    fieldingRating: number;
    overallRating: number;
    nationality: string;
    battingOrder?: number;
  }>;
}

export class TeamStrengthEngine {
  calculateTopOrderStrength(team: TeamComposition): number {
    const topOrder = team.players.filter((p) =>
      ["batsman", "all-rounder"].includes(p.role.toLowerCase())
    ).slice(0, 3);
    if (topOrder.length === 0) return 0;
    const avg =
      topOrder.reduce((sum, p) => sum + p.battingRating, 0) / topOrder.length;
    return Math.round(avg);
  }

  calculateMiddleOrderStrength(team: TeamComposition): number {
    const middleOrder = team.players.filter((p) =>
      ["batsman", "all-rounder", "wicketkeeper"].includes(p.role.toLowerCase())
    ).slice(3, 7);
    if (middleOrder.length === 0) return 0;
    const avg =
      middleOrder.reduce((sum, p) => sum + p.battingRating, 0) /
      middleOrder.length;
    return Math.round(avg);
  }

  calculateFinisherStrength(team: TeamComposition): number {
    const finishers = team.players.filter(
      (p) =>
        p.role.toLowerCase() === "all-rounder" ||
        (p.battingRating > 60 && p.bowlingRating > 40)
    ).slice(-4);
    if (finishers.length === 0) return 0;
    const avg =
      finishers.reduce((sum, p) => sum + p.battingRating * 0.6 + p.bowlingRating * 0.4, 0) /
      finishers.length;
    return Math.round(avg);
  }

  calculateSpinStrength(team: TeamComposition): number {
    const spinners = team.players.filter(
      (p) => p.bowlingRating > 50 && p.role.toLowerCase() !== "pace-bowler"
    );
    if (spinners.length === 0) return 30;
    const avg =
      spinners.reduce((sum, p) => sum + p.bowlingRating, 0) / spinners.length;
    return Math.round(avg);
  }

  calculatePaceStrength(team: TeamComposition): number {
    const pacers = team.players.filter(
      (p) => p.bowlingRating > 50
    );
    if (pacers.length === 0) return 30;
    const avg =
      pacers.reduce((sum, p) => sum + p.bowlingRating, 0) / pacers.length;
    return Math.round(avg);
  }

  calculatePowerplayBowling(team: TeamComposition): number {
    const pacers = team.players
      .filter((p) => p.bowlingRating > 55)
      .slice(0, 2);
    if (pacers.length === 0) return 30;
    const avg = pacers.reduce((sum, p) => sum + p.bowlingRating, 0) / pacers.length;
    return Math.round(avg * 0.85);
  }

  calculateDeathBowling(team: TeamComposition): number {
    const deathBowlers = team.players
      .filter((p) => p.bowlingRating > 60)
      .slice(0, 2);
    if (deathBowlers.length === 0) return 30;
    const avg =
      deathBowlers.reduce((sum, p) => sum + p.bowlingRating, 0) /
      deathBowlers.length;
    return Math.round(avg * 0.9);
  }

  calculateOverseasBalance(team: TeamComposition): number {
    const overseas = team.players.filter((p) => p.nationality !== "India");
    if (overseas.length === 0) return 50;
    const count = overseas.length;
    if (count >= 3 && count <= 5) return 90;
    if (count === 2 || count === 6) return 70;
    return 50;
  }

  calculateVenueSuitability(
    team: TeamComposition,
    venue: string
  ): number {
    const allRounders = team.players.filter(
      (p) => p.role.toLowerCase() === "all-rounder"
    ).length;
    const pacers = team.players.filter((p) => p.bowlingRating > 60).length;

    if (venue?.toLowerCase().includes("mumbai") || venue?.toLowerCase().includes("wankhede")) {
      const score =
        (pacers >= 4 ? 80 : 50) + (allRounders >= 3 ? 85 : 55);
      return Math.round(score / 2);
    }
    if (venue?.toLowerCase().includes("chennai") || venue?.toLowerCase().includes("chepauk")) {
      const spinners = team.players.filter(
        (p) => p.bowlingRating > 50 && p.role.toLowerCase() !== "pace-bowler"
      ).length;
      const score =
        (spinners >= 3 ? 85 : 50) + (allRounders >= 2 ? 75 : 55);
      return Math.round(score / 2);
    }

    return 65;
  }

  calculateOverallTeamStrength(team: TeamComposition): {
    topOrder: number;
    middleOrder: number;
    finisher: number;
    spin: number;
    pace: number;
    powerplayBowling: number;
    deathBowling: number;
    overseasBalance: number;
    overall: number;
  } {
    const topOrder = this.calculateTopOrderStrength(team);
    const middleOrder = this.calculateMiddleOrderStrength(team);
    const finisher = this.calculateFinisherStrength(team);
    const spin = this.calculateSpinStrength(team);
    const pace = this.calculatePaceStrength(team);
    const powerplayBowling = this.calculatePowerplayBowling(team);
    const deathBowling = this.calculateDeathBowling(team);
    const overseasBalance = this.calculateOverseasBalance(team);

    const overall = Math.round(
      topOrder * 0.15 +
        middleOrder * 0.15 +
        finisher * 0.15 +
        spin * 0.1 +
        pace * 0.1 +
        powerplayBowling * 0.1 +
        deathBowling * 0.15 +
        overseasBalance * 0.1
    );

    return {
      topOrder,
      middleOrder,
      finisher,
      spin,
      pace,
      powerplayBowling,
      deathBowling,
      overseasBalance,
      overall,
    };
  }
}

export const teamStrengthEngine = new TeamStrengthEngine();
