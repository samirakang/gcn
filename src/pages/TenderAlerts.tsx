import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const countries = [
  { flag: "🇦🇪", name: "UAE" },
  { flag: "🇸🇦", name: "Saudi Arabia" },
  { flag: "🇶🇦", name: "Qatar" },
  { flag: "🇰🇼", name: "Kuwait" },
  { flag: "🇴🇲", name: "Oman" },
  { flag: "🇧🇭", name: "Bahrain" },
];

const projectTypes = ["Infrastructure", "Real Estate", "Oil & Gas", "Marine/Dredging", "Roads", "Utilities", "Industrial"];

const TenderAlerts = () => {
  const [selectedCountries, setSelectedCountries] = useState<string[]>([]);
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [minValue, setMinValue] = useState(50);

  const toggleCountry = (name: string) => {
    setSelectedCountries((prev) =>
      prev.includes(name) ? prev.filter((c) => c !== name) : [...prev, name]
    );
  };

  const toggleType = (type: string) => {
    setSelectedTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    );
  };

  const formatValue = (val: number) => {
    if (val >= 1000) return "$1B+";
    return `$${val}M`;
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="max-w-[600px] mx-auto px-4 py-12">
        {/* Hero */}
        <div className="text-center mb-10">
          <h1 className="font-heading text-[32px] lg:text-[38px] text-primary mb-3">
            Never Miss a Gulf Contract
          </h1>
          <p className="text-[16px] font-body text-muted-foreground">
            Get instant alerts when contracts matching your criteria are awarded or tendered
          </p>
        </div>

        {/* Form */}
        <div className="bg-card border border-border rounded-md border-t-[3px] border-t-primary p-6 space-y-8">
          {/* Step 1 */}
          <div>
            <label className="text-[11px] font-body text-gcn-text-tertiary uppercase tracking-[2px] mb-2 block font-semibold">
              Step 1 — Your Email
            </label>
            <input
              type="email"
              placeholder="you@company.com"
              className="w-full bg-background border border-border rounded-md px-4 py-3 text-[15px] font-body text-foreground placeholder:text-gcn-text-tertiary focus:outline-none focus:border-primary transition-colors duration-200"
            />
          </div>

          {/* Step 2 */}
          <div>
            <label className="text-[11px] font-body text-gcn-text-tertiary uppercase tracking-[2px] mb-3 block font-semibold">
              Step 2 — Select Your Markets
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {countries.map((c) => (
                <button
                  key={c.name}
                  onClick={() => toggleCountry(c.name)}
                  className={`flex flex-col items-center gap-1 p-4 rounded-md border transition-all duration-200 ${
                    selectedCountries.includes(c.name)
                      ? "border-primary bg-primary/10"
                      : "border-border hover:border-muted-foreground"
                  }`}
                >
                  <span className="text-[28px]">{c.flag}</span>
                  <span className="text-[13px] font-body text-foreground">{c.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Step 3 */}
          <div>
            <label className="text-[11px] font-body text-gcn-text-tertiary uppercase tracking-[2px] mb-3 block font-semibold">
              Step 3 — Project Types
            </label>
            <div className="flex flex-wrap gap-2">
              {projectTypes.map((t) => (
                <button
                  key={t}
                  onClick={() => toggleType(t)}
                  className={`gcn-filter-pill ${selectedTypes.includes(t) ? "active" : ""}`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Step 4 */}
          <div>
            <label className="text-[11px] font-body text-gcn-text-tertiary uppercase tracking-[2px] mb-3 block font-semibold">
              Step 4 — Minimum Contract Value
            </label>
            <p className="text-[14px] font-body text-foreground mb-3">
              Alert me for contracts over: <span className="text-primary font-semibold gcn-tabular-nums">{formatValue(minValue)}</span>
            </p>
            <input
              type="range"
              min={0}
              max={1000}
              step={10}
              value={minValue}
              onChange={(e) => setMinValue(Number(e.target.value))}
              className="w-full accent-[hsl(42,53%,54%)] h-1.5 bg-border rounded-full appearance-none cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-gcn-text-tertiary mt-1">
              <span>$0</span>
              <span>$1B+</span>
            </div>
          </div>

          {/* Submit */}
          <div className="text-center">
            <button className="gcn-gold-button-solid w-full py-3.5 text-[15px] rounded-md">
              Activate My Alerts
            </button>
            <p className="text-[12px] text-gcn-text-tertiary mt-3">
              Free forever. Unsubscribe anytime. No spam — only relevant Gulf contracts.
            </p>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default TenderAlerts;
