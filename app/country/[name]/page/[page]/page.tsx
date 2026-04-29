import Link from "next/link";
import { notFound } from "next/navigation";
import ArticleCard from "@/components/ArticleCard";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { countryFlagMap, countryLabelMap, countrySlugMap, formatUsd } from "@/lib/news";
import { supabase } from "@/lib/supabase";

const PER_PAGE = 20;

export default async function CountryPage({ params }: { params: Promise<{ name: string; page: string }> }) {
  const { name, page } = await params;
  const country = countrySlugMap[name];
  if (!country) notFound();
  const currentPage = Math.max(1, Number(page) || 1);
  const from = (currentPage - 1) * PER_PAGE;
  const to = from + PER_PAGE - 1;

  const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString();
  const [{ data: articles, count }, { data: monthRows }] = await Promise.all([
    supabase.from("articles").select("*", { count: "exact" }).eq("is_published", true).eq("country", country).order("published_at", { ascending: false }).range(from, to),
    supabase.from("articles").select("contract_value_usd, contractor_name").eq("is_published", true).eq("country", country).gte("published_at", monthStart),
  ]);

  const totalValue = (monthRows ?? []).reduce((s, a) => s + (a.contract_value_usd ?? 0), 0);
  const contractorCount = (monthRows ?? []).reduce<Record<string, number>>((acc, row) => {
    const key = row.contractor_name ?? "Unknown";
    acc[key] = (acc[key] ?? 0) + 1;
    return acc;
  }, {});
  const topContractor = Object.entries(contractorCount).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "N/A";
  const totalPages = Math.max(1, Math.ceil((count ?? 0) / PER_PAGE));
  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://gulfcontractnews.com" },
      {
        "@type": "ListItem",
        position: 2,
        name: countryLabelMap[country] ?? "Country",
        item: `https://gulfcontractnews.com/country/${name}`,
      },
    ],
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="max-w-[1200px] mx-auto px-4 py-8">
        <h1 className="font-heading text-3xl mb-2">{countryFlagMap[country]} {countryLabelMap[country]}</h1>
        <p className="text-muted-foreground mb-6">This month: {formatUsd(totalValue)} across {(monthRows ?? []).length} contracts. Top contractor: {topContractor}</p>
        <div className="space-y-4">
          {(articles ?? []).map((a) => (
            <ArticleCard key={a.id} slug={a.slug} headline={a.title} value={formatUsd(a.contract_value_usd)} client={a.client_name ?? "N/A"} contractor={a.contractor_name ?? "N/A"} country={countryLabelMap[a.country ?? "other"]} flag={countryFlagMap[a.country ?? "other"]} category="award" timeAgo={new Date(a.published_at).toLocaleDateString()} source={a.source_name ?? "GCN"} />
          ))}
        </div>
        <div className="flex gap-3 mt-8">
          {currentPage > 1 && <Link href={`/country/${name}/page/${currentPage - 1}`} className="gcn-gold-button">Previous</Link>}
          {currentPage < totalPages && <Link href={`/country/${name}/page/${currentPage + 1}`} className="gcn-gold-button">Next</Link>}
        </div>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
        />
      </div>
      <Footer />
    </div>
  );
}
