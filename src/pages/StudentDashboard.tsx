import { useContent } from "@/hooks/useContent";
import React, { useState, useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import Header from "@/components/Header";
import { ArrowLeft, BookOpen, ChevronRight } from "lucide-react";
import { addMeasuredModuleDuration } from '@/lib/module-duration';

interface StudentDomain {
  id: string;
  domain_name: string;
  description: string | null;
  html_file_url: string | null;
  created_at: string;
}

const StudentDashboard = () => {
  const { getContent, renderContent } = useContent();
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();

  const [domains, setDomains] = useState<StudentDomain[]>([]);
  const [selectedDomain, setSelectedDomain] = useState<StudentDomain | null>(null);
  const [loading, setLoading] = useState(true);
  const [htmlContent, setHtmlContent] = useState<string | null>(null);
  const [htmlSourceUrl, setHtmlSourceUrl] = useState<string | null>(null);
  const [loadingHtml, setLoadingHtml] = useState(false);
  const moduleFrame = useRef<HTMLIFrameElement>(null);
  const moduleOpenedAt = useRef<number | null>(null);
  const startModuleTimer = () => {
    if (moduleOpenedAt.current === null) moduleOpenedAt.current = performance.now();
  };

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/auth");
      return;
    }
    if (user) fetchDomains();
  }, [user, authLoading]);

  const fetchDomains = async () => {
    try {
      const { data, error } = await supabase
        .from("student_domains")
        .select("id, domain_name, description, html_file_url, created_at")
        .eq("student_id", user!.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      setDomains((data as StudentDomain[]) || []);
    } catch {
      toast({ title: getContent("site.studentdashboard.9", "Fout bij laden"), variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  // Listen for postMessage results from iframe
  useEffect(() => {
    if (!selectedDomain || !user) return;

    const handleMessage = async (event: MessageEvent) => {
      if (event.source === moduleFrame.current?.contentWindow && event.data?.type === 'domain-result' && event.data.result && typeof event.data.result === 'object' && !Array.isArray(event.data.result)) {
        try {
          const elapsedSeconds = moduleOpenedAt.current === null ? null : (performance.now() - moduleOpenedAt.current) / 1000;
          const { error } = await supabase.from('student_domain_results' as any).insert({
            student_domain_id: selectedDomain.id,
            student_id: user.id,
            result_data: addMeasuredModuleDuration(event.data.result, elapsedSeconds),
          });
          if (error) throw error;
          toast({ title: getContent("site.studentdashboard.10", "Resultaat opgeslagen!") });
        } catch {
          toast({ title: getContent("site.studentdashboard.11", "Fout bij opslaan resultaat"), variant: 'destructive' });
        }
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [selectedDomain, user, toast]);

  const fetchHtmlContent = async (url: string) => {
    setLoadingHtml(true);
    setHtmlContent(null);
    setHtmlSourceUrl(null);
    try {
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 12000);

      const response = await fetch(url, { signal: controller.signal });
      window.clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const text = await response.text();
      setHtmlContent(text);
    } catch (error) {
      // Fallback to direct URL in iframe if fetch/srcDoc path fails or times out.
      setHtmlSourceUrl(url);
      console.error("Fout bij laden HTML via fetch:", error);
      toast({
        title: getContent("site.studentdashboard.12", "HTML laden duurt lang"),
        description: getContent("site.studentdashboard.13", "We openen het materiaal direct in de viewer."),
      });
      setHtmlContent(null);
    } finally {
      setLoadingHtml(false);
    }
  };

  const handleSelectDomain = (domain: StudentDomain) => {
    moduleOpenedAt.current = null;
    setSelectedDomain(domain);
    if (domain.html_file_url) {
      fetchHtmlContent(domain.html_file_url);
    } else {
      setHtmlContent(null);
    }
  };

  const handleBack = () => {
    moduleOpenedAt.current = null;
    setSelectedDomain(null);
    setHtmlContent(null);
    setHtmlSourceUrl(null);
  };

  const formatAddedAt = (value: string) => {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "Onbekend";

    return new Intl.DateTimeFormat("nl-NL", {
      dateStyle: "short",
      timeStyle: "short",
    }).format(date);
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>{renderContent("site.studentdashboard.1", "Laden...")}</p>
      </div>
    );
  }

  // Domain detail: show HTML in iframe
  if (selectedDomain) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Header />
        <div className="px-4 py-2">
          <Button variant="ghost" size="sm" onClick={handleBack} className="mb-2">
            <ArrowLeft className="h-4 w-4 mr-1" />{renderContent("site.studentdashboard.2", "Terug naar domeinen")}</Button>
        </div>

        {loadingHtml ? (
          <div className="flex-1 flex items-center justify-center">
            <p>{renderContent("site.studentdashboard.1", "Laden...")}</p>
          </div>
        ) : htmlContent ? (
          <iframe
            ref={moduleFrame}
            onLoad={startModuleTimer}
            srcDoc={htmlContent}
            className="flex-1 w-full border-0"
            title={selectedDomain.domain_name}
            sandbox="allow-scripts allow-same-origin"
          />
        ) : htmlSourceUrl ? (
          <iframe
            ref={moduleFrame}
            onLoad={startModuleTimer}
            src={htmlSourceUrl}
            className="flex-1 w-full border-0"
            title={selectedDomain.domain_name}
            sandbox="allow-scripts allow-same-origin"
          />
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <Card>
              <CardContent className="py-12 text-center text-muted-foreground">
                <p>{renderContent("site.studentdashboard.3", "Er is nog geen inhoud beschikbaar voor dit domein.")}</p>
                <p className="text-sm">{renderContent("site.studentdashboard.4", "Neem contact op met je docent.")}</p>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    );
  }

  // Domain list
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <Button variant="ghost" size="sm" onClick={() => navigate("/")} className="mb-4">
          <ArrowLeft className="h-4 w-4 mr-1" />{renderContent("site.studentdashboard.5", "Terug naar home")}</Button>

        <h1 className="text-2xl font-bold text-foreground mb-2">{renderContent("site.studentdashboard.6", "Mijn Leeromgeving")}</h1>
        <p className="text-muted-foreground mb-6">{renderContent("site.studentdashboard.7", "Jouw persoonlijke domeinen met lesstof en oefenvragen")}</p>

        {domains.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center text-muted-foreground">
              <BookOpen className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>{renderContent("site.studentdashboard.8", "Er zijn nog geen domeinen aan jou toegewezen.")}</p>
              <p className="text-sm">{renderContent("site.studentdashboard.4", "Neem contact op met je docent.")}</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-4">
            {domains.map((d) => (
              <Card
                key={d.id}
                className="learning-domain-card min-w-0 cursor-pointer"
                role="button"
                tabIndex={0}
                aria-label={d.domain_name}
                onKeyDown={(event) => {
                  if (event.target === event.currentTarget && (event.key === 'Enter' || event.key === ' ')) {
                    event.preventDefault();
                    handleSelectDomain(d);
                  }
                }}
                onClick={() => handleSelectDomain(d)}
              >
                <CardContent className="h-full p-4 flex flex-col gap-4">
                  <div className="flex items-center justify-between">
                    <div className="bg-card-accent/10 p-2 rounded-full shrink-0">
                      <BookOpen className="h-5 w-5 text-card-accent" />
                    </div>
                    <ChevronRight className="h-5 w-5 text-card-accent/60 shrink-0" />
                  </div>
                    <div className="flex flex-1 flex-col gap-2 min-w-0">
                      <p className="font-semibold break-words">{d.domain_name}</p>
                      {d.description && (
                        <p className="text-sm text-muted-foreground break-words">{d.description}</p>
                      )}
                      <p className="text-xs text-muted-foreground mt-auto pt-2">
                        {renderContent("site.studentdashboard.14", "Toegevoegd op:")} {formatAddedAt(d.created_at)}
                      </p>
                    </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentDashboard;