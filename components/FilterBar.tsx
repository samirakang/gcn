"use client";

import { useState } from "react";

export default function FilterBar() {
  const [activeCountry, setActiveCountry] = useState("All GCC");
  const [activeType, setActiveType] = useState("All Types");
  const countries = ["All GCC", "UAE", "Saudi Arabia", "Qatar", "Kuwait", "Oman", "Bahrain"];
  const types = ["All Types", "Contract Award", "Tender", "EPC Contract", "Dredging", "Infrastructure", "Real Estate"];
  return (
    <div className="border-b border-border bg-background">
      <div className="max-w-[1400px] mx-auto px-4 lg:px-8">
        <div className="flex items-center gap-2 py-2 overflow-x-auto scrollbar-hide">
          {countries.map((c) => (
            <button key={c} onClick={() => setActiveCountry(c)} className={`gcn-filter-pill ${activeCountry === c ? "active" : ""}`}>{c}</button>
          ))}
        </div>
        <div className="flex items-center gap-2 pb-2 overflow-x-auto scrollbar-hide">
          {types.map((t) => (
            <button key={t} onClick={() => setActiveType(t)} className={`gcn-filter-pill text-[12px] py-1 ${activeType === t ? "active" : ""}`}>{t}</button>
          ))}
        </div>
      </div>
    </div>
  );
}
