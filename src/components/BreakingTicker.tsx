const tickerItems = [
  "NEOM awards $2.1B infrastructure contract to Bechtel",
  "Saudi Aramco tenders $450M pipeline works",
  "ADNOC awards LNG facility contract to Technip",
  "Dubai Roads RTA awards $890M metro extension",
  "Qatar announces $1.2B FIFA legacy project tenders",
  "Oman Airports tenders $340M Muscat T2 expansion",
  "KIPCO awards $156M Kuwait City mixed-use tower",
];

const BreakingTicker = () => {
  const content = tickerItems.join(" • ");

  return (
    <div className="w-full h-9 bg-secondary flex items-center overflow-hidden border-l-[3px] border-primary">
      <span className="text-[11px] font-bold text-primary px-4 shrink-0 uppercase tracking-wider">Latest:</span>
      <div className="overflow-hidden flex-1 relative">
        <div className="gcn-ticker-scroll flex items-center whitespace-nowrap">
          <span className="text-[12px] font-body text-muted-foreground">{content}</span>
          <span className="text-primary mx-6">•</span>
          <span className="text-[12px] font-body text-muted-foreground">{content}</span>
          <span className="text-primary mx-6">•</span>
        </div>
      </div>
    </div>
  );
};

export default BreakingTicker;
