"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Play, Check, Trophy, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Navbar } from "@/components/layout/navbar";

interface Match {
  id: string;
  matchNumber: number;
  status: string;
  homeTeam: { id: string; shortName: string; name: string; color: string };
  awayTeam: { id: string; shortName: string; name: string; color: string };
  homeScore?: number;
  awayScore?: number;
  winnerId?: string;
  result?: string;
}

interface PointsEntry {
  teamId: string;
  team: { shortName: string; name: string; color: string };
  played: number;
  won: number;
  lost: number;
  tied: number;
  points: number;
  nrr: number;
}

export default function LiveSimulationPage() {
  const params = useParams();
  const router = useRouter();
  const roomCode = params.roomCode as string;
  const [matches, setMatches] = useState<Match[]>([]);
  const [pointsTable, setPointsTable] = useState<PointsEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [simulating, setSimulating] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const [matchesRes, pointsRes] = await Promise.all([
        fetch(`/api/simulation/${roomCode}/matches`),
        fetch(`/api/simulation/${roomCode}/points-table`),
      ]);
      if (matchesRes.ok) setMatches(await matchesRes.json());
      if (pointsRes.ok) setPointsTable(await pointsRes.json());
    } catch {}
    setLoading(false);
  }, [roomCode, setMatches, setPointsTable]);

  useEffect(() => {
    fetchData();
  }, [roomCode, fetchData]);

  const simulateNextMatch = async () => {
    const pendingMatch = matches.find((m) => m.status === "pending");
    if (!pendingMatch) return;

    setSimulating(true);
    try {
      const res = await fetch(`/api/simulation/${roomCode}/simulate-match`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ matchId: pendingMatch.id }),
      });
      if (res.ok) {
        await fetchData();
      }
    } catch {}
    setSimulating(false);
  };

  const simulateAll = async () => {
    setSimulating(true);
    try {
      await fetch(`/api/simulation/${roomCode}/simulate-tournament`, { method: "POST" });
      await fetchData();
      router.push(`/simulate/${roomCode}/results`);
    } catch {}
    setSimulating(false);
  };

  const allCompleted = matches.length > 0 && matches.every((m) => m.status === "completed");

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="pt-24 pb-12 px-4 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-bold text-white">Live Simulation</h1>
          <div className="flex gap-3">
            <Button variant="primary" onClick={simulateNextMatch} loading={simulating} disabled={simulating || allCompleted}>
              <Play className="w-4 h-4 mr-2" /> Simulate Next
            </Button>
            <Button variant="success" onClick={simulateAll} loading={simulating} disabled={simulating || allCompleted}>
              <Loader2 className="w-4 h-4 mr-2" /> Simulate All
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <h2 className="text-lg font-semibold text-white mb-3">Fixtures</h2>
            {matches.map((match, i) => (
              <motion.div key={match.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.03 }}>
                <Card className={match.status === "completed" ? "border-green-500/30" : ""}>
                  <CardContent className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-4 flex-1">
                      <span className="text-sm text-gray-500 w-8">#{match.matchNumber}</span>
                      <div className="flex items-center gap-3 flex-1">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: match.homeTeam.color }} />
                        <span className="text-white font-medium">{match.homeTeam.shortName}</span>
                      </div>
                      <div className="text-center">
                        {match.status === "completed" ? (
                          <span className="text-lg font-bold text-white">
                            {match.homeScore} - {match.awayScore}
                          </span>
                        ) : (
                          <span className="text-sm text-gray-500">vs</span>
                        )}
                      </div>
                      <div className="flex items-center gap-3 flex-1 justify-end">
                        <span className="text-white font-medium">{match.awayTeam.shortName}</span>
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: match.awayTeam.color }} />
                      </div>
                    </div>
                    <div className="ml-4">
                      {match.status === "completed" ? (
                        <Badge variant="success">
                          <Check className="w-3 h-3 mr-1" /> Done
                        </Badge>
                      ) : (
                        <Badge variant="warning">Pending</Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          <div>
            <Card>
              <CardContent className="p-4">
                <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-orange-500" /> Points Table
                </h2>
                <div className="space-y-2">
                  {pointsTable.map((entry, i) => (
                    <div key={entry.teamId} className="flex items-center justify-between p-2 rounded bg-gray-800/50">
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-500 w-5">{i + 1}</span>
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.team.color }} />
                        <span className="text-sm text-white">{entry.team.shortName}</span>
                      </div>
                      <div className="flex items-center gap-3 text-xs text-gray-400">
                        <span>P{entry.played}</span>
                        <span className="text-green-400">W{entry.won}</span>
                        <span className="text-red-400">L{entry.lost}</span>
                        <span className="font-bold text-orange-400">{entry.points}</span>
                        <span className="text-gray-500">{entry.nrr.toFixed(3)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
