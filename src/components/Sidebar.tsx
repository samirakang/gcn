const Sidebar = () => {
  return (
    <div className="space-y-5">
      {/* This Week in Numbers */}
      <div className="gcn-card gcn-gold-border-gradient">
        <h3 className="text-[11px] font-body text-primary uppercase tracking-[2px] mb-4 font-semibold">This Week in Numbers</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="font-heading text-[24px] font-bold text-primary gcn-tabular-nums">$18.4B</p>
            <p className="text-[11px] text-gcn-text-tertiary">Total Value</p>
          </div>
          <div>
            <p className="font-heading text-[24px] font-bold text-foreground gcn-tabular-nums">312</p>
            <p className="text-[11px] text-gcn-text-tertiary">Contracts Awarded</p>
          </div>
          <div>
            <p className="font-heading text-[24px] font-bold text-foreground gcn-tabular-nums">$3.1B</p>
            <p className="text-[11px] text-gcn-text-tertiary">Largest Deal</p>
          </div>
          <div>
            <p className="font-heading text-[24px] font-bold text-foreground gcn-tabular-nums">🇸🇦</p>
            <p className="text-[11px] text-gcn-text-tertiary">Most Active</p>
          </div>
        </div>
      </div>

      {/* Trending Projects */}
      <div className="gcn-card">
        <h3 className="text-[11px] font-body text-primary uppercase tracking-[2px] mb-4 font-semibold">Trending Projects</h3>
        <div className="space-y-3">
          {[
            { rank: 1, name: "NEOM The Line Phase 2", flag: "🇸🇦", trend: "↑" },
            { rank: 2, name: "Dubai Creek Tower Restart", flag: "🇦🇪", trend: "↑" },
            { rank: 3, name: "North Field LNG Expansion", flag: "🇶🇦", trend: "→" },
            { rank: 4, name: "Riyadh Metro Phase 3", flag: "🇸🇦", trend: "↑" },
            { rank: 5, name: "Muscat Airport T2", flag: "🇴🇲", trend: "→" },
          ].map((p) => (
            <div key={p.rank} className="flex items-center gap-3 text-[13px]">
              <span className="text-gcn-text-tertiary font-body w-4 text-right gcn-tabular-nums">{p.rank}</span>
              <span className="text-foreground font-body flex-1">{p.name}</span>
              <span>{p.flag}</span>
              <span className="text-primary text-[14px]">{p.trend}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Top Contractors */}
      <div className="gcn-card">
        <h3 className="text-[11px] font-body text-primary uppercase tracking-[2px] mb-4 font-semibold">Top Contractors This Month</h3>
        <div className="space-y-3">
          {[
            { name: "Bechtel", count: 14, value: "$4.8B" },
            { name: "Samsung Engineering", count: 9, value: "$3.2B" },
            { name: "Technip Energies", count: 11, value: "$2.9B" },
            { name: "Jan De Nul", count: 6, value: "$2.1B" },
            { name: "Consolidated Contractors", count: 8, value: "$1.7B" },
          ].map((c) => (
            <div key={c.name} className="flex items-center justify-between text-[13px]">
              <span className="text-foreground font-body">{c.name}</span>
              <div className="flex items-center gap-3">
                <span className="text-gcn-text-tertiary gcn-tabular-nums">{c.count} contracts</span>
                <span className="text-primary font-semibold gcn-tabular-nums">{c.value}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Market Pulse */}
      <div className="gcn-card">
        <h3 className="text-[11px] font-body text-primary uppercase tracking-[2px] mb-4 font-semibold">Market Pulse</h3>
        <div className="space-y-2.5">
          {[
            { country: "KSA", value: "$8.2B", pct: 100 },
            { country: "UAE", value: "$5.1B", pct: 62 },
            { country: "QAT", value: "$3.2B", pct: 39 },
            { country: "KWT", value: "$1.1B", pct: 13 },
            { country: "OMN", value: "$0.6B", pct: 7 },
            { country: "BHR", value: "$0.2B", pct: 2.5 },
          ].map((m) => (
            <div key={m.country} className="flex items-center gap-3 text-[12px]">
              <span className="text-gcn-text-tertiary font-body w-7 shrink-0">{m.country}</span>
              <div className="flex-1 h-2 bg-border rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-500"
                  style={{ width: `${m.pct}%` }}
                />
              </div>
              <span className="text-primary font-semibold gcn-tabular-nums w-12 text-right">{m.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
