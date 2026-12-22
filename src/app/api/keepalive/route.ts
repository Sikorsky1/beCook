import { createClient } from "@supabase/supabase-js";

// Daily Vercel cron (vercel.json): one read of the public recipe catalogue, so Supabase never sees a
// week without activity and pauses the project. Backup of the GitHub workflow «Supabase keepalive»,
// which GitHub disables after 60 days without commits. Only the public key, RLS as «anon», and
// nothing of the row is returned; the hour of CDN cache keeps repeated calls away from the database.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 15;

export async function GET() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  let ok = false;

  if (url && anonKey) {
    try {
      const client = createClient(url, anonKey, {
        auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      });
      const { error } = await client.from("recipes").select("id").limit(1).abortSignal(AbortSignal.timeout(10_000));
      ok = !error;
    } catch {
      ok = false;
    }
  }

  if (!ok) console.error("keepalive", { outcome: "error" });
  return Response.json({ ok }, {
    status: ok ? 200 : 503,
    headers: { "Cache-Control": ok ? "public, max-age=0, s-maxage=3600" : "no-store" },
  });
}
