interface Props {
  totalValueToday: string;
  countToday: number;
  topContractTitle?: string;
  topContractValue?: string;
  topContractClient?: string;
  topContractor?: string;
  topCountry?: string;
  topAwarded?: string;
}

export default function HeroSection({
  totalValueToday,
  countToday,
  topContractTitle = "No contracts yet",
  topContractValue = "N/A",
  topContractClient = "N/A",
  topContractor = "N/A",
  topCountry = "N/A",
  topAwarded = "N/A",
}: Props) {
  return (
    <section className="relative bg-background gcn-grid-pattern">
      <div className="absolute inset-0 gcn-shimmer" />
      <div className="relative max-w-[1400px] mx-auto px-4 lg:px-8 py-10 lg:py-14 flex flex-col lg:flex-row gap-8 items-start">
        <div className="flex-1 min-w-0">
          <h1 className="font-heading text-[32px] lg:text-[42px] text-foreground leading-tight mb-3">Today's Gulf Construction Contracts</h1>
          <p className="text-[15px] font-body text-muted-foreground mb-6">{countToday} new awards and tenders tracked across GCC markets</p>
          <div className="flex items-center gap-6">
            <div>
              <span className="font-heading text-[28px] font-bold text-primary gcn-tabular-nums">{totalValueToday}</span>
              <span className="text-[12px] font-body text-gcn-text-secondary ml-2">total value today</span>
            </div>
            <span className="w-px h-8 bg-border" />
            <div>
              <span className="font-heading text-[28px] font-bold text-primary gcn-tabular-nums">{countToday}</span>
              <span className="text-[12px] font-body text-gcn-text-secondary ml-2">contracts tracked</span>
            </div>
          </div>
        </div>
        <div className="w-full lg:w-[400px] shrink-0 gcn-card gcn-gold-border-gradient">
          <div className="flex items-center gap-2 mb-3">
            <span className="gcn-pill gcn-pill-award text-[10px] uppercase tracking-wider">Contract Award</span>
          </div>
          <p className="text-[13px] font-body text-muted-foreground mb-1">Top Contract Today</p>
          <h3 className="font-heading text-[17px] text-foreground mb-2 leading-snug">{topContractTitle}</h3>
          <p className="font-heading text-[28px] font-bold text-primary mb-3 gcn-tabular-nums">{topContractValue}</p>
          <div className="space-y-1.5 text-[12px] font-body">
            <div className="flex justify-between"><span className="text-gcn-text-tertiary uppercase text-[11px]">Client</span><span className="text-muted-foreground">{topContractClient}</span></div>
            <div className="flex justify-between"><span className="text-gcn-text-tertiary uppercase text-[11px]">Contractor</span><span className="text-muted-foreground">{topContractor}</span></div>
            <div className="flex justify-between"><span className="text-gcn-text-tertiary uppercase text-[11px]">Country</span><span className="text-muted-foreground">{topCountry}</span></div>
            <div className="flex justify-between"><span className="text-gcn-text-tertiary uppercase text-[11px]">Awarded</span><span className="text-muted-foreground">{topAwarded}</span></div>
          </div>
        </div>
      </div>
    </section>
  );
}
