import { useEffect, useState, type ReactNode } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocation, useNavigate } from 'react-router-dom';
import { Pencil, Check, Home } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useContent } from '@/hooks/useContent';
import { siteTexts } from '@/lib/site-texts';
import { canEditWebsiteText } from '@/lib/website-text-permissions';
import { WebsiteEditingContext, type SelectedSiteText } from './EditableSiteText';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';

export default function WebsiteEditingProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { loading } = useContent();
  const { data: isAdmin } = useQuery({
    queryKey: ['website-text-admin', user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase.rpc('is_admin', { _user_id: user!.id });
      if (error) throw error;
      return data === true;
    },
  });
  const allowed = canEditWebsiteText(user?.id, isAdmin);
  const [editingUser, setEditingUser] = useState<string | null>(null);
  const editing = allowed && editingUser === user?.id;
  const [selected, setSelected] = useState<SelectedSiteText | null>(null);
  const [draft, setDraft] = useState('');
  const [saveError, setSaveError] = useState('');
  useEffect(() => { setSelected(null); setSaveError(''); }, [location.pathname, user?.id]);

  const save = useMutation({
    mutationFn: async ({ text, value }: { text: SelectedSiteText; value: string }) => {
      if (!allowed || !user) throw new Error('Geen beheerrechten.');
      const { data: verified, error: permissionError } = await supabase.rpc('is_admin', { _user_id: user.id });
      if (permissionError || verified !== true) throw new Error('Geen beheerrechten.');
      const item = siteTexts.find(item => item.key === text.key);
      const { data, error } = await supabase.from('content').upsert({
        key: text.key, value, description: item ? `${item.group}: ${item.label}` : text.defaultValue,
      }, { onConflict: 'key' }).select('key').single();
      if (error || !data) throw error || new Error('Tekst niet opgeslagen.');
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['website-content'] });
      setSelected(null);
      setSaveError('');
      toast({ title: 'Tekst opgeslagen', description: 'Je wijziging is nu zichtbaar op de website.' });
    },
    onError: () => setSaveError('Opslaan is niet gelukt. Je wijziging is nog niet opgeslagen. Probeer opnieuw.'),
  });
  const startEditing = () => { if (allowed) setEditingUser(user!.id); };
  const selectText = (text: SelectedSiteText) => {
    if (!editing) return;
    setSelected(text); setDraft(text.value); setSaveError('');
  };
  const item = siteTexts.find(item => item.key === selected?.key);

  return <WebsiteEditingContext.Provider value={{ editing, startEditing, selectText }}>
    {children}
    {allowed && <>
      <div className="h-24 sm:h-20" aria-hidden="true" />
      <aside aria-label="Website bewerken" className="fixed inset-x-3 bottom-3 z-40 mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/20 bg-background px-4 py-3 text-foreground shadow-lg">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold">{editing ? 'Bewerkstand aan' : 'Website bewerken'}</p>
          <p className="text-xs text-muted-foreground">{editing ? 'Klik op een omlijnde tekst. Knoppen bewerk je via hun tekst; klik daarbuiten om te navigeren.' : 'Pas teksten aan op de plek waar ze staan.'}</p>
        </div>
        <Button size="sm" variant={editing ? 'outline' : 'default'} disabled={loading} onClick={() => { if (editing) { setEditingUser(null); setSelected(null); } else startEditing(); }}>
          {editing ? <Check className="mr-2 h-4 w-4" /> : <Pencil className="mr-2 h-4 w-4" />}
          {editing ? 'Klaar met bewerken' : 'Teksten bewerken'}
        </Button>
        {location.pathname !== '/' && <Button size="sm" variant="ghost" aria-label="Naar voorpagina" onClick={() => navigate('/')}><Home className="h-4 w-4" /></Button>}
      </aside>
    </>}
    <Dialog open={editing && !!selected} onOpenChange={open => { if (!open && !save.isPending) setSelected(null); }}>
      <DialogContent className="max-w-lg w-[calc(100%-2rem)] max-h-[calc(100dvh-2rem)] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Tekst op deze pagina wijzigen</DialogTitle>
          <DialogDescription>{item?.group || 'Website'} · {item?.label || selected?.defaultValue}</DialogDescription>
        </DialogHeader>
        <div className="rounded-lg border border-border bg-muted/40 p-3">
          <p className="mb-1 text-xs font-medium text-muted-foreground">Je hebt deze tekst aangeklikt</p>
          <p className="whitespace-pre-wrap break-words text-sm">{selected?.value || '(Lege tekst)'}</p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="inline-site-text">Nieuwe tekst</Label>
          <Textarea id="inline-site-text" rows={4} value={draft} onChange={event => setDraft(event.target.value)} disabled={save.isPending} />
          <p className="text-xs text-muted-foreground">Na opslaan zien alle bezoekers de nieuwe tekst. HTML-oefeningen en testvragen blijven ongewijzigd.</p>
        </div>
        {saveError && <p role="alert" className="text-sm text-destructive">{saveError}</p>}
        <div className="flex flex-wrap justify-between gap-2">
          <Button variant="ghost" size="sm" disabled={save.isPending || draft === selected?.defaultValue} onClick={() => setDraft(selected?.defaultValue || '')}>Standaardtekst terugzetten</Button>
          <div className="flex gap-2">
            <Button variant="outline" disabled={save.isPending} onClick={() => setSelected(null)}>Annuleren</Button>
            <Button disabled={save.isPending || draft === selected?.value} onClick={() => { if (selected) save.mutate({ text: selected, value: draft }); }}>{save.isPending ? 'Opslaan…' : 'Opslaan'}</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  </WebsiteEditingContext.Provider>;
}