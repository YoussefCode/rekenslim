import { useState } from "react";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Calculator,
  CheckCircle2,
  ClipboardList,
  Divide,
  GraduationCap,
  Laptop,
  Mail,
  MapPin,
  Percent,
  Ruler,
  Search,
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

const features = [
  {
    icon: Search,
    title: "Rekenonderzoek en screening",
    text: "Inzicht in rekenvaardigheid en mogelijke dyscalculie.",
    to: "/dyscalculie-test"
  },
  {
    icon: BarChart3,
    title: "Analyse en handelingsplan",
    text: "Duidelijke rapportage en persoonlijk plan."
  },
  {
    icon: Laptop,
    title: "Begeleiding en monitoring",
    text: "Oefenen via onze digitale leeromgeving.",
    to: "/oefenen"
  },
  {
    icon: GraduationCap,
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
      <section className="relative overflow-hidden">
        <img
          src={heroClassroom}
          alt=""
          aria-hidden
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-br from-primary/95 via-primary/85 to-primary/65"
        />

        <div className="container relative z-10 mx-auto px-4 py-10 sm:py-14">
          <div className="max-w-xl">
            <span className="inline-flex -rotate-2 items-center rounded-full bg-primary-foreground/90 px-3 py-1 text-xs font-bold text-success shadow-sm">
              Samen sterker in rekenen!
            </span>

            <h1 className="mt-3 text-3xl font-bold tracking-tight text-primary-foreground sm:text-5xl">
              Rekenslim.nl
            </h1>
            <p className="mt-2 text-lg font-semibold text-primary-foreground sm:text-2xl">
              Ontdek waar rekenen vastloopt.
            </p>
            <p className="text-lg font-semibold text-highlight sm:text-2xl">
              Werk gericht aan vooruitgang.
            </p>

            <p className="mt-3 max-w-md text-sm leading-relaxed text-primary-foreground/85">
              Rekenonderzoek, leerlingbegeleiding en persoonlijke
              handelingsplannen voor het basis- en voortgezet onderwijs.
            </p>

            <Button
              size="lg"
              variant="secondary"
              className="mt-5 gap-2 rounded-full px-6 shadow-md transition-transform hover:-translate-y-0.5"
              onClick={() => navigate("/quiz-selection")}
            >
              <ClipboardList className="h-4 w-4" />
              Start een rekenonderzoek
              <ArrowRight className="h-4 w-4" />
            </Button>

            <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-medium text-primary-foreground">
              {audience.map((item) => (
                <span key={item} className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-success" />
                  {item}
                </span>
              ))}
            </div>

            {(isStudent || isAdmin) && (
              <div className="mt-4 flex flex-wrap gap-2">
                {isStudent && (
                  <Button
                    variant="outline"
                    className="gap-2 border-primary-foreground/40 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
                    onClick={() => navigate("/mijn-omgeving")}
                  >
                    <GraduationCap className="h-4 w-4" />
                    Mijn leeromgeving
                  </Button>
                )}
                {isAdmin && (
                  <Button
                    variant="outline"
                    className="gap-2 border-primary-foreground/40 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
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

      {/* Feature cards */}
      <section className="py-8">
        <div className="container mx-auto px-4">
          <div className="mx-auto grid max-w-5xl gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {features.map(({ icon: Icon, title, text, to }) => {
              const inner = (
                <>
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                    <Icon className="h-5 w-5 text-primary" />
                  </span>
                  <h2 className="mt-3 text-sm font-bold text-foreground">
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
                  className="rounded-xl border border-primary/15 bg-primary/[0.06] p-4 text-left transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-md"
                >
                  {inner}
                </button>
              ) : (
                <div
                  key={title}
                  className="rounded-xl border border-primary/15 bg-primary/[0.06] p-4"
                >
                  {inner}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Voor scholen */}
      <section className="pb-10">
        <div className="container mx-auto px-4">
          <div className="mx-auto flex max-w-5xl flex-col items-center gap-6 rounded-2xl border border-primary/15 bg-primary/[0.06] p-5 sm:flex-row sm:p-7">
            <img
              src={scholenMug}
              alt="Mok met potloden en een liniaal op een bureau"
              width={420}
              height={315}
              loading="lazy"
              className="h-44 w-full shrink-0 rounded-xl object-cover sm:h-52 sm:w-64"
            />
            <div className="flex-1">
              <h2 className="text-xl font-bold text-primary sm:text-2xl">
                Voor scholen
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Ondersteuning bij rekenproblematiek en leerlingontwikkeling.
              </p>
              <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                {schoolBullets.map((item) => (
                  <li
                    key={item}
                    className="flex items-center gap-2 text-sm text-foreground"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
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
