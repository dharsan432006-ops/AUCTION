"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, Activity } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Navbar } from "@/components/layout/navbar";

interface Simulation {
  id: string;
  name: string;
  status: string;
  format: string;
  createdAt: string;
  _count: { teams: number; matches: number };
}

export default function AdminSimulationsPage() {
  const [simulations, setSimulations] = useState<Simulation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSimulations();
  }, []);

  const fetchSimulations = async () => {
    try {
      const res = await fetch("/api/admin/simulations");
      if (res.ok) setSimulations(await res.json());
    } catch {}
    setLoading(false);
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="pt-24 pb-12 px-4 max-w-6xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <button onClick={() => window.history.back()} className="text-gray-400 hover:text-white">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-2xl font-bold text-white">Simulation Monitor</h1>
        </div>

        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-800 text-gray-400">
                    <th className="text-left p-3">Name</th>
                    <th className="text-left p-3">Status</th>
                    <th className="text-left p-3">Format</th>
                    <th className="text-right p-3">Teams</th>
                    <th className="text-right p-3">Matches</th>
                    <th className="text-left p-3">Created</th>
                  </tr>
                </thead>
                <tbody>
                  {simulations.map((sim) => (
                    <tr key={sim.id} className="border-b border-gray-800/50 text-gray-300">
                      <td className="p-3 font-medium text-white">{sim.name}</td>
                      <td className="p-3">
                        <Badge variant={sim.status === "completed" ? "success" : sim.status === "active" ? "info" : "warning"}>
                          {sim.status}
                        </Badge>
                      </td>
                      <td className="p-3">{sim.format}</td>
                      <td className="p-3 text-right">{sim._count.teams}</td>
                      <td className="p-3 text-right">{sim._count.matches}</td>
                      <td className="p-3 text-gray-500">{new Date(sim.createdAt).toLocaleDateString()}</td>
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
