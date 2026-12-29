import React, { useRef, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { FunctionsHttpError } from '@supabase/supabase-js';
import { z } from 'zod';
import { Send } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

const schema = z.object({ subject: z.string().trim().min(1).max(200), message: z.string().trim().min(1).max(10000) });

const ClassMessageForm: React.FC<{ classId: string; className: string }> = ({ classId, className }) => {
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const request = useRef({ id: crypto.randomUUID(), body: '' });
  const send = useMutation({
    mutationFn: async () => {
      const values = schema.parse({ subject, message });
      const body = JSON.stringify(values);
      if (request.current.body !== body) request.current = { id: crypto.randomUUID(), body };
      const { data, error } = await supabase.functions.invoke('send-class-message', { body: { classId, requestId: request.current.id, ...values } });
      if (error) {
        let description = 'Versturen mislukt. Probeer opnieuw.';
        if (error instanceof FunctionsHttpError) {
          const response = await error.context.json().catch(() => null);
          description = response?.error || description;
        }
        throw new Error(description);
      }
      return data as { sent: number; total: number };
    },
    onSuccess: () => { setSubject(''); setMessage(''); request.current = { id: crypto.randomUUID(), body: '' }; },
  });

  return <Card>
    <CardHeader><CardTitle className="text-lg">Bericht aan de hele klas</CardTitle><p className="text-sm text-muted-foreground">Naar alle leerlingen die nu in {className} zitten. Iedere leerling krijgt een eigen e-mail; adressen van klasgenoten blijven verborgen.</p></CardHeader>
    <CardContent>
      <form className="space-y-4" onSubmit={event => { event.preventDefault(); send.mutate(); }}>
        <div className="space-y-2"><Label htmlFor="class-message-subject">Onderwerp</Label><Input id="class-message-subject" required maxLength={200} value={subject} disabled={send.isPending} onChange={event => { setSubject(event.target.value); send.reset(); }} placeholder="Bijvoorbeeld: huiswerk deze week" /></div>
        <div className="space-y-2"><Label htmlFor="class-message-body">Bericht</Label><Textarea id="class-message-body" required maxLength={10000} rows={6} value={message} disabled={send.isPending} onChange={event => { setMessage(event.target.value); send.reset(); }} placeholder="Typ je bericht aan de klas..." /></div>
        <p className="text-xs text-muted-foreground">Met onderstaande knop verstuur je dit bericht direct naar de hele klas.</p>
        {send.isError && <p role="alert" className="text-sm text-destructive">{send.error.message}</p>}
        {send.isSuccess && <p role="status" className="text-sm text-primary">De maildienst heeft {send.data.sent} e-mails geaccepteerd voor verzending.</p>}
        <Button type="submit" disabled={send.isPending || !schema.safeParse({ subject, message }).success}><Send className="h-4 w-4 mr-2" />{send.isPending ? 'Verzenden...' : 'Verstuur naar hele klas'}</Button>
      </form>
    </CardContent>
  </Card>;
};

export default ClassMessageForm;