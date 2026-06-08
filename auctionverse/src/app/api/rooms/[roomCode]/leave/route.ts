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
    });

    if (!room) {
      return NextResponse.json({ error: "Room not found" }, { status: 404 });
    }

    await prisma.roomParticipant.deleteMany({
      where: { roomId: room.id, userId: user.id },
    });

    const remaining = await prisma.roomParticipant.count({
      where: { roomId: room.id },
    });

    if (remaining === 0) {
      await prisma.auctionRoom.delete({ where: { id: room.id } });
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
