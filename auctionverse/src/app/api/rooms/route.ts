import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createRoomSchema } from "@/lib/validations/room";
import { generateRoomCode } from "@/lib/utils";
import { getAuthenticatedUser } from "@/lib/supabase/auth-helpers";
import { resolveGuestUser } from "@/lib/supabase/guest-auth";

export async function POST(request: Request) {
  try {
    let user = await getAuthenticatedUser();

    if (!user) {
      const guestId = request.headers.get("x-guest-id");
      if (guestId) {
        user = await resolveGuestUser(guestId);
      }
    }

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const validated = createRoomSchema.parse(body);

    let code = generateRoomCode();
    let existing = await prisma.auctionRoom.findUnique({ where: { code } });
    while (existing) {
      code = generateRoomCode();
      existing = await prisma.auctionRoom.findUnique({ where: { code } });
    }

    const [room] = await prisma.$transaction([
      prisma.auctionRoom.create({
        data: {
          code,
          name: validated.name,
          description: validated.description,
          isPrivate: validated.isPrivate,
          password: validated.isPrivate ? validated.password : null,
          maxTeams: validated.maxTeams,
          purse: validated.purse,
          squadSize: validated.squadSize,
          overseasLimit: validated.overseasLimit,
          bidIncrement: validated.bidIncrement,
          timerSeconds: validated.timerSeconds,
          hasUnsoldRound: validated.hasUnsoldRound,
          acceleratedRound: validated.acceleratedRound,
          lateJoin: validated.lateJoin,
          mode: validated.mode,
          createdById: user.id,
          participants: {
            create: { userId: user.id, isHost: true },
          },
        },
      }),
    ]);

    return NextResponse.json(room, { status: 201 });
  } catch (error: any) {
    if (error.name === "ZodError") {
      return NextResponse.json({ error: "Validation failed", details: error.errors }, { status: 400 });
    }
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const mode = searchParams.get("mode");

    const where: any = { isPrivate: false };
    if (status) where.status = status;
    if (mode) where.mode = mode;

    const rooms = await prisma.auctionRoom.findMany({
      where,
      select: {
        id: true,
        code: true,
        name: true,
        description: true,
        isPrivate: true,
        status: true,
        mode: true,
        createdAt: true,
        createdBy: { select: { id: true, name: true } },
        _count: { select: { participants: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    return NextResponse.json(rooms, {
      headers: {
        "Cache-Control": "public, s-maxage=10, stale-while-revalidate=59",
      },
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
