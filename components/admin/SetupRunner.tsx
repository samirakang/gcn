"use client";

import { useState } from "react";

export default function SetupRunner() {
  const [secret, setSecret] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function runBootstrap() {
    setLoading(true);
    setStatus(null);
    try {
      const res = await fetch("/api/setup/bootstrap", {
        method: "POST",
        headers: { Authorization: `Bearer ${secret}` },
      });
      const body = await res.json();
      if (!res.ok) {
        setStatus(body.error ?? "Bootstrap failed.");
        return;
      }
      const lines = [
        "Bootstrap complete.",
        `Admin email: ${body.adminEmail}`,
        body.adminPassword ? `Temporary password: ${body.adminPassword}` : "Use your existing admin password.",
        "Login at /adminlogin",
      ];
      if (body.ingestion) lines.push(`Ingestion: ${JSON.stringify(body.ingestion)}`);
      setStatus(lines.join("\n"));
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Request failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="gcn-card space-y-4">
      <h2 className="font-heading text-[18px] text-primary">Step 2 — Bootstrap data</h2>
      <p className="text-[13px] text-muted-foreground">
        Enter your <code className="text-primary">CRON_SECRET</code> from <code>.env.local</code> to seed sources,
        create the admin user, demo CMS content, and run external news ingestion.
      </p>
      <input
        type="password"
        value={secret}
        onChange={(e) => setSecret(e.target.value)}
        placeholder="CRON_SECRET"
        className="w-full rounded-md border border-border bg-background px-3 py-2 text-[14px]"
      />
      <button type="button" onClick={runBootstrap} disabled={loading || !secret} className="gcn-gold-button disabled:opacity-60">
        {loading ? "Running…" : "Run Bootstrap"}
      </button>
      {status ? (
        <pre className="text-[12px] text-muted-foreground whitespace-pre-wrap border border-border rounded-md p-3">
          {status}
        </pre>
      ) : null}
    </section>
  );
}
