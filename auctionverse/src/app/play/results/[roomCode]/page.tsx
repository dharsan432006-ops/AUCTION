"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { Trophy, DollarSign, Users, BarChart3, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Navbar } from "@/components/layout/navbar";
import { formatCurrency } from "@/lib/utils";

interface AuctionResult {
  id: string;
  players: Array<{
    id: string;
    playerId: string;
    status: string;
    soldToId: string | null;
    soldPrice: number | null;
    player: { id: string; name: string; role: string; nationality: string };
  }>;
  room: {
    purse: number;
    squadSize: number;
    participants: Array<{ userId: string; teamName: string | null; teamId: string | null }>;
  };
}

export default function AuctionResultsPage() {
  const params = useParams();
  const router = useRouter();
  const roomCode = params.roomCode as string;
  const [result, setResult] = useState<AuctionResult | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchResults = useCallback(async () => {
    try {
      const roomRes = await fetch(`/api/rooms/${roomCode}`);
      if (roomRes.ok) {
        const roomData = await roomRes.json();
        const auction = roomData.auctions?.[0];
        if (auction) {
          const res = await fetch(`/api/auction/${auction.id}/stats`);
          if (res.ok) {
            setResult(auction);
          }
        }
      }
    } catch {}
    setLoading(false);
  }, [roomCode]);

  useEffect(() => {
    fetchResults();
  }, [roomCode, fetchResults]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const soldPlayers = result?.players.filter((p) => p.status === "sold") || [];
  const groupedByTeam = soldPlayers.reduce<Record<string, typeof soldPlayers>>((acc, p) => {
    const key = p.soldToId || "unknown";
    if (!acc[key]) acc[key] = [];
    acc[key].push(p);
    return acc;
  }, {});

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="pt-24 pb-12 px-4 max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <Trophy className="w-16 h-16 text-orange-500 mx-auto mb-4" />
          <h1 className="text-4xl font-bold text-white mb-2">Auction Complete!</h1>
          <p className="text-gray-400">Room: {roomCode}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {Object.entries(groupedByTeam).map(([teamId, players]) => {
            const totalSpent = players.reduce((sum, p) => sum + (p.soldPrice || 0), 0);
            return (
              <Card key={teamId}>
                <CardHeader>
                  <h3 className="font-semibold text-white">{result?.room.participants.find((p) => p.teamName === teamId)?.teamName || teamId}</h3>
                </CardHeader>
                <CardContent>
                  <div className="text-sm text-gray-400 mb-3">
                    Players: {players.length} | Spent: {formatCurrency(totalSpent)}
                  </div>
                  <div className="space-y-2">
                    {players.map((p) => (
                      <div key={p.id} className="flex items-center justify-between p-2 rounded bg-gray-800/50">
                        <div>
                          <p className="text-sm text-white">{p.player.name}</p>
                          <p className="text-xs text-gray-500">{p.player.role}</p>
                        </div>
                        <span className="text-sm font-mono text-orange-400">{formatCurrency(p.soldPrice || 0)}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="text-center">
          <Button variant="primary" size="lg" onClick={() => router.push(`/simulate/${roomCode}`)}>
            <BarChart3 className="w-5 h-5 mr-2" />
            Proceed to Tournament Simulation
            <ArrowRight className="w-5 h-5 ml-2" />
          </Button>
        </div>
      </main>
    </div>
  );
}
