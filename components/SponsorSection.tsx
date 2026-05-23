import type { SponsorRow } from "@/lib/homepage-cms";

type Props = {
  sponsors: SponsorRow[];
};

export default function SponsorSection({ sponsors }: Props) {
  if (!sponsors.length) return null;

  return (
    <section className="max-w-[1400px] mx-auto px-4 lg:px-8 py-10 border-t border-border">
      <div className="gcn-section-header mb-6">
        <h2>Corporate Partners</h2>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {sponsors.map((sponsor) => (
          <article key={sponsor.id} className="gcn-card">
            <div className="flex items-start gap-4">
              {sponsor.logo_url ? (
                <img
                  src={sponsor.logo_url}
                  alt={sponsor.name}
                  className="w-14 h-14 object-contain rounded bg-background/50"
                />
              ) : (
                <div className="w-14 h-14 rounded bg-border/60 flex items-center justify-center font-heading text-[18px] text-primary shrink-0">
                  {sponsor.name.charAt(0)}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <h3 className="font-heading text-[16px] text-foreground mb-1">{sponsor.name}</h3>
                {sponsor.description ? (
                  <p className="text-[13px] font-body text-muted-foreground line-clamp-3 mb-2">
                    {sponsor.description}
                  </p>
                ) : null}
                {sponsor.website_url ? (
                  <a
                    href={sponsor.website_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[12px] text-primary hover:underline"
                  >
                    Visit partner →
                  </a>
                ) : null}
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
