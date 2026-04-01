import { useState } from "react";

const countries = [
  { label: "All GCC", flag: "" },
  { label: "UAE", flag: "🇦🇪" },
  { label: "Saudi Arabia", flag: "🇸🇦" },
  { label: "Qatar", flag: "🇶🇦" },
  { label: "Kuwait", flag: "🇰🇼" },
  { label: "Oman", flag: "🇴🇲" },
  { label: "Bahrain", flag: "🇧🇭" },
];

const types = ["All Types", "Contract Award", "Tender", "EPC Contract", "Dredging", "Infrastructure", "Real Estate"];

const FilterBar = () => {
  const [activeCountry, setActiveCountry] = useState("All GCC");
  const [activeType, setActiveType] = useState("All Types");

  return (
    <div className="border-b border-border bg-background">
      <div className="max-w-[1400px] mx-auto px-4 lg:px-8">
        {/* Country row */}
        <div className="flex items-center gap-2 py-2 overflow-x-auto scrollbar-hide">
          {countries.map((c) => (
            <button
              key={c.label}
              onClick={() => setActiveCountry(c.label)}
              className={`gcn-filter-pill ${activeCountry === c.label ? "active" : ""}`}
            >
              {c.flag && <span>{c.flag}</span>}
              {c.label}
            </button>
          ))}
          {/* Value filter */}
          <div className="ml-auto shrink-0">
            <select className="bg-transparent text-[13px] font-body text-muted-foreground border border-border rounded-md px-3 py-1.5 outline-none focus:border-primary">
              <option>All Values</option>
              <option>Under $10M</option>
              <option>$10M–$100M</option>
              <option>$100M–$1B</option>
              <option>Over $1B</option>
            </select>
          </div>
        </div>
        {/* Type row */}
        <div className="flex items-center gap-2 pb-2 overflow-x-auto scrollbar-hide">
          {types.map((t) => (
            <button
              key={t}
              onClick={() => setActiveType(t)}
              className={`gcn-filter-pill text-[12px] py-1 ${activeType === t ? "active" : ""}`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default FilterBar;
