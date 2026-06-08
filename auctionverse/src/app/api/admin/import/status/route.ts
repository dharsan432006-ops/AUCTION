import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/supabase/auth-helpers";

export async function GET() {
  try {
    const user = await getAuthenticatedUser();
    if (!user || !user.isAdmin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const imports = await prisma.historicalImport.findMany({
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    return NextResponse.json(imports);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
