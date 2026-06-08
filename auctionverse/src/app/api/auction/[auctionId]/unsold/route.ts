import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/supabase/auth-helpers";
import { auctionEngine } from "@/lib/engine/auction-engine";
import { unsoldPlayerSchema } from "@/lib/validations/auction";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ auctionId: string }> }
) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { auctionId } = await params;
    const body = await request.json();
    const validated = unsoldPlayerSchema.parse({ ...body, auctionId });

    const result = await auctionEngine.markUnsold(validated);
    return NextResponse.json(result);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
