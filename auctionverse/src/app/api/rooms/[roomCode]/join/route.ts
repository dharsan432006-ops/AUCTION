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
      include: { _count: { select: { participants: true } } },
    });

    if (!room) {
      return NextResponse.json({ error: "Room not found" }, { status: 404 });
    }

    if (room.status !== "waiting") {
      return NextResponse.json({ error: "Room is no longer accepting participants" }, { status: 400 });
    }

    if (room._count.participants >= room.maxTeams) {
      return NextResponse.json({ error: "Room is full" }, { status: 400 });
    }

    const existing = await prisma.roomParticipant.findUnique({
      where: { roomId_userId: { roomId: room.id, userId: user.id } },
    });

    if (existing) {
      return NextResponse.json(existing);
    }

    const participant = await prisma.roomParticipant.create({
      data: {
        roomId: room.id,
        userId: user.id,
      },
      include: { user: { select: { id: true, name: true, avatarUrl: true } } },
    });

    return NextResponse.json(participant, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
