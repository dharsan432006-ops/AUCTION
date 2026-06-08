import { createServerSupabaseClient } from "./server";
import { prisma } from "@/lib/prisma";

export async function getAuthenticatedUser() {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return null;

  const dbUser = await prisma.user.upsert({
    where: { supabaseId: user.id },
    update: {
      email: user.email,
      name: user.user_metadata?.full_name || user.email?.split("@")[0] || "User",
      avatarUrl: user.user_metadata?.avatar_url,
    },
    create: {
      supabaseId: user.id,
      email: user.email,
      name: user.user_metadata?.full_name || user.email?.split("@")[0] || "User",
      avatarUrl: user.user_metadata?.avatar_url,
    },
  });

  return dbUser;
}

export async function getCurrentUser() {
  return getAuthenticatedUser();
}

export async function requireAuth() {
  const user = await getAuthenticatedUser();
  if (!user) throw new Error("Authentication required");
  return user;
}
