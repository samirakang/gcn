import ArticleCard from "@/components/ArticleCard";
import BreakingTicker from "@/components/BreakingTicker";
import EditorsNote from "@/components/EditorsNote";
import FilterBar from "@/components/FilterBar";
import Footer from "@/components/Footer";
import HeroSection from "@/components/HeroSection";
import HomepageAnnouncementBanner from "@/components/HomepageAnnouncement";
import HomepageCta from "@/components/HomepageCta";
import Navbar from "@/components/Navbar";
import RegionalMarketWatch from "@/components/RegionalMarketWatch";
import Sidebar from "@/components/Sidebar";
import SponsorSection from "@/components/SponsorSection";
import ConfirmedToast from "@/components/ConfirmedToast";
import { getHomepageCmsData } from "@/lib/homepage-cms";
import { countryFlagMap, countryLabelMap, formatUsd, getLatestArticles } from "@/lib/news";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import { Suspense } from "react";

export const revalidate = 300;

function mapCategory(category: string | null): "award" | "tender" | "epc" | "update" {
  if (category === "tender") return "tender";
  if (category === "epc") return "epc";
  if (category === "project_update") return "update";
  return "award";
}

export default async function HomePage() {
  const [articles, cms] = await Promise.all([getLatestArticles(8), getHomepageCmsData()]);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
  const weekAgo = new Date(now);
  weekAgo.setDate(weekAgo.getDate() - 7);
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

  let todayData: { contract_value_usd: number | null }[] = [];
  let weekData: { contract_value_usd: number | null }[] = [];
  let countryCounts: { country: string | null }[] = [];
  let monthData: { country: string | null; contract_value_usd: number | null }[] = [];

  if (isSupabaseConfigured()) {
    try {
      const results = await Promise.all([
        supabase.from("articles").select("contract_value_usd").eq("is_published", true).gte("published_at", today),
        supabase.from("articles").select("contract_value_usd").eq("is_published", true).gte("published_at", weekAgo.toISOString()),
        supabase.from("articles").select("country").eq("is_published", true).gte("published_at", weekAgo.toISOString()),
        supabase.from("articles").select("country, contract_value_usd").eq("is_published", true).gte("published_at", monthStart),
      ]);
      todayData = results[0].data ?? [];
      weekData = results[1].data ?? [];
      countryCounts = results[2].data ?? [];
      monthData = results[3].data ?? [];
    } catch {
      // Supabase unavailable during build or runtime — render with empty stats.
    }
  }

  const totalToday = todayData.reduce((s, a) => s + (a.contract_value_usd ?? 0), 0);
  const totalWeek = weekData.reduce((s, a) => s + (a.contract_value_usd ?? 0), 0);
  const largestDeal = weekData.reduce((m, a) => Math.max(m, a.contract_value_usd ?? 0), 0);
  const countryCounter = countryCounts.reduce<Record<string, number>>((acc, item) => {
    const key = item.country ?? "other";
    acc[key] = (acc[key] ?? 0) + 1;
    return acc;
  }, {});
  const mostActive = Object.entries(countryCounter).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "other";
  const monthByCountry = monthData.reduce<Record<string, number>>((acc, item) => {
    const key = item.country ?? "other";
    acc[key] = (acc[key] ?? 0) + (item.contract_value_usd ?? 0);
    return acc;
  }, {});
  const maxCountryValue = Math.max(...Object.values(monthByCountry), 1);
  const pulse = Object.entries(monthByCountry).map(([country, value]) => ({
    country: country.slice(0, 3).toUpperCase(),
    value: formatUsd(value),
    pct: Math.max(2, Math.round((value / maxCountryValue) * 100)),
  }));

  const tickerItems = (await getLatestArticles(10)).map((a) => ({
    id: a.id,
    text: `${a.contractor_name ?? "Contractor"} wins ${formatUsd(a.contract_value_usd)} ${a.project_name ?? "project"} contract in ${countryLabelMap[a.country ?? "other"]}`,
  }));
  const top = articles[0];

  return (
    <div className="min-h-screen bg-background">
      <Suspense fallback={null}>
        <ConfirmedToast />
      </Suspense>
      <Navbar />
      <BreakingTicker initialItems={tickerItems} />
      <HeroSection
        totalValueToday={formatUsd(totalToday)}
        countToday={(todayData ?? []).length}
        topContractTitle={top?.project_name ?? top?.title}
        topContractValue={formatUsd(top?.contract_value_usd ?? null)}
        topContractClient={top?.client_name ?? "N/A"}
        topContractor={top?.contractor_name ?? "N/A"}
        topCountry={`${countryFlagMap[top?.country ?? "other"]} ${countryLabelMap[top?.country ?? "other"]}`}
        topAwarded={top ? new Date(top.published_at).toLocaleDateString() : "N/A"}
      />
      <HomepageAnnouncementBanner announcement={cms.announcement} />
      <FilterBar />
      <div className="max-w-[1400px] mx-auto px-4 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          <div className="flex-1 min-w-0 lg:w-[55%]">
            <div className="gcn-section-header">
              <h2>Latest Contract Awards</h2>
              <span className="gcn-pill gcn-pill-award shrink-0">{articles.length} new</span>
            </div>
            <div className="space-y-4">
              {articles.length === 0 ? (
                <div className="gcn-card text-muted-foreground">No articles yet.</div>
              ) : (
                articles.map((a) => (
                  <ArticleCard
                    key={a.id}
                    slug={a.slug}
                    headline={a.title}
                    value={formatUsd(a.contract_value_usd)}
                    client={a.client_name ?? "N/A"}
                    contractor={a.contractor_name ?? "N/A"}
                    country={countryLabelMap[a.country ?? "other"]}
                    flag={countryFlagMap[a.country ?? "other"]}
                    category={mapCategory(a.category)}
                    timeAgo={new Date(a.published_at).toLocaleDateString()}
                    source={a.source_name ?? "GCN"}
                  />
                ))
              )}
            </div>
          </div>
          <div className="w-full lg:w-[42%] lg:sticky lg:top-20 lg:self-start">
            <Sidebar weekValue={formatUsd(totalWeek)} weekCount={(weekData ?? []).length} largestDeal={formatUsd(largestDeal)} mostActiveCountry={countryFlagMap[mostActive] ?? "🌍"} pulse={pulse} />
          </div>
        </div>
      </div>
      <RegionalMarketWatch items={cms.externalNews} />
      <EditorsNote settings={cms.settings} />
      <HomepageCta settings={cms.settings} />
      <SponsorSection sponsors={cms.sponsors} />
      <Footer />
    </div>
  );
}
