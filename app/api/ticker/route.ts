import { NextResponse } from "next/server";
import { countryLabelMap, formatUsd, getLatestArticles } from "@/lib/news";

export async function GET() {
  const articles = await getLatestArticles(10);
  const items = articles.map((a) => ({
    id: a.id,
    text: `${a.contractor_name ?? "Contractor"} wins ${formatUsd(a.contract_value_usd)} ${a.project_name ?? "project"} contract in ${countryLabelMap[a.country ?? "other"]}`,
  }));
  return NextResponse.json({ items });
}
