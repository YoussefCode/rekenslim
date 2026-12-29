import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";

const FROM_EMAIL = Deno.env.get("WELCOME_FROM_EMAIL") ?? "Rekenslim <info@rekenslim.nl>";
const ADMIN_RECIPIENT = "info@rekenslim.nl";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
// Alleen accounts die net zijn aangemaakt leiden tot mail; zo kan een losse aanroep geen mail uitlokken.
const MAX_ACCOUNT_AGE_MS = 15 * 60 * 1000;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

const escape = (s: unknown) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] ?? c));

async function sendEmail(body: Record<string, unknown>, idempotencyKey: string): Promise<string | null> {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${Deno.env.get("RESEND_API_KEY")}`,
      "Idempotency-Key": idempotencyKey,
    },
    body: JSON.stringify(body),
  });
  if (response.ok) return null;
  const text = await response.text();
  console.error(`Resend send failed [${response.status}]: ${text}`);
  return text;
}

const isTestingLimit = (text: string) =>
  ["only send testing emails", "verify a domain", "verify your domain", "is not verified"].some((p) => text.includes(p));

Deno.serve(async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!Deno.env.get("RESEND_API_KEY") || !supabaseUrl || !serviceRoleKey) {
    return json({ error: "Server configuratie ontbreekt" }, 500);
  }

  try {
    const payload = await req.json().catch(() => null);
    const userId = payload?.record?.id;
    if (typeof userId !== "string" || !UUID.test(userId)) return json({ error: "Ongeldige aanvraag" }, 400);

    // De aanroep komt van een databasetrigger zonder handtekening: vertrouw alleen wat de accountgegevens zelf zeggen.
    const admin = createClient(supabaseUrl, serviceRoleKey, { auth: { persistSession: false } });
    const { data, error } = await admin.auth.admin.getUserById(userId);
    const user = data?.user;
    if (error || !user?.email) return json({ error: "Ongeldige aanvraag" }, 400);
    if (Date.now() - new Date(user.created_at).getTime() > MAX_ACCOUNT_AGE_MS) return json({ skipped: true });

    const firstName = String(user.user_metadata?.first_name ?? "").trim();
    const lastName = String(user.user_metadata?.last_name ?? "").trim();
    const fullName = `${firstName} ${lastName}`.trim() || user.email;
    const createdAt = new Date(user.created_at).toLocaleString("nl-NL", { timeZone: "Europe/Amsterdam" });

    const welcomeError = await sendEmail(
      {
        from: FROM_EMAIL,
        to: [user.email],
        subject: "Je Rekenslim account is klaar",
        html: `
          <h2>Welkom bij Rekenslim!</h2>
          <p>Je account is actief – je hoeft niets te bevestigen.</p>
          <p>Log in op <a href="https://rekenslim.nl">rekenslim.nl</a> om direct te starten.</p>
          <p>Veel leerplezier!<br/>Team Rekenslim</p>`,
      },
      `welcome-${userId}`,
    );

    const subject = `Nieuwe leerling: ${fullName}`;
    const html = `
      <h2>Nieuwe leerling bij Rekenslim</h2>
      <p><b>Naam:</b> ${escape(fullName)}<br>
      <b>E-mail:</b> ${escape(user.email)}<br>
      <b>Aangemaakt op:</b> ${escape(createdAt)}</p>
      <p>De leerling staat bovenaan de leerlingenlijst in het beheer onder "Nieuwe leerlingen".</p>`;

    let notifyError = await sendEmail(
      { from: "Rekenslim <info@rekenslim.nl>", to: [ADMIN_RECIPIENT], subject, html },
      `new-student-${userId}-primary`,
    );
    if (notifyError && isTestingLimit(notifyError)) {
      notifyError = await sendEmail(
        { from: "Rekenslim <onboarding@resend.dev>", to: [ADMIN_RECIPIENT], subject: `[FALLBACK] ${subject}`, html },
        `new-student-${userId}-fallback`,
      );
    }

    return json({ welcomeSent: !welcomeError, adminNotified: !notifyError }, notifyError ? 502 : 200);
  } catch (error) {
    console.error("welcome-email error", error);
    return json({ error: "Unexpected error" }, 500);
  }
});
