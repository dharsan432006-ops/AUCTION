"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, Search, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Navbar } from "@/components/layout/navbar";

interface Player {
  id: string;
  name: string;
  role: string;
  nationality: string;
  basePrice: number;
  isActive: boolean;
  careerStats?: {
    battingRating: number;
    bowlingRating: number;
    overallRating: number;
  } | null;
}

export default function AdminPlayersPage() {
  const [players, setPlayers] = useState<Player[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchPlayers();
  }, []);

  const fetchPlayers = async () => {
    try {
      const res = await fetch("/api/admin/players");
      if (res.ok) setPlayers(await res.json());
    } catch {}
    setLoading(false);
  };

  const handleRecalculate = async () => {
    try {
      await fetch("/api/admin/stats/recalculate", { method: "POST" });
      await fetchPlayers();
    } catch {}
  };

  const filtered = players.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="pt-24 pb-12 px-4 max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <button onClick={() => window.history.back()} className="text-gray-400 hover:text-white">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-2xl font-bold text-white">Player Management</h1>
          </div>
          <Button variant="secondary" size="sm" onClick={handleRecalculate}>
            <RefreshCw className="w-4 h-4 mr-2" /> Recalculate Ratings
          </Button>
        </div>

        <div className="relative mb-6">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
          <Input
            placeholder="Search players..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>

        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-800 text-gray-400">
                    <th className="text-left p-3">Name</th>
                    <th className="text-left p-3">Role</th>
                    <th className="text-left p-3">Nationality</th>
                    <th className="text-right p-3">Bat</th>
                    <th className="text-right p-3">Bowl</th>
                    <th className="text-right p-3">Overall</th>
                    <th className="text-center p-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((p) => (
                    <tr key={p.id} className="border-b border-gray-800/50 text-gray-300 hover:bg-gray-800/30">
                      <td className="p-3 font-medium text-white">{p.name}</td>
                      <td className="p-3"><Badge variant="info">{p.role}</Badge></td>
                      <td className="p-3">{p.nationality}</td>
                      <td className="p-3 text-right">{p.careerStats?.battingRating.toFixed(0) || "-"}</td>
                      <td className="p-3 text-right">{p.careerStats?.bowlingRating.toFixed(0) || "-"}</td>
                      <td className="p-3 text-right font-bold text-orange-400">{p.careerStats?.overallRating.toFixed(0) || "-"}</td>
                      <td className="p-3 text-center">
                        <Badge variant={p.isActive ? "success" : "danger"}>{p.isActive ? "Active" : "Inactive"}</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
