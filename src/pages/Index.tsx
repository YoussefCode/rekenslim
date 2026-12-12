import { useState } from "react";
import {
  BookOpen,
  Brain,
  Calculator,
  ClipboardList,
  Divide,
  GraduationCap,
  HeartHandshake,
  Mail,
  MapPin,
  Percent,
  Ruler,
  Target,
  TrendingUp
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import Header from "@/components/Header";

const domains = [
  {
    id: "getallen",
    title: "Getallen",
    description: "Rekenen met hele getallen, kommagetallen en percentages",
    icon: Calculator
  },
  {
    id: "verhoudingen",
    title: "Verhoudingen",
    description: "Verhoudingstabellen, procenten en schaal",
    icon: TrendingUp
  },
  {
    id: "procenten",
    title: "Procenten",
    description: "Percentages omzetten, korting, btw en groei",
    icon: Percent
  },
  {
    id: "breuken",
    title: "Breuken",
    description: "Tellers, noemers, gelijknamig maken en gemengde getallen",
    icon: Divide
  },
  {
    id: "meten",
    title: "Meten en meetkunde",
    description: "Lengte, oppervlakte, inhoud, hoeken, driehoeken en symmetrie",
    icon: Ruler
  },
  {
    id: "verbanden",
    title: "Verbanden",
    description: "Formules, tabellen en grafieken",
    icon: BookOpen
  }
];

const Index = () => {
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const isStudent = !!user && profile?.role === "student";
  const isAdmin = !!user && profile?.role === "admin";
  const [activeDomain, setActiveDomain] = useState(domains[0].id);

  const pillars = [
    {
      icon: Brain,
      title: "Vooronderzoek",
      text: "Bij dyscalculie of een hardnekkige rekenachterstand."
    },
    {
      icon: ClipboardList,
      title: "Handelingsplan",
      text: "Duidelijke doelen en een werkplan op maat."
    },
    {
      icon: HeartHandshake,
      title: "Begeleiding",
      text: "Samen groeien in resultaat en zelfvertrouwen."
    }
  ];

  const current =
    domains.find((d) => d.id === activeDomain) ?? domains[0];
  const CurrentIcon = current.icon;

  return (
    <div className="min-h-screen bg-background">
      <Header compact />

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary to-primary/80 text-primary-foreground">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-24 -right-16 h-64 w-64 rounded-full bg-primary-foreground/10 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-28 -left-10 h-64 w-64 rounded-full bg-primary-foreground/5 blur-3xl"
        />

        <div className="container relative z-10 mx-auto px-4 py-5 text-center sm:py-6">
          <span className="inline-flex items-center rounded-full bg-primary-foreground px-3 py-1 text-xs font-semibold text-primary">
            Rekenonderzoek &amp; begeleiding
          </span>

          <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
            Rekenslim.nl
          </h1>
          <p className="mx-auto mt-1 max-w-md text-sm text-primary-foreground/85">
            Kies je niveau en start direct.
          </p>

          <div className="mt-3 flex flex-wrap justify-center gap-2">
            <Button
              size="default"
              variant="secondary"
              onClick={() => navigate("/quiz-selection")}
              className="gap-2 shadow-sm transition-transform hover:-translate-y-0.5"
            >
              <Calculator className="h-4 w-4" />
              Start rekentest
            </Button>
            <Button
              size="default"
              variant="outline"
              onClick={() => navigate("/dyscalculie-test")}
              className="gap-2 border-primary-foreground/40 bg-transparent text-primary-foreground transition-transform hover:-translate-y-0.5 hover:bg-primary-foreground/10 hover:text-primary-foreground"
            >
              <Brain className="h-4 w-4" />
              Maak dyscalculie test
            </Button>
            <Button
              size="default"
              variant="outline"
              onClick={() => navigate("/oefenen")}
              className="gap-2 border-primary-foreground/40 bg-transparent text-primary-foreground transition-transform hover:-translate-y-0.5 hover:bg-primary-foreground/10 hover:text-primary-foreground"
            >
              <BookOpen className="h-4 w-4" />
              Oefenen
            </Button>
            {isStudent && (
              <Button
                size="default"
                variant="outline"
                onClick={() => navigate("/mijn-omgeving")}
                className="gap-2 border-primary-foreground/40 bg-transparent text-primary-foreground transition-transform hover:-translate-y-0.5 hover:bg-primary-foreground/10 hover:text-primary-foreground"
              >
                <GraduationCap className="h-4 w-4" />
                Mijn leeromgeving
              </Button>
            )}
            {isAdmin && (
              <Button
                size="default"
                variant="outline"
                onClick={() => navigate("/admin")}
                className="gap-2 border-primary-foreground/40 bg-transparent text-primary-foreground transition-transform hover:-translate-y-0.5 hover:bg-primary-foreground/10 hover:text-primary-foreground"
              >
                <Target className="h-4 w-4" />
                Beheer
              </Button>
            )}
          </div>
        </div>
      </section>

      {/* Pillars */}
      <section className="py-5">
        <div className="container mx-auto px-4">
          <div className="mx-auto grid max-w-4xl gap-3 sm:grid-cols-3">
            {pillars.map(({ icon: Icon, title, text }) => (
              <div
                key={title}
                className="rounded-lg border border-border bg-card p-3 text-center shadow-sm transition-all hover:-translate-y-1 hover:shadow-md"
              >
                <div className="mx-auto mb-2 inline-flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
                  <Icon className="h-4 w-4 text-primary" />
                </div>
                <h2 className="text-sm font-semibold text-foreground">
                  {title}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  {text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive lesson & practice material */}
      <section className="pb-10">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-4xl">
            <h2 className="text-center text-lg font-semibold text-foreground">
              Les- en oefenmateriaal
            </h2>
            <p className="mx-auto mt-1 max-w-md text-center text-sm text-muted-foreground">
              Kies een domein en bekijk de uitleg of maak direct oefenvragen.
            </p>

            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {domains.map(({ id, title, icon: Icon }) => {
                const isActive = id === activeDomain;
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setActiveDomain(id)}
                    className={`flex items-center gap-2.5 rounded-lg border p-2.5 text-left transition-all ${
                      isActive
                        ? "border-primary bg-primary/10 shadow-sm"
                        : "border-border bg-card hover:-translate-y-0.5 hover:border-primary/40 hover:bg-primary/5"
                    }`}
                  >
                    <span
                      className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                        isActive
                          ? "bg-primary text-primary-foreground"
                          : "bg-primary/10 text-primary"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="text-sm font-medium text-foreground">
                      {title}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-3 rounded-lg border border-border bg-card p-4 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10">
                    <CurrentIcon className="h-5 w-5 text-primary" />
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-foreground">
                      {current.title}
                    </h3>
                    <p className="mt-1 max-w-md text-xs leading-relaxed text-muted-foreground">
                      {current.description}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-2"
                    onClick={() => navigate(`/oefenen/${current.id}`)}
                  >
                    <BookOpen className="h-4 w-4" />
                    Uitleg bekijken
                  </Button>
                  <Button
                    size="sm"
                    className="gap-2"
                    onClick={() => navigate(`/oefenen/${current.id}/vragen`)}
                  >
                    <Target className="h-4 w-4" />
                    Oefenvragen maken
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact */}
      <footer className="border-t border-border bg-primary text-primary-foreground">
        <div className="container mx-auto flex max-w-4xl flex-col items-center gap-3 px-4 py-8 text-center">
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm">
            <a
              href="https://www.rekenslim.nl"
              target="_blank"
              rel="noreferrer"
              className="transition-opacity hover:opacity-80"
            >
              www.rekenslim.nl
            </a>
            <a
              href="mailto:info@rekenslim.nl"
              className="inline-flex items-center gap-2 transition-opacity hover:opacity-80"
            >
              <Mail className="h-4 w-4" />
              info@rekenslim.nl
            </a>
            <span className="inline-flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              Amsterdam
            </span>
          </div>
          <p className="text-xs text-primary-foreground/75">
            Samen bouwen we aan rekenvaardigheid
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
