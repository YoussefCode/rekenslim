import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.56.0';
import { gradeHtmlTest, type TestKind } from './grade-html-test.ts';
const headers = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type', 'Content-Type': 'application/json' };
const escape = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] ?? c));
async function sendEmail(body: Record<string, unknown>, idempotencyKey: string) {
  const response = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: `Bearer ${Deno.env.get('RESEND_API_KEY')}`, 'Content-Type': 'application/json', 'Idempotency-Key': idempotencyKey }, body: JSON.stringify(body) });
  const text = await response.text();
  if (!response.ok) {
    console.error(`Resend send failed [${response.status}]: ${text}`);
    return { error: new Error(`${response.status}: ${text}`) };
  }
  return { error: null };
}
export async function sendHtmlTestResults(payload: any, allowedKinds: TestKind[]): Promise<Response> {
  let submissionId: string | undefined;
  try {
    const { userInfo, level, result, attemptId } = payload;
    if (!allowedKinds.includes(level) || !userInfo || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(attemptId ?? '')) throw new Error('Ongeldige inzending');
    for (const key of ['firstName', 'lastName', 'email', 'phoneNumber']) {
      if (typeof userInfo[key] !== 'string' || !userInfo[key].trim() || userInfo[key].length > 250) throw new Error('Deelnemergegevens ontbreken');
    }
    const graded = gradeHtmlTest(level, result?.rawAnswers);
    const client = createClient(Deno.env.get('SUPABASE_URL') ?? '', Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '');
    const { data: existing, error: lookupError } = await client.from('quiz_submissions').select('id, email, level').eq('id', attemptId).maybeSingle();
    if (lookupError) throw lookupError;
    if (existing && (existing.email !== userInfo.email || existing.level !== level)) throw new Error('Ongeldige poging');
    if (!existing) {
      const { error } = await client.from('quiz_submissions').insert({ id: attemptId, first_name: userInfo.firstName, last_name: userInfo.lastName, email: userInfo.email, phone_number: userInfo.phoneNumber, parent_name: userInfo.parentName || null, level, score: graded.score, total_questions: graded.total, percentage: graded.percentage, domain_results: graded.domainResults, answers: { ...result, score: graded.score, percentage: graded.percentage, verifiedDetails: graded.details } });
      if (error && error.code !== '23505') throw error;
    }
    submissionId = attemptId;
    const label = level === 'dyscalculie' ? 'Dyscalculie onderzoek en test' : `Niveau ${level.toUpperCase()}`;
    const html = `<h2>${label} - Rekenslim.nl</h2><p><b>Naam:</b> ${escape(userInfo.firstName)} ${escape(userInfo.lastName)}<br><b>Email:</b> ${escape(userInfo.email)}<br><b>Telefoon:</b> ${escape(userInfo.phoneNumber)}<br><b>Ouder/begeleider:</b> ${escape(userInfo.parentName)}</p><p><b>Score:</b> ${graded.score} van ${graded.total} (${graded.percentage}%)<br><b>Datum:</b> ${new Date(result.tijdstip ?? result.ingeleverdOp ?? 0).toLocaleString('nl-NL', { timeZone: 'Europe/Amsterdam' })}</p><h3>Resultaten per onderdeel</h3><ul>${Object.entries(graded.domainResults).map(([domain, d]) => `<li>${escape(domain)}: ${d.correct} van ${d.total}</li>`).join('')}</ul><h3>Detail per vraag</h3><ol>${graded.details.map(d => `<li><b>${escape(d.question)}</b><br>Ingevuld: ${escape(d.answer)} — ${d.isCorrect ? 'Goed' : `Fout (correct: ${escape(d.expected)})`}</li>`).join('')}</ol><p>Inzending: ${attemptId}</p>`;
    const primaryRecipients = ['testuitslagen@rekenslim.nl', 'info@rekenslim.nl'];
    const subject = `${label} - ${userInfo.firstName} ${userInfo.lastName} - ${graded.percentage}%`;
    const { error } = await sendEmail({ from: 'Rekenslim <info@rekenslim.nl>', to: primaryRecipients, subject, html }, `${attemptId}-primary`);
    if (error) {
      const text = error.message ?? String(error);
      const testingLimit = ['only send testing emails', 'verify a domain', 'verify your domain', 'is not verified'].some(p => text.includes(p));
      if (!testingLimit) throw new Error('E-mail verzenden mislukt');
      const { error: fallbackError } = await sendEmail({ from: 'Rekenslim <info@rekenslim.nl>', to: ['yelmourabit@outlook.com'], subject: `[FALLBACK] ${subject}`, html: `<p>Bedoelde ontvanger: ${primaryRecipients.join(', ')}</p>${html}` }, `${attemptId}-fallback`);
      if (fallbackError) throw new Error('E-mail verzenden mislukt');
    }
    return new Response(JSON.stringify({ success: true, submissionId, score: graded.score, total_questions: graded.total, percentage: graded.percentage }), { headers });
  } catch (error) {
    console.error('HTML test submission failed:', error);
    return new Response(JSON.stringify({ success: false, submissionId, error: submissionId ? 'Resultaat opgeslagen, maar de e-mail kon niet worden verstuurd.' : 'Het resultaat kon niet worden opgeslagen.' }), { headers, status: submissionId ? 200 : 400 });
  }
}
