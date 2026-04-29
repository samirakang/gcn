import { NextResponse } from "next/server";
import { createHmac } from "node:crypto";
import { createServerClient } from "@/lib/supabase";

type AlertSubscriptionUpdater = {
  from: (table: "alert_subscriptions") => {
    update: (values: { is_confirmed: boolean }) => {
      eq: (
        column: "email",
        value: string
      ) => Promise<{ error: { message: string } | null }>;
    };
  };
};

function parseAndVerifyToken(token: string): { email: string } | null {
  try {
    const decoded = Buffer.from(token, "base64url").toString("utf8");
    const [email, timestamp, signature] = decoded.split("|");
    if (!email || !timestamp || !signature) return null;
    const secret = process.env.CRON_SECRET ?? "gcn-confirm-secret";
    const payload = `${email}|${timestamp}`;
    const expectedSig = createHmac("sha256", secret).update(payload).digest("hex");
    if (expectedSig !== signature) return null;
    return { email };
  } catch {
    return null;
  }
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const token = url.searchParams.get("token");
  if (!token) {
    return NextResponse.json({ success: false, error: "Missing token" }, { status: 400 });
  }

  const verified = parseAndVerifyToken(token);
  if (!verified) {
    return NextResponse.json({ success: false, error: "Invalid token" }, { status: 400 });
  }

  const supabase = createServerClient() as unknown as AlertSubscriptionUpdater;
  const { error } = await supabase
    .from("alert_subscriptions")
    .update({ is_confirmed: true })
    .eq("email", verified.email);

  if (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }

  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://gulfcontractnews.com";
  return NextResponse.redirect(`${baseUrl}/?confirmed=true`);
}
