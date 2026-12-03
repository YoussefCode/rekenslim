import {
  ArrowRight,
  BookOpen,
  Brain,
  Calculator,
  ClipboardList,
  GraduationCap,
  HeartHandshake,
  Mail,
  MapPin,
  Target
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import Header from "@/components/Header";

const Index = () => {
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const isStudent = !!user && profile?.role === "student";
  const isAdmin = !!user && profile?.role === "admin";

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

  return (
    <div className="min-h-screen bg-background">
      <Header />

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

        <div className="container relative z-10 mx-auto px-4 py-11 text-center sm:py-12">
          <span className="inline-flex items-center rounded-full bg-primary-foreground px-3 py-1 text-xs font-semibold text-primary">
            Rekenonderzoek &amp; begeleiding
          </span>

          <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
            Rekenslim.nl
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm text-primary-foreground/85 sm:text-base">
            Kies je niveau en start direct.
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button
              size="lg"
              variant="secondary"
              onClick={() => navigate("/quiz-selection")}
              className="gap-2 shadow-sm transition-transform hover:-translate-y-0.5"
            >
              <Calculator className="h-4 w-4" />
              Start quiz
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => navigate("/dyscalculie-test")}
              className="gap-2 border-primary-foreground/40 bg-transparent text-primary-foreground transition-transform hover:-translate-y-0.5 hover:bg-primary-foreground/10 hover:text-primary-foreground"
            >
              <Brain className="h-4 w-4" />
              Maak dyscalculie test
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => navigate("/oefenen")}
              className="gap-2 border-primary-foreground/40 bg-transparent text-primary-foreground transition-transform hover:-translate-y-0.5 hover:bg-primary-foreground/10 hover:text-primary-foreground"
            >
              <BookOpen className="h-4 w-4" />
              Oefenen
            </Button>
            {isStudent && (
              <Button
                size="lg"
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
                size="lg"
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
      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="mx-auto grid max-w-4xl gap-4 sm:grid-cols-3">
            {pillars.map(({ icon: Icon, title, text }) => (
              <div
                key={title}
                className="rounded-lg border border-border bg-card p-5 text-center shadow-sm transition-all hover:-translate-y-1 hover:shadow-md"
              >
                <div className="mx-auto mb-3 inline-flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                  <Icon className="h-5 w-5 text-primary" />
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

          <div className="mx-auto mt-8 flex max-w-4xl justify-center">
            <Button
              variant="ghost"
              onClick={() => navigate("/quiz-selection")}
              className="gap-2 text-primary hover:bg-primary/10 hover:text-primary"
            >
              Bekijk de domeinen
              <ArrowRight className="h-4 w-4" />
            </Button>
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
