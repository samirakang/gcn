import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ArticleCard from "@/components/ArticleCard";

const relatedArticles = [
  { slug: "jubail-industrial-city-phase-3-contract-signed", headline: "Jubail Industrial City Phase 3 Contract Signed", value: "$1.4B", client: "RCJY", contractor: "Samsung Engineering", country: "Saudi Arabia", flag: "🇸🇦", category: "epc" as const, timeAgo: "2 hours ago", source: "MEED" },
  { slug: "north-field-lng-expansion-package-4", headline: "North Field LNG Expansion Package 4", value: "$2.8B", client: "QatarEnergy", contractor: "Technip Energies", country: "Qatar", flag: "🇶🇦", category: "epc" as const, timeAgo: "4 hours ago", source: "GCN Bureau" },
  { slug: "abu-dhabi-corniche-waterfront-phase-2", headline: "Abu Dhabi Corniche Waterfront Phase 2", value: "$445M", client: "ADDC", contractor: "Arabtec-BESIX JV", country: "UAE", flag: "🇦🇪", category: "award" as const, timeAgo: "6 hours ago", source: "WAM" },
];

const ArticleDetail = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <article className="max-w-[900px] mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-[12px] font-body mb-6">
          <Link href="/" className="text-primary hover:underline">Home</Link>
          <span className="text-gcn-text-tertiary">›</span>
          <span className="text-primary">Saudi Arabia</span>
          <span className="text-gcn-text-tertiary">›</span>
          <span className="text-gcn-text-tertiary">Contract Awards</span>
        </nav>

        {/* Category + Breaking */}
        <div className="flex items-center gap-2 mb-4">
          <span className="gcn-pill gcn-pill-award">Contract Award</span>
          <span className="gcn-pill border-primary/50 text-primary gcn-pulse-badge">BREAKING</span>
        </div>

        {/* H1 */}
        <h1 className="font-heading text-[30px] lg:text-[36px] text-foreground leading-[1.3] mb-4">
          NEOM Awards $2.1 Billion Infrastructure Contract to Bechtel for The Line Phase 2
        </h1>

        {/* Byline */}
        <div className="flex items-center gap-3 mb-5 flex-wrap">
          <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-[12px] font-bold text-primary">AK</div>
          <div className="text-[13px]">
            <span className="text-foreground font-medium">Ahmad Khalil</span>
            <span className="text-gcn-text-tertiary mx-1">·</span>
            <span className="text-gcn-text-tertiary">Senior Gulf Correspondent</span>
          </div>
          <span className="text-gcn-text-tertiary text-[12px]">·</span>
          <span className="text-gcn-text-tertiary text-[12px]">April 1, 2026</span>
          <span className="text-gcn-text-tertiary text-[12px]">·</span>
          <span className="text-gcn-text-tertiary text-[12px]">5 min read</span>
        </div>

        <div className="h-px bg-primary/30 mb-8" />

        {/* Contract Intelligence Box */}
        <div className="bg-card border border-border rounded-md border-t-[3px] border-t-primary p-6 mb-8">
          <h3 className="text-[11px] font-body text-primary uppercase tracking-[2px] mb-5 font-semibold flex items-center gap-2">
            <span className="w-4 h-0.5 bg-primary inline-block" />
            Contract Intelligence
          </h3>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-5">
            <div>
              <p className="text-[10px] text-gcn-text-tertiary uppercase tracking-wider mb-1">Contract Value</p>
              <p className="font-heading text-[28px] lg:text-[36px] font-bold text-primary gcn-tabular-nums">$2.1 Billion</p>
            </div>
            <div>
              <p className="text-[10px] text-gcn-text-tertiary uppercase tracking-wider mb-1">Client</p>
              <p className="text-[15px] text-foreground font-body">NEOM Company</p>
            </div>
            <div>
              <p className="text-[10px] text-gcn-text-tertiary uppercase tracking-wider mb-1">Contractor</p>
              <p className="text-[15px] text-foreground font-body">Bechtel Corporation</p>
            </div>
            <div>
              <p className="text-[10px] text-gcn-text-tertiary uppercase tracking-wider mb-1">Project Type</p>
              <p className="text-[15px] text-foreground font-body">Infrastructure — <span className="gcn-pill gcn-pill-epc text-[10px] ml-1">EPC</span></p>
            </div>
            <div>
              <p className="text-[10px] text-gcn-text-tertiary uppercase tracking-wider mb-1">Location</p>
              <p className="text-[15px] text-foreground font-body">🇸🇦 Tabuk Region, Saudi Arabia</p>
            </div>
            <div>
              <p className="text-[10px] text-gcn-text-tertiary uppercase tracking-wider mb-1">Awarded</p>
              <p className="text-[15px] text-foreground font-body">March 28, 2026 <span className="text-gcn-text-tertiary text-[12px]">(2 days ago)</span></p>
            </div>
          </div>
        </div>

        {/* Article Body */}
        <div className="space-y-5 mb-12">
          <p className="text-[18px] font-body text-foreground leading-[1.8]">
            In what marks one of the largest single construction contract awards in the Gulf region this year, NEOM Company has formally signed a $2.1 billion engineering, procurement, and construction agreement with Bechtel Corporation for the second phase of The Line's foundational infrastructure.
          </p>
          <p className="text-[16px] font-body text-muted-foreground leading-[1.8]">
            The contract covers the development of critical underground utility networks, transportation tunnels, and foundational structural works spanning approximately 18 kilometers of The Line's planned 170-kilometer linear city. Bechtel will lead a consortium that includes Consolidated Contractors Company (CCC) as a major subcontracting partner.
          </p>
          <p className="text-[16px] font-body text-muted-foreground leading-[1.8]">
            According to sources familiar with the deal, the project will mobilize over 12,000 workers at peak construction and is expected to reach completion by Q3 2028. The scope includes high-capacity water desalination distribution, district cooling networks, smart grid electrical infrastructure, and autonomous transit tunnels.
          </p>
          <p className="text-[16px] font-body text-muted-foreground leading-[1.8]">
            <strong className="text-foreground">Industry analysts note</strong> that this award underscores Saudi Arabia's continued commitment to megaproject delivery despite global construction cost inflation. The contract value represents a 14% premium over initial budget estimates, reflecting the complexity of building at the scale and specification NEOM demands.
          </p>
          <p className="text-[16px] font-body text-muted-foreground leading-[1.8]">
            The award follows NEOM's recent pattern of breaking projects into major packages. Phase 1 infrastructure, awarded to a Samsung Engineering-led joint venture in late 2025, is currently 23% complete. Together, Phases 1 and 2 represent approximately $5.4 billion in committed infrastructure spending for The Line alone.
          </p>
        </div>

        {/* Related */}
        <div className="border-t border-border pt-8">
          <div className="gcn-section-header mb-5">
            <h2>Related Contracts</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {relatedArticles.map((a, i) => (
              <ArticleCard key={i} {...a} />
            ))}
          </div>
        </div>
      </article>

      <Footer />
    </div>
  );
};

export default ArticleDetail;
