import { readFileSync } from "node:fs";
import { join } from "node:path";
import SetupRunner from "@/components/admin/SetupRunner";

export const metadata = {
  title: "Project Setup | Gulf Contract News",
  robots: "noindex, nofollow",
};

export default function SetupPage() {
  const sql = readFileSync(
    join(process.cwd(), "supabase/migrations/002_admin_and_external_news.sql"),
    "utf8"
  );

  return (
    <div className="min-h-screen bg-background px-4 py-10">
      <div className="max-w-3xl mx-auto space-y-8">
        <div>
          <h1 className="font-heading text-[28px] text-foreground mb-2">Complete Project Setup</h1>
          <p className="text-[14px] text-muted-foreground">
            Step 1: Run the migration in Supabase SQL Editor. Step 2: Bootstrap data and admin account.
          </p>
        </div>

        <section className="gcn-card space-y-3">
          <h2 className="font-heading text-[18px] text-primary">Step 1 — Run migration in Supabase</h2>
          <ol className="text-[13px] text-muted-foreground list-decimal list-inside space-y-1">
            <li>Open Supabase Dashboard → SQL Editor</li>
            <li>Paste the SQL below and click Run</li>
          </ol>
          <pre className="text-[11px] bg-gcn-navy-light border border-border rounded-md p-4 overflow-x-auto max-h-[320px]">
            {sql}
          </pre>
        </section>

        <SetupRunner />
      </div>
    </div>
  );
}
