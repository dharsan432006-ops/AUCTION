"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Plus, Lock, Users, Search, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Navbar } from "@/components/layout/navbar";
import { useAuthStore } from "@/lib/store/auth-store";

interface Room {
  id: string;
  code: string;
  name: string;
  description: string | null;
  isPrivate: boolean;
  status: string;
  mode: string;
  createdAt: string;
  createdBy: { id: string; name: string | null };
  _count: { participants: number };
}

export default function RoomsPage() {
  const router = useRouter();
  const { user, isGuest } = useAuthStore();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchRooms();
  }, []);

  const fetchRooms = async () => {
    try {
      const res = await fetch("/api/rooms");
      if (res.ok) {
        const data = await res.json();
        setRooms(data);
      }
    } catch (err) {
      console.error("Failed to fetch rooms", err);
    }
    setLoading(false);
  };

  const filteredRooms = rooms.filter(
    (r) =>
      r.name.toLowerCase().includes(search.toLowerCase()) ||
      r.code.toLowerCase().includes(search.toLowerCase())
  );

  const getModeLabel = (mode: string) => {
    const labels: Record<string, string> = {
      "ipl-2026": "IPL 2026",
      "legends-upgraded": "Legends Upgraded",
      legends: "Legends",
      mega: "Mega Auction",
    };
    return labels[mode] || mode;
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="pt-24 pb-12 px-4 max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white">Auction Rooms</h1>
            <p className="text-gray-400 mt-1">Find or create a room to start bidding</p>
          </div>
          {(user || isGuest) && (
            <Button variant="primary" onClick={() => router.push("/play/create")}>
              <Plus className="w-4 h-4 mr-2" />
              Create Room
            </Button>
          )}
        </div>

        <div className="relative mb-6">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
          <Input
            placeholder="Search rooms by name or code..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : filteredRooms.length === 0 ? (
          <div className="text-center py-20">
            <Users className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400 text-lg">No rooms found</p>
            {(user || isGuest) && (
              <Button variant="primary" className="mt-4" onClick={() => router.push("/play/create")}>
                Create the first room
              </Button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredRooms.map((room, i) => (
              <motion.div
                key={room.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Card
                  className="cursor-pointer hover:border-orange-500/40 transition-all duration-200"
                  onClick={() => router.push(`/play/room/${room.code}`)}
                >
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1 min-w-0">
                        <h3 className="text-white font-semibold truncate">{room.name}</h3>
                        {room.description && (
                          <p className="text-gray-500 text-sm truncate mt-0.5">{room.description}</p>
                        )}
                      </div>
                      {room.isPrivate && <Lock className="w-4 h-4 text-gray-500 shrink-0 ml-2" />}
                    </div>

                    <div className="flex items-center gap-3 text-sm text-gray-400">
                      <Badge variant="info">{getModeLabel(room.mode)}</Badge>
                      <span className="flex items-center gap-1">
                        <Users className="w-3.5 h-3.5" />
                        {room._count.participants}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {room.status}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
