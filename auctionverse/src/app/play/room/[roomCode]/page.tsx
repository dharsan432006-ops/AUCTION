"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Copy, Users, Send, Play, ArrowLeft, Shield, Crown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Navbar } from "@/components/layout/navbar";
import { useRoomStore } from "@/lib/store/room-store";
import { useAuthStore } from "@/lib/store/auth-store";
import { formatCurrency } from "@/lib/utils";

const IPL_TEAMS = [
  { id: "mi", name: "Mumbai Indians", shortName: "MI", color: "#004BA0" },
  { id: "csk", name: "Chennai Super Kings", shortName: "CSK", color: "#FDD835" },
  { id: "rcb", name: "Royal Challengers Bengaluru", shortName: "RCB", color: "#EF1B23" },
  { id: "kkr", name: "Kolkata Knight Riders", shortName: "KKR", color: "#3A225D" },
  { id: "dc", name: "Delhi Capitals", shortName: "DC", color: "#0078BC" },
  { id: "pbks", name: "Punjab Kings", shortName: "PBKS", color: "#DD1F2D" },
  { id: "rr", name: "Rajasthan Royals", shortName: "RR", color: "#EA1A85" },
  { id: "srh", name: "Sunrisers Hyderabad", shortName: "SRH", color: "#FF8220" },
  { id: "gt", name: "Gujarat Titans", shortName: "GT", color: "#1B4D73" },
  { id: "lsg", name: "Lucknow Super Giants", shortName: "LSG", color: "#A51C55" },
];

export default function RoomPage() {
  const params = useParams();
  const router = useRouter();
  const roomCode = params.roomCode as string;
  const { user, isGuest } = useAuthStore();
  const roomStore = useRoomStore();
  const [loading, setLoading] = useState(true);
  const [chatMessage, setChatMessage] = useState("");
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState("");

  const fetchRoom = useCallback(async () => {
    try {
      const res = await fetch(`/api/rooms/${roomCode}`);
      if (res.ok) {
        const data = await res.json();
        roomStore.setRoom({
          roomId: data.id,
          roomCode: data.code,
          roomName: data.name,
          status: data.status,
        });
        roomStore.setRoom({ participants: data.participants });
        roomStore.setRoom({ chatMessages: data.chatMessages });
      }
    } catch (err) {
      setError("Room not found");
    }
    setLoading(false);
  }, [roomCode, roomStore]);

  useEffect(() => {
    fetchRoom();
  }, [roomCode, fetchRoom]);

  const handleJoin = async () => {
    setJoining(true);
    try {
      const res = await fetch(`/api/rooms/${roomCode}/join`, { method: "POST" });
      if (res.ok) {
        await fetchRoom();
      } else {
        const data = await res.json();
        setError(data.error);
      }
    } catch {
      setError("Failed to join room");
    }
    setJoining(false);
  };

  const handleClaimTeam = async (team: typeof IPL_TEAMS[0]) => {
    try {
      const res = await fetch(`/api/rooms/${roomCode}/team`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teamId: team.id, teamName: team.shortName }),
      });
      if (res.ok) {
        roomStore.setMyTeam(team.id, team.shortName);
        await fetchRoom();
      }
    } catch {}
  };

  const handleStartAuction = async () => {
    try {
      const res = await fetch(`/api/rooms/${roomCode}/start`, { method: "POST" });
      if (res.ok) {
        const auction = await res.json();
        router.push(`/play/auction/${roomCode}`);
      }
    } catch {}
  };

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatMessage.trim()) return;
    try {
      await fetch(`/api/rooms/${roomCode}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: chatMessage }),
      });
      setChatMessage("");
    } catch {}
  };

  const copyRoomCode = () => {
    navigator.clipboard.writeText(roomCode);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <main className="pt-24 px-4 text-center">
          <p className="text-red-400">{error}</p>
          <Button variant="ghost" onClick={() => router.push("/play/rooms")} className="mt-4">Back to Rooms</Button>
        </main>
      </div>
    );
  }

  const myParticipation = roomStore.participants.find((p) => p.userId === user?.id);
  const isHost = myParticipation?.isHost;
  const claimedTeams = roomStore.participants.filter((p) => p.teamId).map((p) => p.teamName);
  const availableTeams = IPL_TEAMS.filter((t) => !claimedTeams.includes(t.shortName));

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="pt-24 pb-12 px-4 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <button onClick={() => router.push("/play/rooms")} className="text-gray-400 hover:text-white">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-white">{roomStore.roomName}</h1>
              <div className="flex items-center gap-2 text-sm text-gray-400">
                <span>Code:</span>
                <button onClick={copyRoomCode} className="font-mono text-orange-400 hover:text-orange-300 flex items-center gap-1">
                  {roomCode} <Copy className="w-3 h-3" />
                </button>
              </div>
            </div>
          </div>
          <Badge variant={roomStore.status === "waiting" ? "warning" : "info"}>{roomStore.status}</Badge>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader className="flex items-center justify-between">
                <h2 className="font-semibold text-white flex items-center gap-2"><Users className="w-4 h-4" /> Participants</h2>
                {!myParticipation && (
                  <Button variant="primary" size="sm" onClick={handleJoin} loading={joining}>Join Room</Button>
                )}
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {roomStore.participants.map((p) => (
                    <div key={p.id} className="flex items-center gap-2 p-2 rounded-lg bg-gray-800/50">
                      {p.isHost && <Crown className="w-4 h-4 text-yellow-500" />}
                      <span className="text-sm text-gray-300">{p.teamName || "Unclaimed"}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {myParticipation && !myParticipation.teamId && (
              <Card>
                <CardHeader><h2 className="font-semibold text-white">Claim Your Team</h2></CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                    {availableTeams.map((team) => (
                      <motion.button
                        key={team.id}
                        whileHover={{ scale: 1.02 }}
                        onClick={() => handleClaimTeam(team)}
                        className="p-3 rounded-lg border border-gray-700 hover:border-orange-500/50 text-left transition-all"
                      >
                        <div className="w-4 h-4 rounded-full mb-1" style={{ backgroundColor: team.color }} />
                        <p className="text-sm text-white font-medium">{team.shortName}</p>
                        <p className="text-xs text-gray-500 truncate">{team.name}</p>
                      </motion.button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {isHost && roomStore.status === "waiting" && roomStore.participants.filter(p => p.teamId).length >= 2 && (
              <Button variant="primary" size="lg" onClick={handleStartAuction} className="w-full">
                <Play className="w-5 h-5 mr-2" />
                Start Auction
              </Button>
            )}
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader><h2 className="font-semibold text-white">Chat</h2></CardHeader>
              <CardContent>
                <div className="h-64 overflow-y-auto space-y-2 mb-3 scrollbar-hide">
                  {roomStore.chatMessages.map((msg, i) => (
                    <div key={msg.id || i} className="text-sm">
                      <span className="text-orange-400 font-medium">{msg.userName || "User"}: </span>
                      <span className="text-gray-300">{msg.message}</span>
                    </div>
                  ))}
                </div>
                <form onSubmit={handleSendChat} className="flex gap-2">
                  <Input
                    placeholder="Type a message..."
                    value={chatMessage}
                    onChange={(e) => setChatMessage(e.target.value)}
                    className="flex-1"
                  />
                  <Button type="submit" variant="primary" size="sm">
                    <Send className="w-4 h-4" />
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
