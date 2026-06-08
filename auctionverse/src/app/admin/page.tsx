"use client";

import { useRouter } from "next/navigation";
import { Database, Users, Trophy, Activity, BarChart3, Settings } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Navbar } from "@/components/layout/navbar";

const adminLinks = [
  { href: "/admin/import", icon: Database, label: "Import IPL History", desc: "Import historical IPL data from CSV/JSON" },
  { href: "/admin/players", icon: Users, label: "Player Management", desc: "Manage player database and ratings" },
  { href: "/admin/teams", icon: Trophy, label: "Team Management", desc: "Manage franchise settings" },
  { href: "/admin/simulations", icon: Activity, label: "Simulation Monitor", desc: "Monitor ongoing simulations" },
];

export default function AdminPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="pt-24 pb-12 px-4 max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white">Admin Panel</h1>
          <p className="text-gray-400 mt-1">Manage AUCTIONVERSE platform</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {adminLinks.map((link) => (
            <Card
              key={link.href}
              className="cursor-pointer hover:border-orange-500/40 transition-all duration-200"
              onClick={() => router.push(link.href)}
            >
              <CardContent className="p-6 flex items-start gap-4">
                <div className="p-3 rounded-lg bg-orange-500/10">
                  <link.icon className="w-6 h-6 text-orange-500" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white mb-1">{link.label}</h3>
                  <p className="text-sm text-gray-400">{link.desc}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </main>
    </div>
  );
}
