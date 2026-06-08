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
    const body = await request.json();
    const { teamId, teamName } = body;

    const room = await prisma.auctionRoom.findUnique({
      where: { code: roomCode.toUpperCase() },
    });

    if (!room) {
      return NextResponse.json({ error: "Room not found" }, { status: 404 });
    }

    const existing = await prisma.roomParticipant.findFirst({
      where: { roomId: room.id, teamName },
    });

    if (existing) {
      return NextResponse.json({ error: "Team already claimed" }, { status: 409 });
    }

    const participant = await prisma.roomParticipant.update({
      where: { roomId_userId: { roomId: room.id, userId: user.id } },
      data: { teamId, teamName },
    });

    return NextResponse.json(participant);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
