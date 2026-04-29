import Navbar from "@/components/Navbar";
import BreakingTicker from "@/components/BreakingTicker";
import HeroSection from "@/components/HeroSection";
import FilterBar from "@/components/FilterBar";
import ArticleCard from "@/components/ArticleCard";
import Sidebar from "@/components/Sidebar";
import Footer from "@/components/Footer";

const articles = [
  { slug: "dubai-metro-route-2020-extension-awarded-alstom-orascom-jv", headline: "Dubai Metro Route 2020 Extension Awarded to Alstom-Orascom JV", value: "$890M", client: "RTA Dubai", contractor: "Alstom-Orascom JV", country: "UAE", flag: "🇦🇪", category: "award" as const, timeAgo: "1 hour ago", source: "GCN Bureau" },
  { slug: "jubail-industrial-city-phase-3-contract-signed-samsung-engineering", headline: "Jubail Industrial City Phase 3 Contract Signed with Samsung Engineering", value: "$1.4B", client: "RCJY", contractor: "Samsung Engineering", country: "Saudi Arabia", flag: "🇸🇦", category: "epc" as const, timeAgo: "2 hours ago", source: "MEED" },
  { slug: "muscat-airport-expansion-t2-contract-awarded", headline: "Muscat Airport Expansion T2 Contract Awarded", value: "$340M", client: "Oman Airports", contractor: "Consolidated Contractors", country: "Oman", flag: "🇴🇲", category: "award" as const, timeAgo: "3 hours ago", source: "ONA" },
  { slug: "north-field-lng-expansion-package-4-goes-technip-energies", headline: "North Field LNG Expansion Package 4 Goes to Technip Energies", value: "$2.8B", client: "QatarEnergy", contractor: "Technip Energies", country: "Qatar", flag: "🇶🇦", category: "epc" as const, timeAgo: "4 hours ago", source: "GCN Bureau" },
  { slug: "kuwait-city-mixed-use-tower-tender-announced-kipco", headline: "Kuwait City Mixed-Use Tower Tender Announced by KIPCO", value: "$156M", client: "KIPCO", contractor: "Kharafi National", country: "Kuwait", flag: "🇰🇼", category: "tender" as const, timeAgo: "5 hours ago", source: "KUNA" },
  { slug: "abu-dhabi-corniche-waterfront-phase-2-infrastructure-works", headline: "Abu Dhabi Corniche Waterfront Phase 2 Infrastructure Works", value: "$445M", client: "ADDC", contractor: "Arabtec-BESIX JV", country: "UAE", flag: "🇦🇪", category: "award" as const, timeAgo: "6 hours ago", source: "WAM" },
  { slug: "bahrain-international-circuit-upgrade-project-awarded", headline: "Bahrain International Circuit Upgrade Project Awarded", value: "$78M", client: "BIC", contractor: "Dutco Balfour Beatty", country: "Bahrain", flag: "🇧🇭", category: "update" as const, timeAgo: "7 hours ago", source: "BNA" },
  { slug: "neom-sindalah-island-marine-works-mega-contract-signed", headline: "NEOM Sindalah Island Marine Works Mega-Contract Signed", value: "$3.1B", client: "NEOM Company", contractor: "Jan De Nul", country: "Saudi Arabia", flag: "🇸🇦", category: "award" as const, timeAgo: "8 hours ago", source: "SPA" },
];

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <BreakingTicker initialItems={[]} />
      <HeroSection totalValueToday="$0" countToday={articles.length} />
      <FilterBar />

      {/* Main content */}
      <div className="max-w-[1400px] mx-auto px-4 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Left column */}
          <div className="flex-1 min-w-0 lg:w-[55%]">
            <div className="gcn-section-header">
              <h2>Latest Contract Awards</h2>
              <span className="gcn-pill gcn-pill-award shrink-0">{articles.length} new</span>
            </div>
            <div className="space-y-4">
              {articles.map((a, i) => (
                <ArticleCard key={i} {...a} />
              ))}
            </div>
          </div>

          {/* Right column */}
          <div className="w-full lg:w-[42%] lg:sticky lg:top-20 lg:self-start">
            <Sidebar
              weekValue="$0"
              weekCount={articles.length}
              largestDeal="$0"
              mostActiveCountry="🇦🇪"
              pulse={[
                { country: "UAE", value: "$0", pct: 10 },
                { country: "KSA", value: "$0", pct: 10 },
                { country: "QAT", value: "$0", pct: 10 },
              ]}
            />
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Index;
