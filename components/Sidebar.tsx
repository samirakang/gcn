interface PulseItem {
  country: string;
  value: string;
  pct: number;
}

interface Props {
  weekValue: string;
  weekCount: number;
  largestDeal: string;
  mostActiveCountry: string;
  pulse: PulseItem[];
}

export default function Sidebar({ weekValue, weekCount, largestDeal, mostActiveCountry, pulse }: Props) {
  return (
    <div className="space-y-5">
      <div className="gcn-card gcn-gold-border-gradient">
        <h3 className="text-[11px] font-body text-primary uppercase tracking-[2px] mb-4 font-semibold">This Week in Numbers</h3>
        <div className="grid grid-cols-2 gap-4">
          <div><p className="font-heading text-[24px] font-bold text-primary gcn-tabular-nums">{weekValue}</p><p className="text-[11px] text-gcn-text-tertiary">Total Value</p></div>
          <div><p className="font-heading text-[24px] font-bold text-foreground gcn-tabular-nums">{weekCount}</p><p className="text-[11px] text-gcn-text-tertiary">Contracts Awarded</p></div>
          <div><p className="font-heading text-[24px] font-bold text-foreground gcn-tabular-nums">{largestDeal}</p><p className="text-[11px] text-gcn-text-tertiary">Largest Deal</p></div>
          <div><p className="font-heading text-[24px] font-bold text-foreground gcn-tabular-nums">{mostActiveCountry}</p><p className="text-[11px] text-gcn-text-tertiary">Most Active</p></div>
        </div>
      </div>
      <div className="gcn-card">
        <h3 className="text-[11px] font-body text-primary uppercase tracking-[2px] mb-4 font-semibold">Market Pulse</h3>
        <div className="space-y-2.5">
          {pulse.map((m) => (
            <div key={m.country} className="flex items-center gap-3 text-[12px]">
              <span className="text-gcn-text-tertiary font-body w-7 shrink-0">{m.country}</span>
              <div className="flex-1 h-2 bg-border rounded-full overflow-hidden">
                <div className="h-full rounded-full bg-primary transition-all duration-500" style={{ width: `${m.pct}%` }} />
              </div>
              <span className="text-primary font-semibold gcn-tabular-nums w-12 text-right">{m.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
