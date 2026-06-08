import { NextResponse } from "next/server";
import { auctionEngine } from "@/lib/engine/auction-engine";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ auctionId: string }> }
) {
  try {
    const { auctionId } = await params;
    const stats = await auctionEngine.getAuctionStats(auctionId);
    return NextResponse.json(stats);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
