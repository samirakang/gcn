import { createServerClient } from "@/lib/supabase";

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 80);
}

export async function upsertContractorProfile(
  contractorName: string | null,
  _articleId: string,
  contractValue: number | null,
  country: string | null
) {
  const normalizedName = contractorName?.trim();
  if (!normalizedName) return;
  const supabase = createServerClient();
  const slug = slugify(normalizedName);
  const { data: existing } = await supabase
    .from("contractors")
    .select("*")
    .eq("name", normalizedName)
    .maybeSingle();

  const nextCountries = new Set(existing?.active_countries ?? []);
  if (country?.trim()) nextCountries.add(country.trim());

  await supabase.from("contractors").upsert(
    {
      name: normalizedName,
      slug,
      total_contract_value: (existing?.total_contract_value ?? 0) + (contractValue ?? 0),
      contract_count: (existing?.contract_count ?? 0) + 1,
      active_countries: Array.from(nextCountries),
      last_contract_date: new Date().toISOString(),
    },
    { onConflict: "name" }
  );
}

export async function upsertProjectProfile(
  projectName: string | null,
  _articleId: string,
  contractValue: number | null,
  country: string | null,
  client: string | null
) {
  const normalizedName = projectName?.trim();
  if (!normalizedName) return;
  const supabase = createServerClient();
  const slug = slugify(normalizedName);
  const { data: existing } = await supabase
    .from("projects")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  await supabase.from("projects").upsert(
    {
      name: normalizedName,
      slug,
      developer: client,
      country,
      total_value: (existing?.total_value ?? 0) + (contractValue ?? 0),
      status: existing?.status ?? "active",
    },
    { onConflict: "slug" }
  );
}
