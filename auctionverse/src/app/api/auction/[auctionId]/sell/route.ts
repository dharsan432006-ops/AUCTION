import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/supabase/auth-helpers";
import { auctionEngine } from "@/lib/engine/auction-engine";
import { sellPlayerSchema } from "@/lib/validations/auction";
import { getIO } from "@/lib/socket/server";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ auctionId: string }> }
) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { auctionId } = await params;
    const body = await request.json();
    const validated = sellPlayerSchema.parse({ ...body, auctionId });

    const result = await auctionEngine.sellPlayer(validated);

    const auction = await prisma.auction.findUnique({
      where: { id: auctionId },
      select: { roomId: true },
    });

    if (auction) {
      const room = await prisma.auctionRoom.findUnique({
        where: { id: auction.roomId },
        select: { code: true },
      });
      if (room) {
        const io = getIO();
        io?.to(room.code).emit("player:sold", {
          roomCode: room.code,
          playerId: validated.playerId,
          teamId: validated.teamId,
          amount: validated.amount,
        });
      }
    }

    return NextResponse.json(result);
  } catch (error: any) {
    if (error.name === "ZodError") {
      return NextResponse.json({ error: "Validation failed", details: error.errors }, { status: 400 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
