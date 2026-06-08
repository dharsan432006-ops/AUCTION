"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Trophy, LogOut, User, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/lib/store/auth-store";

export function Navbar() {
  const router = useRouter();
  const { user, isGuest, logout } = useAuthStore();

  const handleLogout = async () => {
    const supabase = (await import("@/lib/supabase/client")).createClient();
    await supabase.auth.signOut();
    logout();
    router.push("/");
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-gray-800 bg-gray-950/90 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 text-xl font-bold text-white">
          <Trophy className="w-6 h-6 text-orange-500" />
          <span className="hidden sm:inline">AUCTIONVERSE</span>
          <span className="text-orange-500">.</span>
        </Link>

        <div className="flex items-center gap-3">
          {user && (
            <span className="text-sm text-gray-400 hidden md:block">
              {user.name}
            </span>
          )}
          {isGuest && (
            <span className="text-sm text-yellow-400">Guest</span>
          )}

          <Link href="/play/rooms">
            <Button variant="ghost" size="sm">
              <Home className="w-4 h-4 mr-1" />
              Rooms
            </Button>
          </Link>

          {user ? (
            <Button variant="ghost" size="sm" onClick={handleLogout}>
              <LogOut className="w-4 h-4 mr-1" />
              Logout
            </Button>
          ) : !isGuest ? (
            <Link href="/">
              <Button variant="primary" size="sm">
                <User className="w-4 h-4 mr-1" />
                Sign In
              </Button>
            </Link>
          ) : null}
        </div>
      </div>
    </nav>
  );
}
