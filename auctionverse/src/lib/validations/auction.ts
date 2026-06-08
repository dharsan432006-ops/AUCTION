import { z } from "zod";

export const placeBidSchema = z.object({
  auctionId: z.string(),
  playerId: z.string(),
  amount: z.number().min(100000),
  teamId: z.string(),
  teamName: z.string(),
});

export const sellPlayerSchema = z.object({
  auctionId: z.string(),
  playerId: z.string(),
  teamId: z.string(),
  amount: z.number(),
});

export const unsoldPlayerSchema = z.object({
  auctionId: z.string(),
  playerId: z.string(),
});

export const nextPlayerSchema = z.object({
  auctionId: z.string(),
});

export type PlaceBidInput = z.infer<typeof placeBidSchema>;
export type SellPlayerInput = z.infer<typeof sellPlayerSchema>;
export type UnsoldPlayerInput = z.infer<typeof unsoldPlayerSchema>;
