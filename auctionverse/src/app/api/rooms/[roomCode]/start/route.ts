import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/supabase/auth-helpers";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ roomCode: string }> }
) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { roomCode } = await params;
    const room = await prisma.auctionRoom.findUnique({
      where: { code: roomCode.toUpperCase() },
      include: { participants: true },
    });

    if (!room) {
      return NextResponse.json({ error: "Room not found" }, { status: 404 });
    }

    const host = room.participants.find((p) => p.isHost && p.userId === user.id);
    if (!host) {
      return NextResponse.json({ error: "Only the host can start the auction" }, { status: 403 });
    }

    const claimedTeams = room.participants.filter((p) => p.teamId);
    if (claimedTeams.length < 2) {
      return NextResponse.json({ error: "At least 2 teams must claim a squad" }, { status: 400 });
    }

    const players = await prisma.player.findMany({
      where: { isActive: true },
      orderBy: { basePrice: "desc" },
    });

    const auction = await prisma.auction.create({
      data: {
        roomId: room.id,
        status: "active",
        players: {
          create: players.map((p, idx) => ({
            playerId: p.id,
            basePrice: p.basePrice,
            order: idx + 1,
          })),
        },
      },
      include: { players: { include: { player: true } } },
    });

    await prisma.auctionRoom.update({
      where: { id: room.id },
      data: { status: "auction" },
    });

    if (auction.players.length > 0) {
      const firstPlayer = auction.players[0];
      await prisma.auction.update({
        where: { id: auction.id },
        data: {
          currentPlayerId: firstPlayer.playerId,
          currentBid: firstPlayer.basePrice,
          timerEndsAt: new Date(Date.now() + room.timerSeconds * 1000),
        },
      });
    }

    return NextResponse.json(auction, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
