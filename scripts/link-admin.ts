/**
 * Link a Supabase Auth user to admin_profiles.
 *
 * Usage:
 *   ADMIN_USER_ID=<uuid-from-auth-users> npx ts-node scripts/link-admin.ts
 */
import { createClient } from "@supabase/supabase-js";

async function run() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const userId = process.env.ADMIN_USER_ID;

  if (!url || !key || !userId) {
    console.error("Set NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, and ADMIN_USER_ID.");
    process.exit(1);
  }

  const supabase = createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const { data, error } = await supabase
    .from("admin_profiles")
    .upsert({ user_id: userId, role: "admin" }, { onConflict: "user_id" })
    .select("id, user_id, role")
    .single();

  if (error) {
    console.error("Failed to link admin:", error.message);
    process.exit(1);
  }

  console.log("Admin profile linked:", data);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
