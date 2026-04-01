import { Link } from "react-router-dom";

interface ArticleCardProps {
  headline: string;
  value: string;
  client: string;
  contractor: string;
  country: string;
  flag: string;
  category: "award" | "tender" | "epc" | "update";
  timeAgo: string;
  source: string;
}

const pillClass: Record<string, string> = {
  award: "gcn-pill-award",
  tender: "gcn-pill-tender",
  epc: "gcn-pill-epc",
  update: "gcn-pill-update",
};

const pillLabel: Record<string, string> = {
  award: "Contract Award",
  tender: "Tender",
  epc: "EPC Contract",
  update: "Project Update",
};

const ArticleCard = ({ headline, value, client, contractor, country, flag, category, timeAgo, source }: ArticleCardProps) => {
  return (
    <Link to="/article/1" className="block gcn-card group">
      {/* Top row */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className={`gcn-pill ${pillClass[category]}`}>{pillLabel[category]}</span>
          <span className="text-[12px]">{flag}</span>
        </div>
        <span className="text-[11px] font-body text-gcn-text-tertiary">{timeAgo}</span>
      </div>

      {/* Headline */}
      <h3 className="font-heading text-[17px] text-foreground leading-snug mb-2 group-hover:text-primary transition-colors duration-200 line-clamp-2">
        {headline}
      </h3>

      {/* Value */}
      <p className="text-[22px] font-body font-bold text-primary mb-3 gcn-tabular-nums">{value}</p>

      {/* Data row */}
      <div className="grid grid-cols-2 gap-2 mb-3">
        <div>
          <p className="text-[11px] text-gcn-text-tertiary uppercase tracking-wider">Client</p>
          <p className="text-[12px] text-muted-foreground">{client}</p>
        </div>
        <div>
          <p className="text-[11px] text-gcn-text-tertiary uppercase tracking-wider">Contractor</p>
          <p className="text-[12px] text-muted-foreground">{contractor}</p>
        </div>
      </div>

      {/* Source */}
      <div className="flex items-center gap-2 mb-3">
        <div className="w-4 h-4 rounded-full bg-border" />
        <span className="text-[11px] text-gcn-text-tertiary">{source}</span>
        <span className="text-[11px] text-gcn-text-tertiary ml-1">• {flag} {country}</span>
      </div>

      {/* Footer */}
      <div className="border-t border-border pt-3">
        <span className="text-[12px] font-body text-primary group-hover:underline">Read Analysis →</span>
      </div>
    </Link>
  );
};

export default ArticleCard;
