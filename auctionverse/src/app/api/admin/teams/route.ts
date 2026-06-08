import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/supabase/auth-helpers";

export async function GET() {
  try {
    const user = await getAuthenticatedUser();
    if (!user || !user.isAdmin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const franchises = await prisma.franchise.findMany({
      include: { league: true },
      orderBy: { name: "asc" },
    });

    return NextResponse.json(franchises);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
