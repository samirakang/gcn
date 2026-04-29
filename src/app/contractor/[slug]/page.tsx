import ArticleCard from "@/components/ArticleCard";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { countryFlagMap, countryLabelMap, formatUsd } from "@/lib/news";
import { supabase } from "@/lib/supabase";
import { notFound } from "next/navigation";

export default async function ContractorPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { data: contractor } = await supabase.from("contractors").select("*").eq("slug", slug).maybeSingle();
  if (!contractor) notFound();
  const { data: articles } = await supabase.from("articles").select("*").eq("is_published", true).eq("contractor_name", contractor.name).order("published_at", { ascending: false });
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="max-w-[1200px] mx-auto px-4 py-8">
        <h1 className="font-heading text-3xl mb-2">{contractor.name}</h1>
        <p className="text-muted-foreground mb-6">{formatUsd(contractor.total_contract_value)} total • {contractor.contract_count} contracts • {(contractor.active_countries ?? []).join(", ")}</p>
        <div className="space-y-4">
          {(articles ?? []).map((a) => (
            <ArticleCard key={a.id} slug={a.slug} headline={a.title} value={formatUsd(a.contract_value_usd)} client={a.client_name ?? "N/A"} contractor={a.contractor_name ?? "N/A"} country={countryLabelMap[a.country ?? "other"]} flag={countryFlagMap[a.country ?? "other"]} category="award" timeAgo={new Date(a.published_at).toLocaleDateString()} source={a.source_name ?? "GCN"} />
          ))}
        </div>
      </div>
      <Footer />
    </div>
  );
}
