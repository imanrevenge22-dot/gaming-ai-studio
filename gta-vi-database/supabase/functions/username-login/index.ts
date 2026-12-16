// Deploy as a Supabase Edge Function with verify_jwt=false.
// Configure secrets: SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": Deno.env.get("SITE_ORIGIN") ?? "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405, headers: cors });

  try {
    const { username, password } = await req.json();
    if (typeof username !== "string" || typeof password !== "string" ||
        !/^[A-Za-z0-9_]{3,24}$/.test(username) || password.length < 8 || password.length > 128) {
      return new Response(JSON.stringify({ error: "نام کاربری یا رمز عبور نامعتبر است." }), { status: 400, headers: cors });
    }

    const url = Deno.env.get("SUPABASE_URL")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const admin = createClient(url, serviceKey, { auth: { persistSession: false } });
    const { data: profile } = await admin.from("profiles").select("id")
      .ilike("username", username).maybeSingle();

    if (!profile) {
      return new Response(JSON.stringify({ error: "نام کاربری یا رمز عبور اشتباه است." }), { status: 401, headers: cors });
    }
    const { data: userData, error: userError } = await admin.auth.admin.getUserById(profile.id);
    if (userError || !userData.user?.email) {
      return new Response(JSON.stringify({ error: "ورود ممکن نشد. دوباره تلاش کن." }), { status: 401, headers: cors });
    }
    const client = createClient(url, anonKey, { auth: { persistSession: false } });
    const { data, error } = await client.auth.signInWithPassword({ email: userData.user.email, password });
    if (error || !data.session) {
      return new Response(JSON.stringify({ error: "نام کاربری یا رمز عبور اشتباه است." }), { status: 401, headers: cors });
    }
    return new Response(JSON.stringify({ access_token: data.session.access_token, refresh_token: data.session.refresh_token, token_type: "bearer", expires_in: data.session.expires_in, user: { id: data.user.id, email: data.user.email } }), { status: 200, headers: cors });
  } catch {
    return new Response(JSON.stringify({ error: "درخواست نامعتبر است." }), { status: 400, headers: cors });
  }
});
