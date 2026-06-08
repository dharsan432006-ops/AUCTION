interface BattingStats {
  runs: number;
  average: number;
  strikeRate: number;
  boundaryPercent: number;
  dotBallPercent: number;
  recentForm: number;
  venuePerformance: number;
  phasePerformance: number;
  matchups: number;
  knockoutForm: number;
  chasingForm: number;
}

interface BowlingStats {
  wickets: number;
  economy: number;
  bowlingAverage: number;
  bowlingStrikeRate: number;
  dotBallPercent: number;
  boundaryConcessionPercent: number;
  phasePerformance: number;
  venuePerformance: number;
  recentForm: number;
}

interface FieldingStats {
  catches: number;
  stumpings: number;
  runOuts: number;
  inningsPlayed: number;
}

export class PlayerRatingEngine {
  calculateBattingRating(stats: Partial<BattingStats>): number {
    const weights = {
      runs: 15,
      average: 20,
      strikeRate: 20,
      boundaryPercent: 10,
      dotBallPercent: -5,
      recentForm: 15,
      venuePerformance: 5,
      phasePerformance: 5,
      matchups: 5,
      knockoutForm: 5,
      chasingForm: 5,
    };

    const normalized = this.normalizeBattingStats(stats);
    let rating = 0;

    for (const [key, weight] of Object.entries(weights)) {
      rating += (normalized[key as keyof typeof normalized] || 0) * weight;
    }

    return Math.max(0, Math.min(100, rating));
  }

  calculateBowlingRating(stats: Partial<BowlingStats>): number {
    const weights = {
      wickets: 20,
      economy: 20,
      bowlingAverage: 15,
      bowlingStrikeRate: 15,
      dotBallPercent: 10,
      boundaryConcessionPercent: -5,
      phasePerformance: 10,
      venuePerformance: 5,
      recentForm: 10,
    };

    const normalized = this.normalizeBowlingStats(stats);
    let rating = 0;

    for (const [key, weight] of Object.entries(weights)) {
      rating += (normalized[key as keyof typeof normalized] || 0) * weight;
    }

    return Math.max(0, Math.min(100, rating));
  }

  calculateFieldingRating(stats: FieldingStats): number {
    if (stats.inningsPlayed === 0) return 50;

    const dismissalsPerInnings =
      (stats.catches + stats.stumpings + stats.runOuts) / stats.inningsPlayed;
    const rating = (dismissalsPerInnings / 0.5) * 100;

    return Math.max(0, Math.min(100, rating));
  }

  calculateOverallRating(
    battingRating: number,
    bowlingRating: number,
    fieldingRating: number,
    role: string
  ): number {
    switch (role.toLowerCase()) {
      case "batsman":
        return battingRating * 0.6 + bowlingRating * 0.1 + fieldingRating * 0.3;
      case "bowler":
        return battingRating * 0.1 + bowlingRating * 0.7 + fieldingRating * 0.2;
      case "all-rounder":
        return battingRating * 0.4 + bowlingRating * 0.4 + fieldingRating * 0.2;
      case "wicketkeeper":
        return battingRating * 0.5 + bowlingRating * 0.1 + fieldingRating * 0.4;
      default:
        return battingRating * 0.4 + bowlingRating * 0.3 + fieldingRating * 0.3;
    }
  }

  private normalizeBattingStats(stats: Partial<BattingStats>): Record<string, number> {
    return {
      runs: this.normalize(stats.runs || 0, 0, 1000, 100),
      average: this.normalize(stats.average || 0, 0, 100, 100),
      strikeRate: this.normalize(stats.strikeRate || 0, 50, 200, 100),
      boundaryPercent: this.normalize(stats.boundaryPercent || 0, 0, 50, 100),
      dotBallPercent: this.normalize(Math.abs(stats.dotBallPercent || 0), 0, 50, 100),
      recentForm: this.normalize(stats.recentForm || 0, 0, 100, 100),
      venuePerformance: this.normalize(stats.venuePerformance || 0, 0, 100, 100),
      phasePerformance: this.normalize(stats.phasePerformance || 0, 0, 100, 100),
      matchups: this.normalize(stats.matchups || 0, 0, 100, 100),
      knockoutForm: this.normalize(stats.knockoutForm || 0, 0, 100, 100),
      chasingForm: this.normalize(stats.chasingForm || 0, 0, 100, 100),
    };
  }

  private normalizeBowlingStats(stats: Partial<BowlingStats>): Record<string, number> {
    return {
      wickets: this.normalize(stats.wickets || 0, 0, 50, 100),
      economy: this.normalizeInverse(stats.economy || 0, 4, 12, 100),
      bowlingAverage: this.normalizeInverse(stats.bowlingAverage || 0, 10, 60, 100),
      bowlingStrikeRate: this.normalizeInverse(stats.bowlingStrikeRate || 0, 10, 40, 100),
      dotBallPercent: this.normalize(stats.dotBallPercent || 0, 0, 60, 100),
      boundaryConcessionPercent: this.normalize(Math.abs(stats.boundaryConcessionPercent || 0), 0, 30, 100),
      phasePerformance: this.normalize(stats.phasePerformance || 0, 0, 100, 100),
      venuePerformance: this.normalize(stats.venuePerformance || 0, 0, 100, 100),
      recentForm: this.normalize(stats.recentForm || 0, 0, 100, 100),
    };
  }

  private normalize(value: number, min: number, max: number, scale: number): number {
    if (value <= min) return 0;
    if (value >= max) return scale;
    return ((value - min) / (max - min)) * scale;
  }

  private normalizeInverse(value: number, min: number, max: number, scale: number): number {
    if (value <= min) return scale;
    if (value >= max) return 0;
    return ((max - value) / (max - min)) * scale;
  }
}

export const ratingEngine = new PlayerRatingEngine();
