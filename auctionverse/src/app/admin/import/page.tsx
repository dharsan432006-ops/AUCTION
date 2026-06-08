"use client";

import { useState } from "react";
import { ArrowLeft, Upload, Database, Check, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Navbar } from "@/components/layout/navbar";

export default function AdminImportPage() {
  const [seasonYear, setSeasonYear] = useState(2025);
  const [importData, setImportData] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState("");

  const handleImport = async () => {
    setLoading(true);
    setError("");
    setResult(null);

    try {
      let data;
      try {
        data = JSON.parse(importData);
      } catch {
        throw new Error("Invalid JSON data");
      }

      const res = await fetch("/api/admin/import/ipl-history", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ seasonYear, data }),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "Import failed");
      }

      setResult(await res.json());
    } catch (err: any) {
      setError(err.message);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="pt-24 pb-12 px-4 max-w-3xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <button onClick={() => window.history.back()} className="text-gray-400 hover:text-white">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-white">IPL Historical Import</h1>
            <p className="text-gray-400 text-sm">Import IPL seasons from 2008-2025</p>
          </div>
        </div>

        <Card>
          <CardHeader>
            <h2 className="font-semibold text-white flex items-center gap-2">
              <Database className="w-4 h-4 text-orange-500" /> Import Data
            </h2>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input
              label="Season Year"
              type="number"
              value={seasonYear}
              onChange={(e) => setSeasonYear(+e.target.value)}
              min={2008}
              max={2025}
            />

            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-gray-300">JSON Data</label>
              <textarea
                className="w-full h-64 px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-gray-100 placeholder-gray-500 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                placeholder='{"players": [...], "matches": [...], "teams": [...]}'
                value={importData}
                onChange={(e) => setImportData(e.target.value)}
              />
            </div>

            {error && (
              <div className="flex items-center gap-2 text-red-400 text-sm p-3 rounded-lg bg-red-900/20">
                <AlertCircle className="w-4 h-4" />
                {error}
              </div>
            )}

            {result && (
              <div className="flex items-center gap-2 text-green-400 text-sm p-3 rounded-lg bg-green-900/20">
                <Check className="w-4 h-4" />
                Import successful! ID: {result.importId}
              </div>
            )}

            <Button variant="primary" onClick={handleImport} loading={loading} className="w-full">
              <Upload className="w-4 h-4 mr-2" />
              Import Data
            </Button>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
