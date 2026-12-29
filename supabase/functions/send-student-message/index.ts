import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3";

const FROM_EMAIL = Deno.env.get("MESSAGE_FROM_EMAIL") ?? "Rekenslim <info@rekenslim.nl>";

const BodySchema = z.object({
  to: z.string().trim().email().max(250),
  subject: z.string().trim().min(1).max(200),
  message: z.string().trim().min(1).max(10000),
});

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

const escape = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] ?? c));

Deno.serve(async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const resendKey = Deno.env.get("RESEND_API_KEY");
  if (!supabaseUrl || !serviceRoleKey || !resendKey) return json({ error: "Server configuratie ontbreekt." }, 500);

  try {
    // Alleen een ingelogde beheerder mag namens Rekenslim mailen.
    const jwt = (req.headers.get("Authorization") ?? "").replace("Bearer ", "").trim();
    if (!jwt) return json({ error: "Niet ingelogd." }, 401);
    const admin = createClient(supabaseUrl, serviceRoleKey, { auth: { persistSession: false } });
    const { data: caller, error: callerError } = await admin.auth.getUser(jwt);
    if (callerError || !caller.user) return json({ error: "Sessie ongeldig. Log opnieuw in." }, 401);
    const { data: profile } = await admin.from("profiles").select("role").eq("user_id", caller.user.id).maybeSingle();
    if (profile?.role !== "admin") return json({ error: "Geen beheerdersrechten." }, 403);

    const parsed = BodySchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return json({ error: "Vul een geldig e-mailadres, onderwerp en bericht in." }, 400);
    const { to, subject, message } = parsed.data;

    const html = `
      <div style="font-family:sans-serif;max-width:600px;margin:0 auto">
        <h2 style="color:#1d4ed8">${escape(subject)}</h2>
        <div style="white-space:pre-wrap;line-height:1.6">${escape(message)}</div>
        <hr style="margin-top:24px;border:none;border-top:1px solid #e5e7eb"/>
        <p style="font-size:12px;color:#6b7280">Dit bericht is verzonden via Rekenslim.</p>
      </div>`;

    const resendResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${resendKey}` },
      body: JSON.stringify({ from: FROM_EMAIL, to: [to], subject, html, reply_to: "info@rekenslim.nl" }),
    });

    if (!resendResponse.ok) {
      const errorBody = await resendResponse.text();
      console.error(`Resend send failed [${resendResponse.status}]: ${errorBody}`);
      const unverified = ["is not verified", "verify a domain", "verify your domain", "only send testing emails"].some((p) => errorBody.includes(p));
      return json(
        {
          error: unverified
            ? "Mailen naar leerlingen kan nog niet: het domein rekenslim.nl is nog niet geverifieerd bij Resend."
            : "Versturen mislukt. Probeer het later opnieuw.",
        },
        502,
      );
    }

    return json({ sent: true });
  } catch (error) {
    console.error("send-student-message error", error);
    return json({ error: "Er ging iets mis bij het versturen." }, 500);
  }
});
