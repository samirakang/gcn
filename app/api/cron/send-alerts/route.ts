import { NextResponse } from "next/server";
import { Resend } from "resend";
import { createServerClient } from "@/lib/supabase";
import { formatUsd } from "@/lib/news";

type AlertArticle = {
  id: string;
  title: string;
  slug: string;
  country: string | null;
  category: string | null;
  contract_value_usd: number | null;
  published_at: string;
  is_published: boolean;
};

type AlertSubscription = {
  id: string;
  email: string;
  countries: string[] | null;
  categories: string[] | null;
  min_value: number;
  is_confirmed: boolean;
};

function isAuthorized(request: Request): boolean {
  const expected = process.env.CRON_SECRET;
  const incoming = request.headers.get("authorization");
  if (!expected || !incoming) return false;
  return incoming === `Bearer ${expected}` || incoming === expected;
}

function countryFlag(country: string | null): string {
  switch (country) {
    case "uae":
      return "🇦🇪";
    case "saudi_arabia":
      return "🇸🇦";
    case "qatar":
      return "🇶🇦";
    case "kuwait":
      return "🇰🇼";
    case "oman":
      return "🇴🇲";
    case "bahrain":
      return "🇧🇭";
    default:
      return "🌍";
  }
}

export async function GET(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  const resendKey = process.env.RESEND_API_KEY;
  if (!resendKey) {
    return NextResponse.json(
      { success: false, error: "Missing RESEND_API_KEY" },
      { status: 500 }
    );
  }

  const resend = new Resend(resendKey);
  const supabase = createServerClient();
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://gulfcontractnews.com";

  const [{ data: articles, error: articlesError }, { data: subscriptions, error: subscriptionsError }] =
    await Promise.all([
      supabase
        .from("articles")
        .select(
          "id,title,slug,country,category,contract_value_usd,published_at,is_published"
        )
        .eq("is_published", true)
        .gte("published_at", since),
      supabase
        .from("alert_subscriptions")
        .select("id,email,countries,categories,min_value,is_confirmed")
        .eq("is_confirmed", true),
    ]);

  if (articlesError) {
    return NextResponse.json({ success: false, error: articlesError.message }, { status: 500 });
  }
  if (subscriptionsError) {
    return NextResponse.json(
      { success: false, error: subscriptionsError.message },
      { status: 500 }
    );
  }
  const typedArticles = (articles ?? []) as AlertArticle[];
  const typedSubscriptions = (subscriptions ?? []) as AlertSubscription[];

  let emailsSent = 0;
  let subscriptionsWithMatches = 0;

  for (const sub of typedSubscriptions) {
    const matches = typedArticles.filter((article) => {
      const countryOk =
        !sub.countries?.length ||
        (article.country ? sub.countries.includes(article.country) : false);
      const categoryOk =
        !sub.categories?.length ||
        (article.category ? sub.categories.includes(article.category) : false);
      const valueOk = (article.contract_value_usd ?? 0) >= (sub.min_value ?? 0);
      return countryOk && categoryOk && valueOk;
    });

    if (!matches.length) continue;
    subscriptionsWithMatches += 1;

    const list = matches
      .map((a) => {
        const flag = countryFlag(a.country);
        const value = formatUsd(a.contract_value_usd);
        const link = `${baseUrl}/news/${a.slug}`;
        return `<li style="margin-bottom:12px;">
          <a href="${link}" style="color:#c9a84c;text-decoration:none;font-weight:600;">${a.title}</a><br/>
          <span>${flag} ${a.country ?? "other"} • ${value}</span>
        </li>`;
      })
      .join("");

    const html = `
      <div style="font-family:Inter,Arial,sans-serif;line-height:1.5;color:#f2eadf;background:#0b1728;padding:24px;">
        <h2 style="color:#c9a84c;margin:0 0 12px;">Your Gulf Contract Alerts</h2>
        <p style="margin:0 0 16px;">New matching contracts published in the last 24 hours:</p>
        <ul style="padding-left:20px;margin:0;">
          ${list}
        </ul>
      </div>
    `;

    try {
      await resend.emails.send({
        from: "Gulf Contract News <alerts@gulfcontractnews.com>",
        to: sub.email,
        subject: `Your daily Gulf contract alerts (${matches.length})`,
        html,
      });
      emailsSent += 1;
    } catch (err) {
      console.error("Failed to send alert email:", sub.email, err);
    }
  }

  return NextResponse.json({
    success: true,
    timestamp: new Date().toISOString(),
    summary: {
      articlesConsidered: typedArticles.length,
      subscriptionsConsidered: typedSubscriptions.length,
      subscriptionsWithMatches,
      emailsSent,
    },
  });
}
