import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { Calculator, BookOpen, TrendingUp, Divide, ArrowLeft, Percent, Ruler, FileText } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";

interface PracticeMaterial {
  id: string;
  title: string;
  description: string | null;
  html_file_url: string | null;
}

const domains = [
  {
    id: "getallen",
    title: "Getallen",
    description: "Rekenen met hele getallen, kommagetallen en percentages",
    icon: Calculator,
    color: "from-primary to-primary/80",
  },
  {
    id: "verhoudingen",
    title: "Verhoudingen",
    description: "Verhoudingstabellen, procenten en schaal",
    icon: TrendingUp,
    color: "from-primary to-primary/80",
  },
  {
    id: "procenten",
    title: "Procenten",
    description: "Percentages omzetten, korting, btw en groei",
    icon: Percent,
    color: "from-primary to-primary/80",
  },
  {
    id: "breuken",
    title: "Breuken",
    description: "Tellers, noemers, gelijknamig maken en gemengde getallen",
    icon: Divide,
    color: "from-primary to-primary/80",
  },
  {
    id: "meten",
    title: "Meten en meetkunde",
    description: "Lengte, oppervlakte, inhoud, hoeken, driehoeken en symmetrie",
    icon: Ruler,
    color: "from-primary to-primary/80",
  },
  {
    id: "verbanden",
    title: "Verbanden",
    description: "Formules, tabellen en grafieken",
    icon: BookOpen,
    color: "from-primary to-primary/80",
  },
];

const Practice = () => {
  const navigate = useNavigate();
  const [materials, setMaterials] = useState<PracticeMaterial[]>([]);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      const { data } = await supabase
        .from("practice_materials")
        .select("id, title, description, html_file_url")
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: true });

      if (!cancelled) setMaterials((data as PracticeMaterial[]) || []);
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 to-secondary/5 p-6">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-10 mt-8">
          <h1 className="text-3xl font-bold text-foreground">Oefenen</h1>
          <p className="text-muted-foreground mt-2">Kies een domein om mee te oefenen</p>
        </div>

        <div className="grid gap-4">
          {domains.map((domain) => {
            const Icon = domain.icon;
            return (
              <Card
                key={domain.id}
                className="cursor-pointer hover:shadow-lg transition-shadow"
                onClick={() => navigate(`/oefenen/${domain.id}`)}
              >
                <CardHeader className="flex flex-row items-center gap-4">
                  <div className={`w-14 h-14 rounded-full bg-gradient-to-r ${domain.color} flex items-center justify-center text-white shrink-0`}>
                    <Icon size={28} />
                  </div>
                  <div>
                    <CardTitle className="text-xl">{domain.title}</CardTitle>
                    <CardDescription>{domain.description}</CardDescription>
                  </div>
                </CardHeader>
              </Card>
            );
          })}
        </div>

        {materials.length > 0 && (
          <div className="mt-10">
            <h2 className="text-xl font-bold text-foreground mb-1">Oefenmateriaal</h2>
            <p className="text-sm text-muted-foreground mb-4">
              Kies een onderdeel en start direct met de oefeningen.
            </p>
            <div className="grid gap-3">
              {materials.map((m) => (
                <Card
                  key={m.id}
                  className="cursor-pointer hover:shadow-lg transition-shadow"
                  onClick={() => navigate(`/oefenen/materiaal/${m.id}`)}
                >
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
              ))}
            </div>
          </div>
        )}

        <div className="mt-8">
          <Button variant="outline" onClick={() => navigate("/")}>
            <ArrowLeft className="mr-2 h-4 w-4" /> Terug naar home
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Practice;
