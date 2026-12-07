import { Fragment, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Calculator,
  Divide,
  GraduationCap,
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
import heroClassroom from "@/assets/hero-classroom.jpg";
import scholenMug from "@/assets/scholen-mug.jpg";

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

const steps = [
  {
    n: "01",
    title: "Rekenonderzoek",
    text: "Inzicht in rekenvaardigheid en mogelijke dyscalculie.",
    to: "/dyscalculie-test"
  },
  {
    n: "02",
    title: "Analyse en handelingsplan",
    text: "Duidelijke rapportage en een persoonlijk plan."
  },
  {
    n: "03",
    title: "Begeleiding en monitoring",
    text: "Oefenen in een digitale leeromgeving.",
    to: "/oefenen"
  },
  {
    n: "04",
    title: "Voor scholen",
    text: "Ondersteuning bij rekenproblematiek."
  }
];

const schoolBullets = [
  "Rekentoetsen en analyses",
  "Vooronderzoek dyscalculie",
  "Handelingsplannen",
  "Leerlingbegeleiding en monitoring"
];

const audience = ["Voor leerlingen", "Voor ouders", "Voor scholen"];

const Index = () => {
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const isStudent = !!user && profile?.role === "student";
  const isAdmin = !!user && profile?.role === "admin";
  const [activeDomain, setActiveDomain] = useState(domains[0].id);

  const current = domains.find((d) => d.id === activeDomain) ?? domains[0];
  const CurrentIcon = current.icon;

  return (
    <div className="min-h-screen bg-background">
      <Header compact />

      {/* Hero */}
      <section className="relative overflow-hidden bg-primary">
        <img
          src={heroClassroom}
          alt=""
          aria-hidden
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div aria-hidden className="absolute inset-0 bg-primary/85" />

        <div className="container relative z-10 mx-auto px-4 py-10 sm:py-14">
          <div className="max-w-xl">
            <div className="flex items-center gap-3">
              <span aria-hidden className="h-px w-8 bg-primary-foreground/60" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary-foreground/80">
                Rekenonderzoek &amp; begeleiding
              </span>
            </div>

            <h1 className="mt-4 text-4xl font-bold tracking-tight text-primary-foreground sm:text-5xl">
              Rekenslim.nl
            </h1>

            <p className="mt-3 text-lg font-semibold text-primary-foreground sm:text-2xl">
              Ontdek waar rekenen vastloopt.
            </p>
            <p className="text-lg font-semibold text-highlight sm:text-2xl">
              Werk gericht aan vooruitgang.
            </p>

            <p className="mt-4 max-w-md text-sm leading-relaxed text-primary-foreground/80">
              Rekenonderzoek, leerlingbegeleiding en persoonlijke
              handelingsplannen voor het basis- en voortgezet onderwijs.
            </p>

            <Button
              size="lg"
              variant="secondary"
              className="mt-6 gap-2 rounded-md px-6"
              onClick={() => navigate("/quiz-selection")}
            >
              Start een rekenonderzoek
              <ArrowRight className="h-4 w-4" />
            </Button>

            <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-primary-foreground/85">
              {audience.map((item, i) => (
                <Fragment key={item}>
                  {i > 0 && (
                    <span
                      aria-hidden
                      className="h-3 w-px bg-primary-foreground/30"
                    />
                  )}
                  <span>{item}</span>
                </Fragment>
              ))}
            </div>

            {(isStudent || isAdmin) && (
              <div className="mt-5 flex flex-wrap gap-2">
                {isStudent && (
                  <Button
                    variant="outline"
                    className="gap-2 rounded-md border-primary-foreground/40 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
                    onClick={() => navigate("/mijn-omgeving")}
                  >
                    <GraduationCap className="h-4 w-4" />
                    Mijn leeromgeving
                  </Button>
                )}
                {isAdmin && (
                  <Button
                    variant="outline"
                    className="gap-2 rounded-md border-primary-foreground/40 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
                    onClick={() => navigate("/admin")}
                  >
                    <Target className="h-4 w-4" />
                    Beheer
                  </Button>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Werkwijze */}
      <section className="bg-card">
        <div className="container mx-auto px-4">
          <div className="grid gap-px bg-border sm:grid-cols-2 lg:grid-cols-4">
            {steps.map(({ n, title, text, to }) => {
              const inner = (
                <>
                  <span className="text-xs font-semibold tabular-nums text-primary">
                    {n}
                  </span>
                  <h2 className="mt-3 text-sm font-semibold text-foreground">
                    {title}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {text}
                  </p>
                </>
              );

              return to ? (
                <button
                  key={title}
                  type="button"
                  onClick={() => navigate(to)}
                  className="bg-card p-5 text-left transition-colors hover:bg-primary/[0.05]"
                >
                  {inner}
                </button>
              ) : (
                <div key={title} className="bg-card p-5">
                  {inner}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Voor scholen */}
      <section className="border-t border-border bg-secondary/60">
        <div className="container mx-auto px-4 py-12 sm:py-16">
          <div className="grid items-stretch gap-0 overflow-hidden border border-border bg-card lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
            <div className="relative min-h-[220px]">
              <img
                src={scholenMug}
                alt="Mok met potloden en een liniaal op een bureau"
                width={420}
                height={315}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-primary/70 via-primary/10 to-transparent" />
              <p className="absolute bottom-4 left-5 right-5 text-sm font-medium text-primary-foreground">
                Basis- en voortgezet onderwijs
              </p>
            </div>
            <div className="p-6 sm:p-10">
              <div className="flex items-center gap-3">
                <span aria-hidden className="h-px w-8 bg-primary" />
                <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
                  Voor scholen
                </span>
              </div>
              <h2 className="mt-3 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Samen grip op rekenproblematiek
              </h2>
              <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted-foreground">
                Ondersteuning bij rekenproblematiek en leerlingontwikkeling, van
                eerste signaal tot begeleiding in de klas.
              </p>
              <ol className="mt-7 grid gap-px bg-border sm:grid-cols-2">
                {schoolBullets.map((item, i) => (
                  <li key={item} className="flex items-baseline gap-3 bg-card py-3 pr-4 sm:py-4">
                    <span className="text-xs font-semibold tabular-nums text-primary">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="text-sm font-medium text-foreground">{item}</span>
                  </li>
                ))}
              </ol>
              <a
                href="mailto:info@rekenslim.nl"
                className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-primary transition-colors hover:text-primary/80"
              >
                <Mail className="h-4 w-4" />
                Neem contact op voor uw school
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Les- en oefenmateriaal */}
      <section className="border-t border-border">
        <div className="container mx-auto px-4 py-10">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border pb-3">
            <h2 className="text-lg font-semibold tracking-tight text-foreground">
              Les- en oefenmateriaal
            </h2>
            <p className="text-xs text-muted-foreground">
              Kies een domein voor uitleg of oefenvragen
            </p>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-px bg-border sm:grid-cols-3">
            {domains.map(({ id, title, icon: Icon }) => {
              const isActive = id === activeDomain;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setActiveDomain(id)}
                  className={`flex items-center gap-2.5 p-3 text-left text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "bg-card text-foreground hover:bg-primary/[0.06]"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {title}
                </button>
              );
            })}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border border-border bg-card p-4">
            <div className="flex items-start gap-3">
              <CurrentIcon className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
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
                className="gap-2 rounded-md"
                onClick={() => navigate(`/oefenen/${current.id}`)}
              >
                <BookOpen className="h-4 w-4" />
                Uitleg bekijken
              </Button>
              <Button
                size="sm"
                className="gap-2 rounded-md"
                onClick={() => navigate(`/oefenen/${current.id}/vragen`)}
              >
                <Target className="h-4 w-4" />
                Oefenvragen maken
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Contact */}
      <footer className="border-t border-border bg-primary text-primary-foreground">
        <div className="container mx-auto flex flex-col items-center gap-3 px-4 py-6 text-center text-sm sm:flex-row sm:justify-between sm:gap-4 sm:text-left">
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
      </footer>
    </div>
  );
};

export default Index;
