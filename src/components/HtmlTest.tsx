import { useContent } from "@/hooks/useContent";
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, RotateCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import UserInfoForm, { type UserInfo } from '@/components/UserInfoForm';
import { supabase } from '@/integrations/supabase/client';
import html1f from '@/test-content/1f.html?raw';
import html2f from '@/test-content/2f.html?raw';
import htmlDys from '@/test-content/dyscalculie.html?raw';

type Kind = '1f' | '2f' | 'dyscalculie';
const documents: Record<Kind, string> = { '1f': html1f, '2f': html2f, dyscalculie: htmlDys };
export default function HtmlTest({ kind }: { kind: Kind }) {
  const { getContent, renderContent } = useContent();
  const navigate = useNavigate();
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [error, setError] = useState('');
  const frame = useRef<HTMLIFrameElement>(null);
  const pending = useRef<Record<string, unknown> | null>(null);
  const attempts = useRef(new Map<string, string>());
  const sent = useRef(new Set<string>());
  const busy = useRef(false);
  const back = kind === 'dyscalculie' ? '/' : '/quiz-selection';
  const title = kind === 'dyscalculie' ? getContent("site.htmltest.8", "Dyscalculie onderzoek en test") : kind === "1f" ? getContent("site.htmltest.13", "Rekentest 1F") : getContent("site.htmltest.14", "Rekentest 2F");

  const send = async (result: Record<string, unknown>) => {
    if (!userInfo || busy.current) return;
    const key = String(result.attemptId ?? `${result.poging ?? 1}:${result.ingeleverdOp ?? result.tijdstip ?? ''}`);
    if (sent.current.has(key)) return;
    let attemptId = attempts.current.get(key);
    if (!attemptId) { attemptId = crypto.randomUUID(); attempts.current.set(key, attemptId); }
    busy.current = true;
    pending.current = result;
    setStatus('sending');
    try {
      const { data, error: invokeError } = await supabase.functions.invoke(kind === 'dyscalculie' ? 'send-dyscalculie-results' : 'send-quiz-results', { body: { source: 'uploaded-html-test-v1', level: kind, userInfo, attemptId, result } });
      if (invokeError || !data?.success) throw new Error(data?.error ?? getContent("site.htmltest.9", "Het delen van je resultaat is niet gelukt. Probeer opnieuw."));
      sent.current.add(key);
      pending.current = null;
      setStatus('sent');
    } catch (e) {
      setError(e instanceof Error ? e.message : getContent("site.htmltest.10", "Het delen van je resultaat is niet gelukt."));
      setStatus('error');
    } finally { busy.current = false; }
  };

  useEffect(() => {
    const listener = (event: MessageEvent) => {
      if (event.source !== frame.current?.contentWindow || event.data?.type !== 'domain-result') return;
      const result = event.data.result;
      if (!result || !Array.isArray(result.rawAnswers) || !['afgerond', 'ingeleverd'].includes(result.status)) return;
      void send(result);
    };
    window.addEventListener('message', listener);
    return () => window.removeEventListener('message', listener);
  }, [userInfo, kind]);

  return <div className="h-dvh flex flex-col bg-background">
    <header className="shrink-0 border-b border-border bg-primary text-primary-foreground px-3 py-2 flex items-center justify-between gap-3">
      <Button variant="ghost" size="sm" onClick={() => navigate(back)} className="text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"><ArrowLeft className="h-4 w-4 mr-1" />{renderContent("site.htmltest.6", "Terug")}</Button>
      <h1 className="text-sm font-semibold truncate">{kind === 'dyscalculie' ? renderContent("site.htmltest.8", "Dyscalculie onderzoek en test") : kind === '1f' ? renderContent("site.htmltest.13", "Rekentest 1F") : renderContent("site.htmltest.14", "Rekentest 2F")}</h1>
    </header>
    {!userInfo ? <main className="flex-1 overflow-auto p-4"><div className="mx-auto max-w-lg"><UserInfoForm onSubmit={setUserInfo} /></div></main> : <>
      {status !== 'idle' && <div role="status" className="shrink-0 border-b border-border bg-card px-4 py-2 text-sm flex flex-wrap items-center justify-center gap-2">
        {status === 'sending' ? renderContent("site.htmltest.11", "Resultaten worden opgeslagen en verstuurd…") : status === 'sent' ? renderContent("site.htmltest.12", "Resultaten opgeslagen en per e-mail verstuurd.") : error}
        {status === 'error' && <Button size="sm" variant="outline" onClick={() => { if (pending.current) void send(pending.current); }}><RotateCw className="h-4 w-4 mr-1" />{renderContent("site.htmltest.7", "Opnieuw versturen")}</Button>}
      </div>}
      <iframe ref={frame} title={title} srcDoc={documents[kind]} sandbox="allow-scripts allow-same-origin" allow="fullscreen" className="flex-1 min-h-0 w-full border-0" />
    </>}
  </div>;
}
