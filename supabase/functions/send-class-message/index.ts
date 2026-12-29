import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { z } from 'npm:zod@3';
import { classRecipients, classEmailBatch } from './message.ts';

const schema = z.object({ classId: z.string().uuid(), requestId: z.string().uuid(), subject: z.string().trim().min(1).max(200), message: z.string().trim().min(1).max(10000) });
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Gebruik POST.' }, 405);
  try {
    const jwt = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '').trim();
    if (!jwt) return json({ error: 'Log in als beheerder.' }, 401);
    const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
    const { data: caller, error: authError } = await admin.auth.getUser(jwt);
    if (authError || !caller.user) return json({ error: 'Log opnieuw in als beheerder.' }, 401);
    const { data: isAdmin, error: roleError } = await admin.rpc('is_admin', { _user_id: caller.user.id });
    if (roleError || isAdmin !== true) return json({ error: 'Alleen beheerders mogen klasberichten versturen.' }, 403);
    const parsed = schema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return json({ error: 'Kies een klas en vul een onderwerp en bericht in.' }, 400);
    const { classId, requestId, subject, message } = parsed.data;
    const { data: schoolClass, error: classError } = await admin.from('classes').select('id').eq('id', classId).maybeSingle();
    if (classError) throw classError;
    if (!schoolClass) return json({ error: 'Deze klas bestaat niet meer.' }, 404);
    // Read all memberships, including classes beyond the default row limit.
    const memberIds: string[] = [];
    for (let offset = 0; ; offset += 1000) {
      const { data, error } = await admin.from('class_students').select('student_id').eq('class_id', classId).order('id').range(offset, offset + 999);
      if (error) throw error;
      memberIds.push(...(data ?? []).map(row => row.student_id));
      if ((data ?? []).length < 1000) break;
    }
    const profiles: { user_id: string; role: string; email: string }[] = [];
    for (let offset = 0; offset < memberIds.length; offset += 100) {
      const { data, error } = await admin.from('profiles').select('user_id,role,email').in('user_id', memberIds.slice(offset, offset + 100));
      if (error) throw error;
      profiles.push(...(data ?? []));
    }
    const recipients = classRecipients(memberIds, profiles);
    if (!recipients.length) return json({ error: 'Deze klas heeft geen leerlingen met een e-mailadres.' }, 400);
    if (recipients.some(email => !z.string().email().safeParse(email).success)) return json({ error: 'Een leerling heeft een ongeldig e-mailadres. Corrigeer dat eerst in Leerling Beheer.' }, 400);
    const key = Deno.env.get('RESEND_API_KEY');
    if (!key) return json({ error: 'De mailverbinding ontbreekt.' }, 500);
    let sent = 0;
    for (let offset = 0; offset < recipients.length; offset += 100) {
      const batch = classEmailBatch(recipients.slice(offset, offset + 100), subject, message);
      const body = JSON.stringify(batch);
      const hash = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(body)))].map(byte => byte.toString(16).padStart(2, '0')).join('');
      const response = await fetch('https://api.resend.com/emails/batch', {
        method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}`, 'Idempotency-Key': `class-${classId}-${requestId}-${hash}` }, body,
      });
      if (!response.ok) {
        const details = await response.text();
        console.error(`Class mail rejected [${response.status}]: ${details}`);
        return json({ sent, total: recipients.length, status: response.status, error: `${sent} van ${recipients.length} e-mails geaccepteerd. Versturen is gestopt; probeer hetzelfde bericht opnieuw.`, details }, 502);
      }
      const result = await response.json();
      if (!Array.isArray(result.data) || result.data.length !== batch.length || result.data.some((entry: { id?: string }) => !entry.id)) {
        return json({ sent, total: recipients.length, error: 'De maildienst bevestigde niet alle e-mails. Probeer hetzelfde bericht opnieuw.' }, 502);
      }
      sent += batch.length;
    }
    return json({ sent, total: recipients.length });
  } catch (error) {
    console.error('send-class-message failed', error);
    return json({ error: 'Het klasbericht kon niet worden verstuurd. Probeer opnieuw.' }, 500);
  }
});