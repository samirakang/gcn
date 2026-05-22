import type { ExternalNewsItem } from "@/lib/homepage-cms";

const categoryLabel: Record<string, string> = {
  giga_projects: "Giga Projects",
  energy: "Energy",
  business: "Business",
  market: "Market",
};

type Props = {
  items: ExternalNewsItem[];
};

export default function RegionalMarketWatch({ items }: Props) {
  if (!items.length) return null;

  return (
    <section className="max-w-[1400px] mx-auto px-4 lg:px-8 py-10 border-t border-border">
      <div className="gcn-section-header mb-6">
        <h2>Regional Market Watch</h2>
        <span className="gcn-pill gcn-pill-update shrink-0">External headlines</span>
      </div>
      <p className="text-[13px] font-body text-muted-foreground mb-6 max-w-2xl">
        Aggregated headlines from approved regional sources. Each item links to the original publisher — full
        articles are not reproduced here.
      </p>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <article key={item.id} className="gcn-card flex flex-col h-full">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="gcn-pill gcn-pill-epc text-[10px]">
                {categoryLabel[item.category] ?? item.category}
              </span>
              <time className="text-[11px] text-gcn-text-tertiary shrink-0">
                {new Date(item.published_at).toLocaleDateString(undefined, {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </time>
            </div>
            <h3 className="font-heading text-[16px] text-foreground leading-snug mb-2 line-clamp-2">
              {item.title}
            </h3>
            {item.excerpt ? (
              <p className="text-[13px] font-body text-muted-foreground mb-4 line-clamp-3 flex-1">
                {item.excerpt}
              </p>
            ) : (
              <div className="flex-1" />
            )}
            <div className="mt-auto pt-3 border-t border-border flex items-center justify-between gap-2">
              <span className="text-[11px] text-gcn-text-tertiary">{item.source_name}</span>
              <a
                href={item.original_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[12px] font-body text-primary hover:underline shrink-0"
              >
                Read at source →
              </a>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
