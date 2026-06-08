"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Trophy, Users, Timer, Sparkles, ArrowRight, Gamepad2, BarChart3, Shield, Github } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { createClient } from "@/lib/supabase/client";
import { Navbar } from "@/components/layout/navbar";
import { useAuthStore } from "@/lib/store/auth-store";

export default function HomePage() {
  const router = useRouter();
  const { user, isLoading, setUser, setGuest, setLoading } = useAuthStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authMode, setAuthMode] = useState<"login" | "signup">("login");
  const [roomCode, setRoomCode] = useState("");
  const [error, setError] = useState("");

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const supabase = createClient();
    const action = authMode === "login" ? supabase.auth.signInWithPassword : supabase.auth.signUp;
    const { error: authError } = await action({ email, password });
    if (authError) setError(authError.message);
  };

  const handleGoogleAuth = async () => {
    const supabase = createClient();
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${location.origin}/api/auth/callback` },
    });
  };

  const handleGuestPlay = () => {
    const guestId = crypto.randomUUID();
    localStorage.setItem("guest_id", guestId);
    setGuest(true);
    router.push("/play/rooms");
  };

  const handleJoinRoom = (e: React.FormEvent) => {
    e.preventDefault();
    if (roomCode.trim()) {
      router.push(`/play/room/${roomCode.toUpperCase()}`);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Navbar />

      <section className="pt-32 pb-20 px-4">
        <div className="max-w-6xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-400 text-sm mb-8">
              <Sparkles className="w-4 h-4" />
              IPL Auction & Tournament Simulation
            </div>

            <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 tracking-tight">
              Build Your Squad.
              <br />
              <span className="text-orange-500">Win the IPL.</span>
            </h1>

            <p className="text-lg md:text-xl text-gray-400 max-w-2xl mx-auto mb-10">
              Experience the thrill of a real IPL auction. Bid against friends in real-time,
              build your dream squad, and simulate tournaments powered by advanced analytics.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
              {!user ? (
                <>
                  <Button variant="primary" size="lg" onClick={handleGuestPlay} className="text-lg px-8">
                    <Gamepad2 className="w-5 h-5 mr-2" />
                    Play as Guest
                  </Button>
                  <Button variant="secondary" size="lg" onClick={handleGoogleAuth} className="text-lg px-8">
                    Continue with Google
                  </Button>
                </>
              ) : (
                <Button variant="primary" size="lg" onClick={() => router.push("/play/rooms")} className="text-lg px-8">
                  Enter Auctionverse
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              )}
            </div>

            <form onSubmit={handleJoinRoom} className="max-w-md mx-auto flex gap-2">
              <Input
                placeholder="Enter Room Code (e.g. ABC123)"
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                maxLength={6}
                className="text-center uppercase tracking-widest text-lg"
              />
              <Button type="submit" variant="primary">Join</Button>
            </form>
          </motion.div>
        </div>
      </section>

      {!user && (
        <section className="pb-20 px-4">
          <div className="max-w-md mx-auto">
            <Card>
              <CardContent className="p-6">
                <form onSubmit={handleEmailAuth} className="space-y-4">
                  <div className="flex gap-2 mb-4">
                    <button
                      type="button"
                      onClick={() => setAuthMode("login")}
                      className={`flex-1 py-2 text-sm rounded-lg transition-colors ${
                        authMode === "login" ? "bg-orange-500 text-white" : "bg-gray-800 text-gray-400"
                      }`}
                    >
                      Sign In
                    </button>
                    <button
                      type="button"
                      onClick={() => setAuthMode("signup")}
                      className={`flex-1 py-2 text-sm rounded-lg transition-colors ${
                        authMode === "signup" ? "bg-orange-500 text-white" : "bg-gray-800 text-gray-400"
                      }`}
                    >
                      Sign Up
                    </button>
                  </div>
                  <Input
                    label="Email"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                  <Input
                    label="Password"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  {error && <p className="text-sm text-red-400">{error}</p>}
                  <Button type="submit" variant="primary" className="w-full">
                    {authMode === "login" ? "Sign In" : "Create Account"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </section>
      )}

      <section className="py-20 px-4 border-t border-gray-800">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { icon: Trophy, title: "Live Auction Engine", desc: "Real-time multiplayer auctions with socket.io. Bid, counter, and build your squad." },
            { icon: BarChart3, title: "Advanced Analytics", desc: "Player ratings, team strength analysis, venue intelligence, and matchup models." },
            { icon: Gamepad2, title: "Tournament Simulator", desc: "Ball-by-ball simulation with historical IPL data. Playoffs, awards, and more." },
          ].map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 + 0.3 }}
            >
              <Card className="p-6 h-full hover:border-orange-500/30 transition-colors">
                <feature.icon className="w-10 h-10 text-orange-500 mb-4" />
                <h3 className="text-lg font-semibold text-white mb-2">{feature.title}</h3>
                <p className="text-gray-400 text-sm">{feature.desc}</p>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      <footer className="py-8 px-4 border-t border-gray-800 text-center text-gray-500 text-sm">
        <p>AUCTIONVERSE &mdash; Build Your Squad. Win the IPL.</p>
      </footer>
    </div>
  );
}
