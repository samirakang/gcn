"use client";

import { useState } from "react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { toast } from "sonner";

const countries = ["UAE", "Saudi Arabia", "Qatar", "Kuwait", "Oman", "Bahrain"];
const projectTypes = ["Infrastructure", "Real Estate", "Oil & Gas", "Marine/Dredging", "Roads", "Utilities", "Industrial"];

export default function AlertsPage() {
  const [email, setEmail] = useState("");
  const [selectedCountries, setSelectedCountries] = useState<string[]>([]);
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [minValue, setMinValue] = useState(50);
  const [loading, setLoading] = useState(false);

  function mapCountryToCode(label: string): string {
    return label.toLowerCase().replace(" ", "_");
  }

  function mapTypeToCategory(type: string): string {
    const t = type.toLowerCase();
    if (t.includes("infrastructure")) return "infrastructure";
    if (t.includes("real estate")) return "real_estate";
    if (t.includes("marine") || t.includes("dredging")) return "dredging";
    if (t.includes("epc")) return "epc";
    if (t.includes("tender")) return "tender";
    return "project_update";
  }

  async function onSubmit() {
    setLoading(true);
    try {
      const res = await fetch("/api/alerts/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          countries: selectedCountries.map(mapCountryToCode),
          categories: selectedTypes.map(mapTypeToCategory),
          min_value: minValue * 1_000_000,
        }),
      });
      const data = (await res.json()) as { success: boolean; error?: string };
      if (!res.ok || !data.success) {
        toast.error(data.error ?? "Unable to subscribe");
        return;
      }
      toast.success("Confirmation email sent. Please check your inbox.");
    } catch {
      toast.error("Unable to subscribe right now.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="max-w-[600px] mx-auto px-4 py-12">
        <div className="text-center mb-10">
          <h1 className="font-heading text-[32px] lg:text-[38px] text-primary mb-3">Never Miss a Gulf Contract</h1>
        </div>
        <div className="bg-card border border-border rounded-md border-t-[3px] border-t-primary p-6 space-y-8">
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" className="w-full bg-background border border-border rounded-md px-4 py-3 text-[15px]" />
          <div className="flex flex-wrap gap-2">{countries.map((c) => <button key={c} onClick={() => setSelectedCountries((p) => p.includes(c) ? p.filter((x) => x !== c) : [...p, c])} className={`gcn-filter-pill ${selectedCountries.includes(c) ? "active" : ""}`}>{c}</button>)}</div>
          <div className="flex flex-wrap gap-2">{projectTypes.map((t) => <button key={t} onClick={() => setSelectedTypes((p) => p.includes(t) ? p.filter((x) => x !== t) : [...p, t])} className={`gcn-filter-pill ${selectedTypes.includes(t) ? "active" : ""}`}>{t}</button>)}</div>
          <input type="range" min={0} max={1000} step={10} value={minValue} onChange={(e) => setMinValue(Number(e.target.value))} className="w-full" />
          <button onClick={onSubmit} disabled={loading} className="gcn-gold-button-solid w-full py-3.5 text-[15px] rounded-md disabled:opacity-70">
            {loading ? "Submitting..." : "Activate My Alerts"}
          </button>
        </div>
      </div>
      <Footer />
    </div>
  );
}
