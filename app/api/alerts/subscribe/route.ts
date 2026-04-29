import { NextResponse } from "next/server";
import { Resend } from "resend";
import { createHmac } from "node:crypto";
import { createServerClient } from "@/lib/supabase";

type SubscribeBody = {
  email?: string;
  countries?: string[];
  categories?: string[];
  min_value?: number;
};

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type AlertSubscriptionsTable = {
  update: (values: {
    countries: string[];
    categories: string[];
    min_value: number;
    is_confirmed: boolean;
  }) => {
    eq: (
      column: "id",
      value: string
    ) => Promise<{ error: { message: string } | null }>;
  };
  insert: (values: {
    email: string;
    countries: string[];
    categories: string[];
    min_value: number;
    is_confirmed: boolean;
  }) => Promise<{ error: { message: string } | null }>;
};

function createConfirmToken(email: string): string {
  const secret = process.env.CRON_SECRET ?? "gcn-confirm-secret";
  const timestamp = Date.now().toString();
  const payload = `${email}|${timestamp}`;
  const sig = createHmac("sha256", secret).update(payload).digest("hex");
  return Buffer.from(`${payload}|${sig}`).toString("base64url");
}

export async function POST(request: Request) {
  const body = (await request.json()) as SubscribeBody;
  const email = body.email?.trim().toLowerCase() ?? "";
  const countries = body.countries ?? [];
  const categories = body.categories ?? [];
  const minValue = Math.max(0, Number(body.min_value ?? 0));

  if (!emailRegex.test(email)) {
    return NextResponse.json({ success: false, error: "Invalid email format" }, { status: 400 });
  }
  if (!countries.length) {
    return NextResponse.json(
      { success: false, error: "Select at least one country" },
      { status: 400 }
    );
  }

  const supabase = createServerClient();
  const { data: existingRaw, error: existingError } = await supabase
    .from("alert_subscriptions")
    .select("id,email")
    .eq("email", email)
    .maybeSingle();
  const existing = existingRaw as { id: string; email: string } | null;

  if (existingError) {
    return NextResponse.json({ success: false, error: existingError.message }, { status: 500 });
  }

  if (existing) {
    const table = supabase.from("alert_subscriptions") as unknown as AlertSubscriptionsTable;
    const { error } = await table
      .update({
        countries,
        categories,
        min_value: minValue,
        is_confirmed: false,
      })
      .eq("id", existing.id);
    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
  } else {
    const table = supabase.from("alert_subscriptions") as unknown as AlertSubscriptionsTable;
    const { error } = await table.insert({
      email,
      countries,
      categories,
      min_value: minValue,
      is_confirmed: false,
    });
    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
  }

  const resendKey = process.env.RESEND_API_KEY;
  if (!resendKey) {
    return NextResponse.json(
      { success: false, error: "Missing RESEND_API_KEY" },
      { status: 500 }
    );
  }

  const token = createConfirmToken(email);
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://gulfcontractnews.com";
  const confirmLink = `${baseUrl}/api/alerts/confirm?token=${encodeURIComponent(token)}`;

  const resend = new Resend(resendKey);
  await resend.emails.send({
    from: "Gulf Contract News <alerts@gulfcontractnews.com>",
    to: email,
    subject: "Confirm your Gulf Contract News alerts",
    html: `
      <div style="font-family:Inter,Arial,sans-serif;line-height:1.6;color:#f2eadf;background:#0b1728;padding:24px;">
        <h2 style="color:#c9a84c;margin-top:0;">Confirm your Gulf Contract News alerts</h2>
        <p>Please confirm your subscription preferences:</p>
        <ul>
          <li><strong>Countries:</strong> ${countries.join(", ")}</li>
          <li><strong>Categories:</strong> ${categories.length ? categories.join(", ") : "All"}</li>
          <li><strong>Minimum value:</strong> $${minValue.toLocaleString()}</li>
        </ul>
        <p>
          <a href="${confirmLink}" style="display:inline-block;padding:10px 14px;background:#c9a84c;color:#0b1728;text-decoration:none;border-radius:6px;font-weight:600;">
            Confirm alerts
          </a>
        </p>
      </div>
    `,
  });

  return NextResponse.json({ success: true });
}
