import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ auctionId: string }> }
) {
  try {
    const { auctionId } = await params;

    const auction = await prisma.auction.findUnique({
      where: { id: auctionId },
      include: {
        players: {
          include: { player: true },
          orderBy: { order: "asc" },
        },
        bids: {
          orderBy: { createdAt: "desc" },
          take: 50,
        },
        events: {
          orderBy: { createdAt: "desc" },
          take: 100,
        },
        room: {
          select: {
            id: true,
            code: true,
            purse: true,
            squadSize: true,
            overseasLimit: true,
            bidIncrement: true,
            timerSeconds: true,
            participants: {
              include: { user: { select: { id: true, name: true } } },
            },
          },
        },
      },
    });

    if (!auction) {
      return NextResponse.json({ error: "Auction not found" }, { status: 404 });
    }

    return NextResponse.json(auction);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
