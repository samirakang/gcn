import { config } from "dotenv";
import dns from "node:dns/promises";

config({ path: ".env.local" });

const ref = "zukalxdjrdliutrspcnl";
const pass = process.env.SUPABASE_DB_PASSWORD;
const enc = encodeURIComponent(pass);
const pg = await import("pg");

async function tryConn(label, connectionString) {
  const client = new pg.default.Client({
    connectionString,
    ssl: { rejectUnauthorized: false },
  });
  try {
    await client.connect();
    await client.query("select 1");
    await client.end();
    console.log("OK", label);
    return connectionString;
  } catch (e) {
    try {
      await client.end();
    } catch {}
    console.log("FAIL", label, (e.message ?? e).slice(0, 120));
    return null;
  }
}

const regions = [
  "us-east-1",
  "us-west-1",
  "eu-west-1",
  "eu-central-1",
  "ap-southeast-1",
  "ap-northeast-1",
  "ap-south-1",
  "sa-east-1",
  "me-central-1",
  "me-west-1",
];

const tries = [
  ["txn-pooler", `postgresql://postgres:${enc}@db.${ref}.supabase.co:6543/postgres`],
];

for (const region of regions) {
  const pooler = `aws-0-${region}.pooler.supabase.com`;
  tries.push(
    [`session-${region}-postgres`, `postgresql://postgres:${enc}@${pooler}:5432/postgres`],
    [`session-${region}-ref`, `postgresql://postgres.${ref}:${enc}@${pooler}:5432/postgres`],
    [`txn-${region}-postgres`, `postgresql://postgres:${enc}@${pooler}:6543/postgres`],
    [`txn-${region}-ref`, `postgresql://postgres.${ref}:${enc}@${pooler}:6543/postgres`]
  );
}

try {
  const ips = await dns.resolve4(`db.${ref}.supabase.co`);
  for (const ip of ips) {
    tries.push([`direct-ipv4-${ip}`, `postgresql://postgres:${enc}@${ip}:5432/postgres`]);
  }
} catch (e) {
  console.log("dns4 unavailable", e.message);
}

for (const [label, cs] of tries) {
  const ok = await tryConn(label, cs);
  if (ok) {
    console.log("USE:", cs.replace(pass, "***"));
    process.exit(0);
  }
}

process.exit(1);
