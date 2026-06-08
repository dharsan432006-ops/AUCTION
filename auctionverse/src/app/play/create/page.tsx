"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Users, Coins, Clock, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Navbar } from "@/components/layout/navbar";
import { createRoomSchema } from "@/lib/validations/room";

export default function CreateRoomPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    description: "",
    isPrivate: false,
    password: "",
    maxTeams: 10,
    purse: 90000000,
    squadSize: 18,
    overseasLimit: 4,
    bidIncrement: 500000,
    timerSeconds: 30,
    hasUnsoldRound: true,
    acceleratedRound: false,
    lateJoin: false,
    mode: "ipl-2026",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const validated = createRoomSchema.parse(form);
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      const guestId = localStorage.getItem("guest_id");
      if (guestId) headers["x-guest-id"] = guestId;
      const res = await fetch("/api/rooms", {
        method: "POST",
        headers,
        body: JSON.stringify(validated),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to create room");
      }

      const room = await res.json();
      router.push(`/play/room/${room.code}`);
    } catch (err: any) {
      setError(err.message || "Something went wrong");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="pt-24 pb-12 px-4 max-w-3xl mx-auto">
        <button onClick={() => router.back()} className="flex items-center gap-2 text-gray-400 hover:text-white mb-8 transition-colors">
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>

        <h1 className="text-3xl font-bold text-white mb-2">Create Auction Room</h1>
        <p className="text-gray-400 mb-8">Configure your IPL auction room settings</p>

        <form onSubmit={handleSubmit}>
          <div className="space-y-6">
            <Card>
              <CardHeader><h2 className="text-lg font-semibold text-white">Room Details</h2></CardHeader>
              <CardContent className="space-y-4">
                <Input
                  label="Room Name"
                  placeholder="My IPL Auction"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
                <Input
                  label="Description (optional)"
                  placeholder="A fun auction with friends"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    id="isPrivate"
                    checked={form.isPrivate}
                    onChange={(e) => setForm({ ...form, isPrivate: e.target.checked })}
                    className="w-4 h-4 rounded border-gray-600 bg-gray-800"
                  />
                  <label htmlFor="isPrivate" className="text-gray-300">Private Room</label>
                </div>
                {form.isPrivate && (
                  <Input
                    label="Room Password"
                    type="password"
                    placeholder="Enter password"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                  />
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader><h2 className="text-lg font-semibold text-white flex items-center gap-2"><Coins className="w-5 h-5 text-orange-500" /> Auction Settings</h2></CardHeader>
              <CardContent className="grid grid-cols-2 gap-4">
                <Select
                  label="Auction Mode"
                  value={form.mode}
                  onChange={(e) => setForm({ ...form, mode: e.target.value })}
                  options={[
                    { value: "ipl-2026", label: "IPL 2026 Mock Auction" },
                    { value: "legends-upgraded", label: "Legends Upgraded" },
                    { value: "legends", label: "IPL Legends Auction" },
                    { value: "mega", label: "Mega Auction" },
                  ]}
                />
                <Input label="Max Teams" type="number" value={form.maxTeams} onChange={(e) => setForm({ ...form, maxTeams: +e.target.value })} min={2} max={12} />
                <Input label="Purse (₹)" type="number" value={form.purse} onChange={(e) => setForm({ ...form, purse: +e.target.value })} />
                <Input label="Squad Size" type="number" value={form.squadSize} onChange={(e) => setForm({ ...form, squadSize: +e.target.value })} min={11} max={25} />
                <Input label="Overseas Limit" type="number" value={form.overseasLimit} onChange={(e) => setForm({ ...form, overseasLimit: +e.target.value })} min={0} max={11} />
                <Input label="Bid Increment (₹)" type="number" value={form.bidIncrement} onChange={(e) => setForm({ ...form, bidIncrement: +e.target.value })} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader><h2 className="text-lg font-semibold text-white flex items-center gap-2"><Clock className="w-5 h-5 text-orange-500" /> Timer & Rounds</h2></CardHeader>
              <CardContent className="grid grid-cols-2 gap-4">
                <Input label="Timer (seconds)" type="number" value={form.timerSeconds} onChange={(e) => setForm({ ...form, timerSeconds: +e.target.value })} min={5} max={120} />
                <div className="flex items-center gap-3 pt-6">
                  <input type="checkbox" id="unsold" checked={form.hasUnsoldRound} onChange={(e) => setForm({ ...form, hasUnsoldRound: e.target.checked })} className="w-4 h-4" />
                  <label htmlFor="unsold" className="text-gray-300">Unsold Round</label>
                </div>
                <div className="flex items-center gap-3 pt-6">
                  <input type="checkbox" id="accelerated" checked={form.acceleratedRound} onChange={(e) => setForm({ ...form, acceleratedRound: e.target.checked })} className="w-4 h-4" />
                  <label htmlFor="accelerated" className="text-gray-300">Accelerated Round</label>
                </div>
                <div className="flex items-center gap-3 pt-6">
                  <input type="checkbox" id="lateJoin" checked={form.lateJoin} onChange={(e) => setForm({ ...form, lateJoin: e.target.checked })} className="w-4 h-4" />
                  <label htmlFor="lateJoin" className="text-gray-300">Late Join Allowed</label>
                </div>
              </CardContent>
            </Card>
          </div>

          {error && <p className="text-red-400 text-sm mt-4">{error}</p>}

          <div className="flex gap-4 mt-8">
            <Button type="button" variant="secondary" onClick={() => router.back()}>Cancel</Button>
            <Button type="submit" variant="primary" loading={loading} className="flex-1">
              <Users className="w-4 h-4 mr-2" />
              Create Room
            </Button>
          </div>
        </form>
      </main>
    </div>
  );
}
