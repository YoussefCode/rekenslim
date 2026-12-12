import { useContent } from "@/hooks/useContent";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, BookOpen } from "lucide-react";

interface PracticeMaterial {
  id: string;
  title: string;
  description: string | null;
  html_file_url: string | null;
}

const PracticeMaterial = () => {
  const { getContent, renderContent } = useContent();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [material, setMaterial] = useState<PracticeMaterial | null>(null);
  const [loading, setLoading] = useState(true);
  const [htmlContent, setHtmlContent] = useState<string | null>(null);
  const [htmlSourceUrl, setHtmlSourceUrl] = useState<string | null>(null);
  const [loadingHtml, setLoadingHtml] = useState(false);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;

    (async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from("practice_materials")
        .select("id, title, description, html_file_url")
        .eq("id", id)
        .maybeSingle();

      if (cancelled) return;
      setMaterial(error || !data ? null : (data as PracticeMaterial));
      setLoading(false);
    })();

    return () => {
      cancelled = true;
    };
  }, [id]);

  useEffect(() => {
    const url = material?.html_file_url;
    if (!url) {
      setHtmlContent(null);
      setHtmlSourceUrl(null);
      return;
    }

    let cancelled = false;
    setLoadingHtml(true);
    setHtmlContent(null);
    setHtmlSourceUrl(null);

    (async () => {
      try {
        const controller = new AbortController();
        const timeoutId = window.setTimeout(() => controller.abort(), 12000);

        const response = await fetch(url, { signal: controller.signal });
        window.clearTimeout(timeoutId);

        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        const text = await response.text();
        if (!cancelled) setHtmlContent(text);
      } catch {
        // Fall back to opening the file directly when fetching it fails.
        if (!cancelled) setHtmlSourceUrl(url);
      } finally {
        if (!cancelled) setLoadingHtml(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [material?.html_file_url]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>{renderContent("site.practicematerial.4", "Laden...")}</p>
      </div>
    );
  }

  if (!material) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4 px-4 text-center">
        <p className="text-muted-foreground">{renderContent("site.practicematerial.5", "Dit oefenmateriaal bestaat niet (meer).")}</p>
        <Button variant="outline" onClick={() => navigate("/oefenen")}>
          <ArrowLeft className="h-4 w-4 mr-2" />{renderContent("site.practicematerial.6", "Terug naar oefenen")}</Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <div className="border-b border-border bg-primary text-primary-foreground px-4 py-2">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate("/oefenen")}
            className="text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
          >
            <ArrowLeft className="h-4 w-4 mr-1" />{renderContent("site.practicematerial.6", "Terug naar oefenen")}</Button>
          <p className="truncate text-sm font-semibold">{material.title}</p>
        </div>
      </div>

      {loadingHtml ? (
        <div className="flex-1 flex items-center justify-center">
          <p>{renderContent("site.practicematerial.4", "Laden...")}</p>
        </div>) : htmlContent ? (<iframe
          srcDoc={htmlContent}
          className="flex-1 w-full border-0"
          title={material.title}
          sandbox="allow-scripts allow-same-origin"
        />) : htmlSourceUrl ? (<iframe
          src={htmlSourceUrl}
          className="flex-1 w-full border-0"
          title={material.title}
          sandbox="allow-scripts allow-same-origin"
        />
      ) : (
        <div className="flex-1 flex items-center justify-center p-6">
          <Card className="max-w-md">
            <CardContent className="py-12 text-center text-muted-foreground">
              <BookOpen className="h-10 w-10 mx-auto mb-3 opacity-50" />
              <p>{renderContent("site.practicematerial.9", "Er is nog geen materiaal gekoppeld aan dit onderdeel.")}</p>
              <p className="text-sm">{renderContent("site.practicematerial.10", "Neem contact op met je docent.")}</p>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default PracticeMaterial;
