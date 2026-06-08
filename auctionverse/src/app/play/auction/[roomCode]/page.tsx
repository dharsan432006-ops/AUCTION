"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Timer, Gavel, DollarSign, Users, Trophy, PauseCircle, PlayCircle, SkipForward, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Navbar } from "@/components/layout/navbar";
import { useAuctionStore } from "@/lib/store/auction-store";
import { formatCurrency } from "@/lib/utils";

interface AuctionData {
  id: string;
  status: string;
  currentPlayerId: string | null;
  currentBid: number;
  currentTeamId: string | null;
  timerEndsAt: string | null;
  round: number;
  players: Array<{
    id: string;
    playerId: string;
    status: string;
    basePrice: number;
    soldToId: string | null;
    soldPrice: number | null;
    player: { id: string; name: string; role: string; nationality: string; imageUrl: string | null };
  }>;
  bids: Array<{ id: string; teamId: string; teamName: string; amount: number; createdAt: string }>;
  events: Array<{ id: string; type: string; data: any; createdAt: string }>;
  room: {
    purse: number;
    squadSize: number;
    overseasLimit: number;
    bidIncrement: number;
    timerSeconds: number;
    participants: Array<{ userId: string; teamName: string | null; teamId: string | null; user: { id: string; name: string } }>;
  };
}

export default function AuctionPage() {
  const params = useParams();
  const router = useRouter();
  const roomCode = params.roomCode as string;
  const store = useAuctionStore();
  const [auction, setAuction] = useState<AuctionData | null>(null);
  const [loading, setLoading] = useState(true);
  const [bidAmount, setBidAmount] = useState(0);
  const [error, setError] = useState("");

  const fetchAuction = useCallback(async () => {
    try {
      const roomRes = await fetch(`/api/rooms/${roomCode}`);
      if (!roomRes.ok) return;
      const roomData = await roomRes.json();

      if (roomData.auctions?.[0]) {
        const auctionId = roomData.auctions[0].id;
        const res = await fetch(`/api/auction/${auctionId}`);
        if (res.ok) {
          const data = await res.json();
          setAuction(data);
          store.setAuction({
            auctionId: data.id,
            status: data.status,
            currentPlayerId: data.currentPlayerId,
            currentBid: data.currentBid,
            currentTeamId: data.currentTeamId,
            timerEndsAt: data.timerEndsAt,
            round: data.round,
          });
        }
      }
    } catch {}
    setLoading(false);
  }, [roomCode, store]);

  useEffect(() => {
    fetchAuction();
    const interval = setInterval(fetchAuction, 3000);
    return () => clearInterval(interval);
  }, [roomCode, fetchAuction]);

  const handleBid = async () => {
    if (!auction || !auction.currentPlayerId) return;
    setError("");
    try {
      const res = await fetch(`/api/auction/${auction.id}/bid`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          playerId: auction.currentPlayerId,
          amount: bidAmount || auction.currentBid + auction.room.bidIncrement,
          teamId: "user-team-id",
          teamName: "user-team",
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        setError(data.error);
      } else {
        await fetchAuction();
      }
    } catch {}
  };

  const handleSell = async () => {
    if (!auction || !auction.currentPlayerId) return;
    await fetch(`/api/auction/${auction.id}/sell`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        playerId: auction.currentPlayerId,
        teamId: auction.currentTeamId,
        amount: auction.currentBid,
      }),
    });
    await fetchAuction();
  };

  const handleUnsold = async () => {
    if (!auction || !auction.currentPlayerId) return;
    await fetch(`/api/auction/${auction.id}/unsold`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ playerId: auction.currentPlayerId }),
    });
    await fetchAuction();
  };

  const handleNext = async () => {
    if (!auction) return;
    await fetch(`/api/auction/${auction.id}/next`, { method: "POST" });
    await fetchAuction();
  };

  const handlePause = async () => {
    if (!auction) return;
    if (auction.status === "active") {
      await fetch(`/api/auction/${auction.id}/pause`, { method: "POST" });
    } else {
      await fetch(`/api/auction/${auction.id}/resume`, { method: "POST" });
    }
    await fetchAuction();
  };

  const currentPlayer = auction?.players.find((p) => p.playerId === auction.currentPlayerId);
  const soldPlayers = auction?.players.filter((p) => p.status === "sold") || [];
  const teamsWithPurse = auction?.room.participants.map((p) => ({
    ...p,
    spent: soldPlayers
      .filter((sp) => sp.soldToId === p.teamId)
      .reduce((sum, sp) => sum + (sp.soldPrice || 0), 0),
  })) || [];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950">
      <Navbar />
      <main className="pt-20 pb-12 px-4 max-w-7xl mx-auto">
        {auction && (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                {currentPlayer ? (
                  <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} key={currentPlayer.playerId}>
                    <Card variant="highlight" className="overflow-hidden">
                      <CardContent className="p-8 text-center">
                        <div className="w-24 h-24 rounded-full bg-gray-800 mx-auto mb-4 flex items-center justify-center">
                          <span className="text-3xl font-bold text-orange-400">{currentPlayer.player.name[0]}</span>
                        </div>
                        <h2 className="text-2xl font-bold text-white mb-1">{currentPlayer.player.name}</h2>
                        <div className="flex items-center justify-center gap-3 text-sm text-gray-400 mb-6">
                          <Badge variant="info">{currentPlayer.player.role}</Badge>
                          <span>{currentPlayer.player.nationality}</span>
                          <span>Base: {formatCurrency(currentPlayer.basePrice)}</span>
                        </div>

                        <div className="text-5xl font-bold text-orange-400 mb-2">
                          {formatCurrency(auction.currentBid)}
                        </div>
                        <p className="text-gray-500 mb-6">Current Bid</p>

                        <div className="flex items-center justify-center gap-4 mb-6">
                          <div className="flex items-center gap-2 text-gray-400">
                            <Timer className="w-5 h-5" />
                            <span className="text-xl font-mono">30s</span>
                          </div>
                        </div>

                        <div className="flex items-center justify-center gap-3">
                          <Button variant="success" size="lg" onClick={handleSell}>
                            <DollarSign className="w-4 h-4 mr-2" /> SOLD
                          </Button>
                          <Button variant="danger" size="lg" onClick={handleUnsold}>
                            <X className="w-4 h-4 mr-2" /> UNSOLD
                          </Button>
                          <Button variant="secondary" size="lg" onClick={handleBid}>
                            <Gavel className="w-4 h-4 mr-2" /> Bid ₹{(auction.currentBid + auction.room.bidIncrement).toLocaleString()}
                          </Button>
                        </div>

                        {error && <p className="text-red-400 text-sm mt-3">{error}</p>}
                      </CardContent>
                    </Card>
                  </motion.div>
                ) : (
                  <Card>
                    <CardContent className="p-12 text-center">
                      <Gavel className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                      <p className="text-gray-400 text-lg">Waiting for auction to start...</p>
                      <Button variant="primary" className="mt-4" onClick={handleNext}>
                        <SkipForward className="w-4 h-4 mr-2" /> Start Next Player
                      </Button>
                    </CardContent>
                  </Card>
                )}

                <Card>
                  <CardHeader className="flex items-center justify-between">
                    <h3 className="font-semibold text-white">Auction Control</h3>
                    <div className="flex gap-2">
                      <Button variant="ghost" size="sm" onClick={handlePause}>
                        {auction.status === "active" ? <PauseCircle className="w-4 h-4" /> : <PlayCircle className="w-4 h-4" />}
                        {auction.status === "active" ? "Pause" : "Resume"}
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-4 gap-3 text-center text-sm">
                      <div>
                        <p className="text-gray-400">Sold</p>
                        <p className="text-white font-bold text-lg">{soldPlayers.length}</p>
                      </div>
                      <div>
                        <p className="text-gray-400">Unsold</p>
                        <p className="text-white font-bold text-lg">{auction.players.filter((p) => p.status === "unsold").length}</p>
                      </div>
                      <div>
                        <p className="text-gray-400">Remaining</p>
                        <p className="text-white font-bold text-lg">{auction.players.filter((p) => p.status === "pending").length}</p>
                      </div>
                      <div>
                        <p className="text-gray-400">Round</p>
                        <p className="text-white font-bold text-lg">{auction.round}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="space-y-6">
                <Card>
                  <CardHeader><h3 className="font-semibold text-white flex items-center gap-2"><Trophy className="w-4 h-4 text-orange-500" /> Teams & Purse</h3></CardHeader>
                  <CardContent className="space-y-3">
                    {teamsWithPurse.map((team) => (
                      <div key={team.userId} className="flex items-center justify-between p-2 rounded-lg bg-gray-800/50">
                        <span className="text-sm text-gray-300">{team.teamName || "Unclaimed"}</span>
                        <span className="text-sm font-mono text-orange-400">
                          {formatCurrency(auction.room.purse - team.spent)}
                        </span>
                      </div>
                    ))}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader><h3 className="font-semibold text-white">Activity Feed</h3></CardHeader>
                  <CardContent>
                    <div className="h-48 overflow-y-auto space-y-2 scrollbar-hide">
                      {auction.events.slice(0, 20).map((event, i) => (
                        <div key={event.id || i} className="text-xs text-gray-400 border-l-2 border-gray-700 pl-2">
                          <span className="text-orange-400">{event.type.replace(/_/g, " ")}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
