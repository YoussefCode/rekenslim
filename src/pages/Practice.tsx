import { useContent } from "@/hooks/useContent";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, FileText } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";

interface PracticeMaterial {
  id: string;
  title: string;
  description: string | null;
  html_file_url: string | null;
}

const Practice = () => {
  const { getContent, renderContent } = useContent();
  const navigate = useNavigate();
  const { data: materials = [], isLoading, isError } = useQuery({
    queryKey: ["practice-materials"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("practice_materials")
        .select("id, title, description, html_file_url")
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: true });
      if (error) throw error;
      return (data || []) as PracticeMaterial[];
    },
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 to-secondary/5 p-6">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-10 mt-8">
          <h1 className="text-3xl font-bold text-foreground">{renderContent("site.practice.1", "Oefenen")}</h1>
          <p className="text-muted-foreground mt-2">{renderContent("site.practice.2", "Kies een oefenset om te starten")}</p>
        </div>

        {isLoading && <p className="text-center text-muted-foreground">{renderContent("site.practice.3", "Oefenmateriaal laden...")}</p>}
        {isError && <p className="text-center text-muted-foreground">{renderContent("site.practice.4", "Het oefenmateriaal kon niet worden geladen. Probeer het opnieuw.")}</p>}
        {!isLoading && !isError && materials.length === 0 && (
          <p className="text-center text-muted-foreground">{renderContent("site.practice.5", "Er is nog geen oefenmateriaal beschikbaar.")}</p>
        )}

        {materials.length > 0 && (
          <div className="mt-6">
            <h2 className="text-xl font-bold text-foreground mb-1">{renderContent("site.practice.6", "Oefenmateriaal")}</h2>
            <p className="text-sm text-muted-foreground mb-4">{renderContent("site.practice.7", "Kies een onderdeel en start direct met de oefeningen.")}</p>
            <div className="grid gap-3">
              {materials.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  className="text-left rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  onClick={() => navigate(`/oefenen/materiaal/${m.id}`)}
                >
                <Card className="hover:shadow-lg transition-shadow">
                  <CardHeader className="flex flex-row items-center gap-4">
                    <div className="w-14 h-14 rounded-full bg-gradient-to-r from-primary to-primary/80 flex items-center justify-center text-white shrink-0">
                      <FileText size={28} />
                    </div>
                    <div>
                      <CardTitle className="text-xl">{m.title}</CardTitle>
                      <CardDescription>{m.description || "Klik om te starten"}</CardDescription>
                    </div>
                  </CardHeader>
                </Card>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="mt-8">
          <Button variant="outline" onClick={() => navigate("/")}>
            <ArrowLeft className="mr-2 h-4 w-4" />{renderContent("site.practice.8", "Terug naar home")}</Button>
        </div>
      </div>
    </div>
  );
};

export default Practice;
