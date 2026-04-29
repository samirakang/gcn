export interface RawFeedArticle {
  title: string;
  description: string;
  sourceName: string;
  originalUrl: string;
  publishedAt: string;
}

export interface EnrichedArticle {
  title: string;
  slug: string;
  summary: string;
  original_url: string;
  source_name: string;
  published_at: string;
  country:
    | "uae"
    | "saudi_arabia"
    | "qatar"
    | "kuwait"
    | "oman"
    | "bahrain"
    | "other";
  category:
    | "contract_award"
    | "tender"
    | "project_update"
    | "epc"
    | "dredging"
    | "infrastructure"
    | "real_estate"
    | "company_news";
  contract_value_usd: number | null;
  client_name: string | null;
  contractor_name: string | null;
  project_name: string | null;
  meta_description: string | null;
  author_name: string;
  is_published: boolean;
}

type ClaudeEnrichmentResponse = {
  is_gulf_construction: boolean;
  country:
    | "uae"
    | "saudi_arabia"
    | "qatar"
    | "kuwait"
    | "oman"
    | "bahrain"
    | "other";
  category:
    | "contract_award"
    | "tender"
    | "project_update"
    | "epc"
    | "dredging"
    | "infrastructure"
    | "real_estate"
    | "company_news";
  contract_value_usd: number | null;
  client_name: string | null;
  contractor_name: string | null;
  project_name: string | null;
  summary: string;
  meta_description: string;
  slug: string;
};

const systemPrompt =
  "You are an expert analyst of Gulf Cooperation Council (GCC) construction and infrastructure markets with 20 years experience. Analyze articles and return strict JSON only.";

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60) || "article";
}

function inferCountry(text: string): EnrichedArticle["country"] {
  const t = text.toLowerCase();
  if (t.includes("saudi")) return "saudi_arabia";
  if (t.includes("uae") || t.includes("dubai") || t.includes("abu dhabi")) return "uae";
  if (t.includes("qatar")) return "qatar";
  if (t.includes("kuwait")) return "kuwait";
  if (t.includes("oman") || t.includes("muscat")) return "oman";
  if (t.includes("bahrain")) return "bahrain";
  return "other";
}

function fallbackEnrichment(raw: RawFeedArticle): EnrichedArticle | null {
  const text = `${raw.title} ${raw.description}`.toLowerCase();
  const hasGulfSignal =
    /(saudi|uae|dubai|abu dhabi|qatar|kuwait|oman|bahrain|gcc|middle east)/i.test(text);
  const hasConstructionSignal =
    /(construction|contract|tender|epc|infrastructure|project|award|development)/i.test(text);
  if (!hasGulfSignal || !hasConstructionSignal) return null;
  const summary = `${raw.title}. ${raw.description}`.trim().slice(0, 900);
  return {
    title: raw.title,
    slug: slugify(raw.title),
    summary,
    original_url: raw.originalUrl,
    source_name: raw.sourceName,
    published_at: raw.publishedAt,
    country: inferCountry(text),
    category: "company_news",
    contract_value_usd: null,
    client_name: null,
    contractor_name: null,
    project_name: null,
    meta_description: summary.slice(0, 155),
    author_name: "Gulf Contract News Staff",
    is_published: true,
  };
}

export async function enrichArticle(raw: RawFeedArticle): Promise<EnrichedArticle | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error("Missing GEMINI_API_KEY");
    return null;
  }

  try {
    const userPrompt = `Analyze this article and return ONLY valid JSON. No markdown fences, no prose.

Title: ${raw.title}
Content: ${raw.description}
Source: ${raw.sourceName}

JSON format:
{
  is_gulf_construction: boolean,
  country: uae|saudi_arabia|qatar|kuwait|
           oman|bahrain|other,
  category: contract_award|tender|
            project_update|epc|dredging|
            infrastructure|real_estate|
            company_news,
  contract_value_usd: number or null,
  client_name: string or null,
  contractor_name: string or null,
  project_name: string or null,
  summary: 120-180 word analysis with Gulf market 
           context why this contract matters,
  meta_description: max 155 chars SEO summary,
  slug: url-friendly-slug-max-60-chars
}`;

    let response: Response | null = null;
    for (let attempt = 0; attempt < 3; attempt += 1) {
      response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            contents: [
              {
                role: "user",
                parts: [{ text: `${systemPrompt}\n\n${userPrompt}` }],
              },
            ],
            generationConfig: {
              temperature: 0,
              topK: 1,
              topP: 0,
              maxOutputTokens: 1600,
              responseMimeType: "application/json",
            },
          }),
        }
      );
      if (response.ok) break;
      if (response.status !== 429 || attempt === 2) {
        console.error("Gemini enrichment request failed:", response.status, response.statusText);
        return fallbackEnrichment(raw);
      }
      await sleep(1000 * (attempt + 1));
    }
    if (!response || !response.ok) {
      return fallbackEnrichment(raw);
    }
    const payload = (await response.json()) as {
      candidates?: Array<{
        content?: {
          parts?: Array<{ text?: string }>;
        };
      }>;
    };
    const text = payload.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("").trim();
    if (!text) {
      console.error("Gemini enrichment returned empty content");
      return fallbackEnrichment(raw);
    }
    const sanitized = text.replace(/^```json\s*/i, "").replace(/^```\s*/i, "").replace(/\s*```$/, "");
    let parsed: ClaudeEnrichmentResponse;
    try {
      parsed = JSON.parse(sanitized) as ClaudeEnrichmentResponse;
    } catch (parseError) {
      console.error("Failed to parse enrichment JSON:", parseError, sanitized);
      return fallbackEnrichment(raw);
    }

    if (!parsed.is_gulf_construction) {
      return null;
    }

    return {
      title: raw.title,
      slug: parsed.slug,
      summary: parsed.summary,
      original_url: raw.originalUrl,
      source_name: raw.sourceName,
      published_at: raw.publishedAt,
      country: parsed.country,
      category: parsed.category,
      contract_value_usd: parsed.contract_value_usd,
      client_name: parsed.client_name,
      contractor_name: parsed.contractor_name,
      project_name: parsed.project_name,
      meta_description: parsed.meta_description,
      author_name: "Gulf Contract News Staff",
      is_published: true,
    };
  } catch (error) {
    console.error("Gemini enrichment failed:", error);
    return fallbackEnrichment(raw);
  }
}
