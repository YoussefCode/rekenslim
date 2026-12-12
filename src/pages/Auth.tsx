import { useContent } from "@/hooks/useContent";
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowLeft } from 'lucide-react';

const Auth = () => {
  const { getContent, renderContent } = useContent();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [loading, setLoading] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await handleResetLink();
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        console.error('Inloggen mislukt:', error);
        toast({
          title: getContent("site.auth.14", "Inloggen mislukt"),
          description: getContent("site.auth.15", "Controleer je gegevens en probeer opnieuw."),
          variant: "destructive",
        });
      } else {
        if (data.user?.id) {
          // Fire-and-forget: AuthContext updates this too, this is an extra safeguard.
          void supabase
            .from('profiles')
            .update({ last_login_at: new Date().toISOString() })
            .eq('user_id', data.user.id)
            .then(({ error: updateError }) => {
              if (updateError) {
                console.error('Kon last_login_at niet bijwerken na login:', updateError);
              }
            });
        }

        toast({
          title: getContent("site.auth.16", "Succesvol ingelogd"),
          description: getContent("site.auth.17", "Je wordt doorgestuurd..."),
        });
        navigate('/');
      }
    } catch (error) {
      console.error('Onbekende fout bij inloggen:', error);
      toast({
        title: getContent("site.auth.18", "Fout"),
        description: getContent("site.auth.19", "Er is iets misgegaan. Probeer het opnieuw."),
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const redirectUrl = `${window.location.origin}/`;
      
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: redirectUrl,
          data: {
            first_name: firstName,
            last_name: lastName,
          }
        }
      });

      if (error) {
        console.error('Registratie mislukt:', error);
        toast({
          title: getContent("site.auth.20", "Registratie mislukt"),
          description: getContent("site.auth.19", "Er is iets misgegaan. Probeer het opnieuw."),
          variant: "destructive",
        });
      } else if (data?.user?.identities?.length === 0) {
        toast({
          title: getContent("site.auth.21", "Account bestaat al"),
          description: getContent("site.auth.22", "Er bestaat al een account met dit e-mailadres. Ga naar Inloggen."),
          variant: "destructive",
        });
      } else {
        toast({
          title: getContent("site.auth.23", "Registratie succesvol"),
          description: getContent("site.auth.24", "Je account is actief.Je wordt doorgestuurd naar de startpagina."),
        });
        navigate('/');
      }
    } catch (error) {
      console.error('Onbekende fout bij registreren:', error);
      toast({
        title: getContent("site.auth.18", "Fout"),
        description: getContent("site.auth.19", "Er is iets misgegaan. Probeer het opnieuw."),
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleResetLink = async () => {
    if (!forgotEmail.trim()) {
      toast({
        title: getContent("site.auth.26", "Email ontbreekt"),
        description: getContent("site.auth.27", "Vul je e-mailadres in om een resetlink te ontvangen."),
        variant: 'destructive',
      });
      return;
    }
    setResetLoading(true);

    try {
      const redirectTo = `${window.location.origin}/#/magic-link`;
      const { error } = await supabase.auth.resetPasswordForEmail(forgotEmail.trim(), {
        redirectTo,
      });

      if (error) {
        console.error('Resetlink versturen mislukt:', error);
        let errorDescription = 'Wacht even en probeer het opnieuw.';
        if (error.message?.toLowerCase().includes('security')) {
          errorDescription = 'Om veiligheidsredenen kun je slechts af en toe een resetlink aanvragen. Probeer het zo dadelijk opnieuw.';
        }
        toast({
          title: getContent("site.auth.28", "Resetlink versturen mislukt"),
          description: errorDescription,
          variant: 'destructive',
        });
      } else {
        toast({
          title: getContent("site.auth.29", "Resetlink verstuurd"),
          description: getContent("site.auth.30", "Check je e-mail en klik de link binnen enkele minuten."),
        });
      }
    } catch (error) {
      toast({
        title: getContent("site.auth.18", "Fout"),
        description: getContent("site.auth.31", "Er is iets misgegaan bij het versturen van de resetlink."),
        variant: 'destructive',
      });
    } finally {
      setResetLoading(false);
    }
  };


  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-primary/5 to-secondary/5 p-4 gap-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold">{renderContent("site.auth.1", "Rekenslim.nl")}</CardTitle>
          <CardDescription>{renderContent("site.auth.2", "Log in als leerling of beheerder")}</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="login" className="space-y-4">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="login">{renderContent("site.auth.3", "Inloggen")}</TabsTrigger>
              <TabsTrigger value="signup">{renderContent("site.auth.4", "Registreren")}</TabsTrigger>
            </TabsList>
            
            <TabsContent value="login">
              {forgotOpen ? (
                <form onSubmit={handleResetSubmit} className="space-y-4">
                  <div className="space-y-2 text-sm text-muted-foreground">
                    <p>{renderContent("site.auth.5", "Vul je e-mailadres in en we sturen direct een resetlink.")}</p>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="forgot-email">{renderContent("site.auth.6", "E-mailadres")}</Label>
                    <Input
                      id="forgot-email"
                      type="email"
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      placeholder={getContent("site.auth.25", "naam@voorbeeld.nl")}
                      required
                    />
                  </div>
                  <Button type="submit" className="w-full" disabled={resetLoading}>
                    {resetLoading ? renderContent("site.auth.32", "Versturen...") : renderContent("site.auth.33", "Stuur resetlink")}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    className="w-full"
                    onClick={() => setForgotOpen(false)}
                  >{renderContent("site.auth.7", "Terug naar inloggen")}</Button>
                </form>
              ) : (
                <form onSubmit={handleLogin} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="email">{renderContent("site.auth.8", "Email")}</Label>
                    <Input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="password">{renderContent("site.auth.9", "Wachtwoord")}</Label>
                    <Input
                      id="password" 
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                  </div>
                  <Button type="submit" className="w-full" disabled={loading}>
                    {loading ? renderContent("site.auth.34", "Bezig met inloggen...") : renderContent("site.auth.3", "Inloggen")}
                  </Button>
                  <div className="text-sm text-muted-foreground text-center space-y-2">
                    <Button
                      type="button"
                      variant="link"
                      className="w-full"
                      onClick={() => {
                        if (!forgotEmail) {
                          setForgotEmail(email);
                        }
                        setForgotOpen(true);
                      }}
                    >{renderContent("site.auth.10", "Wachtwoord resetten?")}</Button>
                  </div>
                </form>
              )}
            </TabsContent>
            
            <TabsContent value="signup">
              <form onSubmit={handleSignUp} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="signup-firstname">{renderContent("site.auth.11", "Voornaam")}</Label>
                    <Input
                      id="signup-firstname"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="signup-lastname">{renderContent("site.auth.12", "Achternaam")}</Label>
                    <Input
                      id="signup-lastname"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="signup-email">{renderContent("site.auth.8", "Email")}</Label>
                  <Input
                    id="signup-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="signup-password">{renderContent("site.auth.9", "Wachtwoord")}</Label>
                  <Input
                    id="signup-password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? renderContent("site.auth.35", "Bezig met registreren...") : renderContent("site.auth.4", "Registreren")}
                </Button>
              </form>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
      <div className="text-center">
        <Button variant="ghost" onClick={() => navigate('/')}>
          <ArrowLeft className="mr-2 h-4 w-4" />{renderContent("site.auth.13", "Terug naar home")}</Button>
      </div>
    </div>
  );
};

export default Auth;