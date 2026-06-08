import { z } from "zod";

export const createRoomSchema = z.object({
  name: z.string().min(3, "Room name must be at least 3 characters").max(50),
  description: z.string().max(200).optional(),
  isPrivate: z.boolean().default(false),
  password: z.string().optional(),
  maxTeams: z.number().min(2).max(12).default(10),
  purse: z.number().min(10000000).max(200000000).default(90000000),
  squadSize: z.number().min(11).max(25).default(18),
  overseasLimit: z.number().min(0).max(11).default(4),
  bidIncrement: z.number().min(100000).max(5000000).default(500000),
  timerSeconds: z.number().min(5).max(120).default(30),
  hasUnsoldRound: z.boolean().default(true),
  acceleratedRound: z.boolean().default(false),
  lateJoin: z.boolean().default(false),
  mode: z.enum(["ipl-2026", "legends-upgraded", "legends", "mega"]).default("ipl-2026"),
});

export const joinRoomSchema = z.object({
  roomCode: z.string().length(6),
  password: z.string().optional(),
});

export const chatMessageSchema = z.object({
  message: z.string().min(1).max(500),
});

export const claimTeamSchema = z.object({
  teamId: z.string(),
});

export type CreateRoomInput = z.infer<typeof createRoomSchema>;
export type JoinRoomInput = z.infer<typeof joinRoomSchema>;
export type ChatMessageInput = z.infer<typeof chatMessageSchema>;
export type ClaimTeamInput = z.infer<typeof claimTeamSchema>;
