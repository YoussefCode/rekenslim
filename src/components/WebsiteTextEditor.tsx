import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { siteTexts, resolveSiteText } from '@/lib/site-texts';
import { useContent } from '@/hooks/useContent';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import SiteTextFormattingEditor from './SiteTextFormattingEditor';
import { useToast } from '@/hooks/use-toast';
import { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { WebsiteEditingContext } from './EditableSiteText';

export default function WebsiteTextEditor() {
  const { startEditing } = useContext(WebsiteEditingContext);
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: isAdmin, isLoading, isError } = useQuery({
    queryKey: ['website-text-admin', user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase.rpc('is_admin', { _user_id: user!.id });
      if (error) throw error;
      return data === true;
    },
  });
  const { content, loading } = useContent();
  const [search, setSearch] = useState('');
  const [group, setGroup] = useState('Alle pagina’s');
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const save = useMutation({
    mutationFn: async ({ key, value, description }: { key: string; value: string; description: string }) => {
      if (!isAdmin) throw new Error('Alleen beheerders mogen teksten opslaan.');
      const { data, error } = await supabase.from('content').upsert({ key, value, description }, { onConflict: 'key' }).select('key').single();
      if (error || !data) throw error || new Error('Tekst niet opgeslagen.');
    },
    onSuccess: async (_, { key }) => {
      await queryClient.invalidateQueries({ queryKey: ['website-content'] });
      setDrafts(current => { const next = { ...current }; delete next[key]; return next; });
      toast({ title: 'Tekst opgeslagen', description: 'De wijziging is zichtbaar op de website.' });
    },
    onError: () => toast({ title: 'Opslaan mislukt', description: 'Je tekst is nog niet gewijzigd. Controleer je toegang en probeer opnieuw.', variant: 'destructive' }),
  });
  if (!user) return <p>Log in als beheerder om websiteteksten te wijzigen.</p>;
  if (isLoading || loading) return <p>Websiteteksten laden...</p>;
  if (isError) return <p>Je beheerrechten konden niet worden gecontroleerd. Probeer het opnieuw.</p>;
  if (!isAdmin) return <p>Alleen beheerders kunnen websiteteksten wijzigen.</p>;
  const visible = siteTexts.filter(item => (group === 'Alle pagina’s' || item.group === group) && `${item.group} ${item.label} ${content[item.key] || ''}`.toLowerCase().includes(search.toLowerCase()));
  return <div className="space-y-5">
    <div className="rounded-lg border border-primary/20 bg-primary/5 p-4 space-y-3">
      <h2 className="text-lg font-semibold">Bewerk teksten op de website zelf</h2>
      <p className="text-sm text-muted-foreground">Open de website in bewerkstand en klik op een omlijnde tekst. Zo zie je precies waar je iets aanpast. De lijst hieronder blijft beschikbaar voor meldingen en andere teksten.</p>
      <Button onClick={() => { startEditing(); navigate('/'); }}>Teksten op de website aanpassen</Button>
    </div>
    <div><h2 className="text-2xl font-semibold">Website Tekst</h2><p className="text-sm text-muted-foreground mt-1">Pas koppen, knoppen en meldingen aan. Sla elke tekst apart op. De inhoud van HTML-bestanden blijft ongewijzigd; namen van oefensets wijzig je bij Oefenvragen.</p></div>
    <div className="grid gap-3 sm:grid-cols-2">
      <div><Label htmlFor="text-search">Zoek tekst</Label><Input id="text-search" value={search} onChange={e => setSearch(e.target.value)} placeholder="Zoek op tekst of pagina" /></div>
      <div><Label htmlFor="text-page">Pagina</Label><select id="text-page" className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm" value={group} onChange={e => setGroup(e.target.value)}>{['Alle pagina’s', ...new Set(siteTexts.map(item => item.group))].map(name => <option key={name}>{name}</option>)}</select></div>
    </div>
    <p className="text-sm text-muted-foreground">{visible.length} teksten</p>
    {visible.map(item => {
      const value = drafts[item.key] ?? resolveSiteText(content, item.key, item.defaultValue);
      const changed = value !== resolveSiteText(content, item.key, item.defaultValue);
      return <div key={item.key} className="rounded-lg border border-border bg-card p-4 space-y-3">
        <p className="text-xs font-medium text-primary">{item.group}</p>
        <Label htmlFor={item.key} className="block">{item.label}</Label>
        <SiteTextFormattingEditor id={item.key} value={value} onChange={value => setDrafts(current => ({ ...current, [item.key]: value }))} disabled={save.isPending} rows={3} />
        <div className="flex flex-wrap gap-2">
          <Button disabled={!changed || save.isPending} onClick={() => save.mutate({ key: item.key, value, description: `${item.group}: ${item.label}` })}>Opslaan</Button>
          <Button variant="outline" disabled={save.isPending || value === item.defaultValue} onClick={() => setDrafts(current => ({ ...current, [item.key]: item.defaultValue }))}>Standaardtekst terugzetten</Button>
        </div>
      </div>;
    })}
    {visible.length === 0 && <p>Geen teksten gevonden.</p>}
  </div>;
}
