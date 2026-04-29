import Link from "next/link";
import { notFound } from "next/navigation";
import ArticleCard from "@/components/ArticleCard";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { categorySlugMap, countryFlagMap, countryLabelMap, formatUsd } from "@/lib/news";
import { supabase } from "@/lib/supabase";

const PER_PAGE = 20;

export default async function CategoryPage({ params }: { params: Promise<{ type: string; page: string }> }) {
  const { type, page } = await params;
  const category = categorySlugMap[type];
  if (!category) notFound();
  const currentPage = Math.max(1, Number(page) || 1);
  const from = (currentPage - 1) * PER_PAGE;
  const to = from + PER_PAGE - 1;
  const { data: articles, count } = await supabase.from("articles").select("*", { count: "exact" }).eq("is_published", true).eq("category", category).order("published_at", { ascending: false }).range(from, to);
  const totalPages = Math.max(1, Math.ceil((count ?? 0) / PER_PAGE));
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="max-w-[1200px] mx-auto px-4 py-8">
        <h1 className="font-heading text-3xl mb-6">{type.replaceAll("-", " ")}</h1>
        <div className="space-y-4">
          {(articles ?? []).map((a) => (
            <ArticleCard key={a.id} slug={a.slug} headline={a.title} value={formatUsd(a.contract_value_usd)} client={a.client_name ?? "N/A"} contractor={a.contractor_name ?? "N/A"} country={countryLabelMap[a.country ?? "other"]} flag={countryFlagMap[a.country ?? "other"]} category="award" timeAgo={new Date(a.published_at).toLocaleDateString()} source={a.source_name ?? "GCN"} />
          ))}
        </div>
        <div className="flex gap-3 mt-8">
          {currentPage > 1 && <Link href={`/category/${type}/page/${currentPage - 1}`} className="gcn-gold-button">Previous</Link>}
          {currentPage < totalPages && <Link href={`/category/${type}/page/${currentPage + 1}`} className="gcn-gold-button">Next</Link>}
        </div>
      </div>
      <Footer />
    </div>
  );
}
