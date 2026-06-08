"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { BarChart3, Play, Settings, List, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Navbar } from "@/components/layout/navbar";

export default function SimulateSetupPage() {
  const params = useParams();
  const router = useRouter();
  const roomCode = params.roomCode as string;
  const [form, setForm] = useState({
    name: `IPL Season Simulation`,
    format: "ipl",
    hasPlayoffs: true,
    impactPlayer: true,
    homeAdvantage: true,
    momentum: true,
    simulationDepth: "ball-by-ball",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSetup = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/simulation/${roomCode}/setup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Setup failed");
      }
      const sim = await res.json();

      const fixturesRes = await fetch(`/api/simulation/${roomCode}/generate-fixtures`, {
        method: "POST",
      });
      if (!fixturesRes.ok) {
        const data = await fixturesRes.json();
        throw new Error(data.error || "Fixture generation failed");
      }

      router.push(`/simulate/${roomCode}/live`);
    } catch (err: any) {
      setError(err.message);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="pt-24 pb-12 px-4 max-w-3xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="text-center mb-10">
            <BarChart3 className="w-16 h-16 text-orange-500 mx-auto mb-4" />
            <h1 className="text-3xl font-bold text-white mb-2">Tournament Simulation</h1>
            <p className="text-gray-400">Configure and simulate your IPL tournament</p>
          </div>

          <Card>
            <CardHeader>
              <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                <Settings className="w-5 h-5 text-orange-500" /> Simulation Settings
              </h2>
            </CardHeader>
            <CardContent className="space-y-4">
              <Input
                label="Tournament Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />

              <Select
                label="Format"
                value={form.format}
                onChange={(e) => setForm({ ...form, format: e.target.value })}
                options={[
                  { value: "ipl", label: "IPL Format (Round Robin + Playoffs)" },
                  { value: "round-robin", label: "Round Robin Only" },
                  { value: "knockout", label: "Knockout" },
                ]}
              />

              <Select
                label="Simulation Depth"
                value={form.simulationDepth}
                onChange={(e) => setForm({ ...form, simulationDepth: e.target.value })}
                options={[
                  { value: "quick", label: "Quick Result" },
                  { value: "over-by-over", label: "Over by Over" },
                  { value: "ball-by-ball", label: "Ball by Ball" },
                ]}
              />

              <div className="grid grid-cols-2 gap-4 pt-4">
                {[
                  { key: "hasPlayoffs", label: "Playoffs" },
                  { key: "impactPlayer", label: "Impact Player" },
                  { key: "homeAdvantage", label: "Home Advantage" },
                  { key: "momentum", label: "Momentum" },
                ].map((opt) => (
                  <div key={opt.key} className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      id={opt.key}
                      checked={(form as any)[opt.key]}
                      onChange={(e) => setForm({ ...form, [opt.key]: e.target.checked })}
                      className="w-4 h-4 rounded border-gray-600"
                    />
                    <label htmlFor={opt.key} className="text-gray-300 text-sm">{opt.label}</label>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {error && <p className="text-red-400 text-sm mt-4">{error}</p>}

          <div className="flex gap-4 mt-8">
            <Button variant="secondary" onClick={() => router.back()}>Back</Button>
            <Button variant="primary" size="lg" onClick={handleSetup} loading={loading} className="flex-1">
              <Zap className="w-5 h-5 mr-2" />
              Setup & Generate Fixtures
            </Button>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
