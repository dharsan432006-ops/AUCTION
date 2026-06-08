"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Trophy, Award, Medal, Star, TrendingUp, Zap, Crown } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/layout/navbar";

interface TournamentResult {
  id: string;
  name: string;
  status: string;
  teams: Array<{ id: string; shortName: string; name: string; color: string }>;
  points: Array<{
    teamId: string;
    team: { shortName: string; name: string; color: string };
    played: number;
    won: number;
    lost: number;
    points: number;
    nrr: number;
  }>;
  awards: Array<{
    id: string;
    type: string;
    label: string | null;
    team: { shortName: string; name: string } | null;
    value: string | null;
  }>;
  matches: Array<{
    id: string;
    matchNumber: number;
    status: string;
    homeTeam: { shortName: string; color: string };
    awayTeam: { shortName: string; color: string };
    homeScore?: number;
    awayScore?: number;
    winnerId?: string;
    result?: string;
  }>;
}

export default function SimulationResultsPage() {
  const params = useParams();
  const router = useRouter();
  const roomCode = params.roomCode as string;
  const [result, setResult] = useState<TournamentResult | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchResults = useCallback(async () => {
    try {
      const res = await fetch(`/api/simulation/${roomCode}/results`);
      if (res.ok) {
        setResult(await res.json());
      }
    } catch {}
    setLoading(false);
  }, [roomCode, setResult]);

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

  if (!result) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <main className="pt-24 px-4 text-center">
          <p className="text-gray-400">No results yet. Run the simulation first.</p>
          <Button variant="primary" className="mt-4" onClick={() => router.push(`/simulate/${roomCode}`)}>
            Go to Simulation
          </Button>
        </main>
      </div>
    );
  }

  const champion = result.awards?.find((a) => a.type === "champion");
  const runnerUp = result.awards?.find((a) => a.type === "runner-up");
  const orangeCap = result.awards?.find((a) => a.type === "orange-cap");
  const purpleCap = result.awards?.find((a) => a.type === "purple-cap");
  const mvp = result.awards?.find((a) => a.type === "mvp");

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="pt-24 pb-12 px-4 max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 200 }}>
            <Trophy className="w-20 h-20 text-orange-500 mx-auto mb-4" />
          </motion.div>
          <h1 className="text-4xl font-bold text-white mb-2">Tournament Complete!</h1>
          <p className="text-gray-400">{result.name}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
          {champion && (
            <Card variant="highlight">
              <CardContent className="p-6 text-center">
                <Crown className="w-10 h-10 text-orange-500 mx-auto mb-2" />
                <p className="text-xs text-gray-500 uppercase tracking-wider">Champion</p>
                <p className="text-xl font-bold text-white">{champion.team?.shortName}</p>
                <p className="text-sm text-gray-400">{champion.team?.name}</p>
              </CardContent>
            </Card>
          )}
          {runnerUp && (
            <Card>
              <CardContent className="p-6 text-center">
                <Medal className="w-10 h-10 text-gray-400 mx-auto mb-2" />
                <p className="text-xs text-gray-500 uppercase">Runner Up</p>
                <p className="text-xl font-bold text-white">{runnerUp.team?.shortName}</p>
              </CardContent>
            </Card>
          )}
          {orangeCap && (
            <Card>
              <CardContent className="p-6 text-center">
                <Star className="w-10 h-10 text-yellow-500 mx-auto mb-2" />
                <p className="text-xs text-gray-500 uppercase">Orange Cap</p>
                <p className="text-lg font-bold text-white">{orangeCap.label || orangeCap.value}</p>
              </CardContent>
            </Card>
          )}
          {purpleCap && (
            <Card>
              <CardContent className="p-6 text-center">
                <Zap className="w-10 h-10 text-purple-500 mx-auto mb-2" />
                <p className="text-xs text-gray-500 uppercase">Purple Cap</p>
                <p className="text-lg font-bold text-white">{purpleCap.label || purpleCap.value}</p>
              </CardContent>
            </Card>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="lg:col-span-2">
            <Card>
              <CardHeader><h2 className="font-semibold text-white">All Matches</h2></CardHeader>
              <CardContent className="space-y-2">
                {result.matches.map((match) => (
                  <div key={match.id} className="flex items-center justify-between p-3 rounded-lg bg-gray-800/30">
                    <span className="text-sm text-gray-500 w-8">#{match.matchNumber}</span>
                    <span className="text-white font-medium">{match.homeTeam.shortName}</span>
                    <span className="text-sm text-gray-400">
                      {match.status === "completed" ? `${match.homeScore} - ${match.awayScore}` : "vs"}
                    </span>
                    <span className="text-white font-medium">{match.awayTeam.shortName}</span>
                    <Badge variant={match.status === "completed" ? "success" : "warning"}>
                      {match.status}
                    </Badge>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          <div>
            <Card>
              <CardHeader><h2 className="font-semibold text-white flex items-center gap-2"><TrendingUp className="w-4 h-4 text-orange-500" /> Final Standings</h2></CardHeader>
              <CardContent className="space-y-2">
                {result.points.map((entry, i) => (
                  <div key={entry.teamId} className="flex items-center justify-between p-2 rounded bg-gray-800/50">
                    <div className="flex items-center gap-2">
                      <span className={`text-xs font-bold ${i === 0 ? "text-orange-400" : "text-gray-500"} w-5`}>{i + 1}</span>
                      <div className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.team.color }} />
                      <span className="text-sm text-white">{entry.team.shortName}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                      <span className="text-gray-400">{entry.points}pts</span>
                      <span className="text-gray-500">{entry.nrr.toFixed(3)}</span>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="text-center">
          <Button variant="primary" size="lg" onClick={() => router.push("/play/rooms")}>
            Back to Rooms
          </Button>
        </div>
      </main>
    </div>
  );
}
