import { z } from "zod";

export const simulationSetupSchema = z.object({
  name: z.string().min(1).max(100),
  format: z.enum(["ipl", "round-robin", "knockout"]).default("ipl"),
  hasPlayoffs: z.boolean().default(true),
  impactPlayer: z.boolean().default(true),
  homeAdvantage: z.boolean().default(true),
  momentum: z.boolean().default(true),
  simulationDepth: z.enum(["quick", "over-by-over", "ball-by-ball"]).default("ball-by-ball"),
});

export type SimulationSetupInput = z.infer<typeof simulationSetupSchema>;
