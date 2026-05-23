import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ArticleCard from "@/components/ArticleCard";
import { countryFlagMap, countryLabelMap, formatUsd } from "@/lib/news";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";

export const revalidate = 300;

export async function generateStaticParams() {
  if (!isSupabaseConfigured()) return [];

  try {
    const { data } = await supabase.from("articles").select("slug").eq("is_published", true);
    return (data ?? []).map((a) => ({ slug: a.slug }));
  } catch {
    return [];
  }
}

async function getArticle(slug: string) {
  const { data } = await supabase.from("articles").select("*").eq("slug", slug).eq("is_published", true).maybeSingle();
  return data;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) return { title: "Not found | Gulf Contract News" };
  return {
    title: `${article.title} | Gulf Contract News`,
    description: article.meta_description ?? article.summary ?? "",
    openGraph: {
      title: article.title,
      description: article.meta_description ?? article.summary ?? "",
      url: `https://gulfcontractnews.com/news/${slug}`,
      siteName: "Gulf Contract News",
      type: "article",
      publishedTime: article.published_at,
    },
    alternates: { canonical: `https://gulfcontractnews.com/news/${slug}` },
  };
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) notFound();

  const { data: related } = await supabase
    .from("articles")
    .select("*")
    .eq("is_published", true)
    .neq("id", article.id)
    .or(`country.eq.${article.country},category.eq.${article.category}`)
    .order("published_at", { ascending: false })
    .limit(3);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: article.title,
    datePublished: article.published_at,
    dateModified: article.published_at,
    author: { "@type": "Person", name: article.author_name ?? "Gulf Contract News Staff", jobTitle: "Senior Gulf Correspondent" },
    publisher: { "@type": "Organization", name: "Gulf Contract News", logo: { "@type": "ImageObject", url: "https://gulfcontractnews.com/logo.png" } },
    description: article.meta_description ?? "",
    mainEntityOfPage: { "@type": "WebPage", "@id": `https://gulfcontractnews.com/news/${article.slug}` },
  };
  const articleCountrySlug =
    article.country === "saudi_arabia" ? "saudi-arabia" : article.country ?? "other";
  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://gulfcontractnews.com" },
      {
        "@type": "ListItem",
        position: 2,
        name: countryLabelMap[article.country ?? "other"] ?? "Country",
        item: `https://gulfcontractnews.com/country/${articleCountrySlug}`,
      },
      { "@type": "ListItem", position: 3, name: article.title },
    ],
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <article className="max-w-[900px] mx-auto px-4 py-8">
        <h1 className="font-heading text-[30px] lg:text-[36px] text-foreground leading-[1.3] mb-4">{article.title}</h1>
        <div className="bg-card border border-border rounded-md border-t-[3px] border-t-primary p-6 mb-8">
          <h3 className="text-[11px] font-body text-primary uppercase tracking-[2px] mb-5 font-semibold">Contract Intelligence</h3>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-5">
            <div><p className="text-[10px] text-gcn-text-tertiary uppercase tracking-wider mb-1">Contract Value</p><p className="font-heading text-[28px] lg:text-[36px] font-bold text-primary gcn-tabular-nums">{formatUsd(article.contract_value_usd)}</p></div>
            <div><p className="text-[10px] text-gcn-text-tertiary uppercase tracking-wider mb-1">Client</p><p className="text-[15px] text-foreground font-body">{article.client_name ?? "N/A"}</p></div>
            <div><p className="text-[10px] text-gcn-text-tertiary uppercase tracking-wider mb-1">Contractor</p><p className="text-[15px] text-foreground font-body">{article.contractor_name ?? "N/A"}</p></div>
          </div>
        </div>
        <p className="text-[16px] font-body text-muted-foreground leading-[1.8] mb-12">{article.summary ?? "No summary yet."}</p>
        <div className="border-t border-border pt-8">
          <div className="gcn-section-header mb-5"><h2>Related Contracts</h2></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {(related ?? []).map((a) => (
              <ArticleCard key={a.id} slug={a.slug} headline={a.title} value={formatUsd(a.contract_value_usd)} client={a.client_name ?? "N/A"} contractor={a.contractor_name ?? "N/A"} country={countryLabelMap[a.country ?? "other"]} flag={countryFlagMap[a.country ?? "other"]} category="award" timeAgo={new Date(a.published_at).toLocaleDateString()} source={a.source_name ?? "GCN"} />
            ))}
          </div>
        </div>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
        />
      </article>
      <Footer />
    </div>
  );
}
