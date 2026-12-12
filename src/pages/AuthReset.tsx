import { useContent } from "@/hooks/useContent";
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft } from 'lucide-react';

const AuthReset = () => {
  const { getContent, renderContent } = useContent();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [ready, setReady] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY' || session) {
        setReady(true);
      }
    });

    supabase.auth.getSession().then(({ data }) => {
      if (data.session) {
        setReady(true);
      }
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirm) {
      toast({
        title: getContent("site.authreset.7", "Wachtwoorden komen niet overeen"),
        description: getContent("site.authreset.8", "Voer hetzelfde wachtwoord twee keer in."),
        variant: 'destructive',
      });
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) {
        console.error('Wachtwoord bijwerken mislukt:', error);
        toast({
          title: getContent("site.authreset.9", "Bijwerken mislukt"),
          description: getContent("site.authreset.10", "Probeer het opnieuw."),
          variant: 'destructive',
        });
      } else {
        toast({
          title: getContent("site.authreset.11", "Wachtwoord bijgewerkt"),
          description: getContent("site.authreset.12", "Je kunt nu inloggen met je nieuwe wachtwoord."),
        });
        navigate('/auth');
      }
    } catch (error) {
      console.error('Onbekende fout bij resetten:', error);
      toast({
        title: getContent("site.authreset.13", "Fout"),
        description: getContent("site.authreset.14", "Er ging iets mis. Probeer het opnieuw."),
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-primary/5 to-secondary/5 p-4 gap-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center space-y-2">
          <CardTitle className="text-2xl font-bold">{renderContent("site.authreset.1", "Reset wachtwoord")}</CardTitle>
          <CardDescription>
            {ready ? renderContent("site.authreset.15", "Stel je nieuwe wachtwoord in.") : renderContent("site.authreset.16", "Open deze pagina via de link uit je e-mail.")}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {ready ? (
            <form onSubmit={handleUpdate} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="password">{renderContent("site.authreset.2", "Nieuw wachtwoord")}</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirm-password">{renderContent("site.authreset.3", "Bevestig wachtwoord")}</Label>
                <Input
                  id="confirm-password"
                  type="password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  required
                />
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? renderContent("site.authreset.17", "Bezig met opslaan...") : renderContent("site.authreset.18", "Wachtwoord opslaan")}
              </Button>
            </form>
          ) : (
            <div className="space-y-3 text-sm text-muted-foreground text-center">
              <p>{renderContent("site.authreset.4", "Geen geldige resetlink gevonden. Vraag een nieuwe resetlink aan en klik die direct aan.")}</p>
              <Button variant="outline" className="w-full" onClick={() => navigate('/auth')}>{renderContent("site.authreset.5", "Terug naar inloggen")}</Button>
            </div>
          )}
        </CardContent>
      </Card>
      <div className="text-center">
        <Button variant="ghost" onClick={() => navigate('/')}> 
          <ArrowLeft className="mr-2 h-4 w-4" />{renderContent("site.authreset.6", "Terug naar home")}</Button>
      </div>
    </div>
  );
};

export default AuthReset;
