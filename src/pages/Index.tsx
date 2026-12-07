import { useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Brain,
  Calculator,
  CheckCircle2,
  ClipboardList,
  Divide,
  GraduationCap,
  LineChart,
  Mail,
  MapPin,
  Percent,
  Ruler,
  School,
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
  { id: "getallen", title: "Getallen", description: "Rekenen met hele getallen, kommagetallen en percentages", icon: Calculator },
  { id: "verhoudingen", title: "Verhoudingen", description: "Verhoudingstabellen, procenten en schaal", icon: TrendingUp },
  { id: "procenten", title: "Procenten", description: "Percentages omzetten, korting, btw en groei", icon: Percent },
  { id: "breuken", title: "Breuken", description: "Tellers, noemers, gelijknamig maken en gemengde getallen", icon: Divide },
  { id: "meten", title: "Meten en meetkunde", description: "Lengte, oppervlakte, inhoud, hoeken, driehoeken en symmetrie", icon: Ruler },
  { id: "verbanden", title: "Verbanden", description: "Formules, tabellen en grafieken", icon: BookOpen }
];

const steps = [
  { n: "01", title: "Rekenonderzoek", text: "Inzicht in rekenvaardigheid en signalen van dyscalculie.", icon: Brain, to: "/dyscalculie-test", cta: "Maak de test" },
  { n: "02", title: "Analyse en handelingsplan", text: "Een heldere rapportage en een persoonlijk plan van aanpak.", icon: ClipboardList },
  { n: "03", title: "Begeleiding en monitoring", text: "Gericht oefenen in een digitale leeromgeving.", icon: LineChart, to: "/oefenen", cta: "Ga oefenen" },
  { n: "04", title: "Voor scholen", text: "Ondersteuning bij rekenproblematiek in de klas.", icon: School }
];

const schoolBullets = [
  "Rekentoetsen en analyses",
  "Vooronderzoek dyscalculie",
  "Handelingsplannen",
  "Leerlingbegeleiding en monitoring"
];

const audience = ["Voor leerlingen", "Voor ouders", "Voor scholen"];

const Eyebrow = ({ children, light = false }: { children: React.ReactNode; light?: boolean }) => (
  <div className="flex items-center gap-3">
    <span aria-hidden className={`h-px w-8 ${light ? "bg-primary-foreground/60" : "bg-primary"}`} />
    <span className={`text-[11px] font-bold uppercase tracking-[0.2em] ${light ? "text-primary-foreground/80" : "text-primary"}`}>
      {children}
    </span>
  </div>
);

const Index = () => {
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const isStudent = !!user && profile?.role === "student";
  const isAdmin = !!user && profile?.role === "admin";
  const [activeDomain, setActiveDomain] = useState(domains[0].id);
  const current = domains.find((d) => d.id === activeDomain) ?? domains[0];
  const CurrentIcon = current.icon;

  return (
    <div className="min-h-screen bg-background antialiased">
      <Header compact />

      {/* Hero */}
      <section className="relative overflow-hidden bg-primary">
        <div aria-hidden className="absolute inset-0 opacity-[0.08] [background-image:linear-gradient(hsl(var(--primary-foreground))_1px,transparent_1px),linear-gradient(90deg,hsl(var(--primary-foreground))_1px,transparent_1px)] [background-size:32px_32px]" />
        <div className="container relative mx-auto grid items-center gap-10 px-4 py-12 sm:py-16 lg:grid-cols-[1.1fr_0.9fr] lg:py-20">
          <div>
            <Eyebrow light>Rekenonderzoek &amp; begeleiding</Eyebrow>
            <h1 className="mt-5 text-4xl font-extrabold leading-[1.05] tracking-tight text-primary-foreground sm:text-5xl lg:text-6xl">
              Ontdek waar rekenen vastloopt.
              <span className="mt-1 block text-highlight">Werk gericht aan vooruitgang.</span>
            </h1>
            <p className="mt-6 max-w-lg text-base leading-relaxed text-primary-foreground/80">
              Rekenonderzoek, leerlingbegeleiding en persoonlijke handelingsplannen
              voor het basis- en voortgezet onderwijs.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Button size="lg" variant="secondary" className="h-12 gap-2 rounded-full px-7 font-semibold shadow-lg shadow-foreground/20" onClick={() => navigate("/quiz-selection")}>
                Start een rekenonderzoek
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button size="lg" variant="outline" className="h-12 rounded-full border-primary-foreground/40 bg-transparent px-7 font-semibold text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground" onClick={() => navigate("/oefenen")}>
                Naar oefenen
              </Button>
            </div>

            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-primary-foreground/90">
              {audience.map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-highlight" />
                  {item}
                </li>
              ))}
            </ul>

            {(isStudent || isAdmin) && (
              <div className="mt-6 flex flex-wrap gap-2">
                {isStudent && (
                  <Button variant="outline" size="sm" className="gap-2 rounded-full border-primary-foreground/40 bg-primary-foreground/10 text-primary-foreground hover:bg-primary-foreground/20 hover:text-primary-foreground" onClick={() => navigate("/mijn-omgeving")}>
                    <GraduationCap className="h-4 w-4" /> Mijn leeromgeving
                  </Button>
                )}
                {isAdmin && (
                  <Button variant="outline" size="sm" className="gap-2 rounded-full border-primary-foreground/40 bg-primary-foreground/10 text-primary-foreground hover:bg-primary-foreground/20 hover:text-primary-foreground" onClick={() => navigate("/admin")}>
                    <Target className="h-4 w-4" /> Beheer
                  </Button>
                )}
              </div>
            )}
          </div>

          <div className="relative hidden lg:block">
            <div className="overflow-hidden rounded-2xl border border-primary-foreground/20 shadow-2xl shadow-foreground/30">
              <img src={heroClassroom} alt="Leerling die rekenopgaven maakt in een schrift" className="aspect-[4/3] w-full object-cover" />
            </div>
            <div className="absolute -bottom-6 -left-6 w-64 rounded-xl bg-card p-4 shadow-xl">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Brain className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-bold text-foreground">Dyscalculie-screening</p>
                  <p className="text-xs text-muted-foreground">35 vragen · direct rapport</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Werkwijze */}
      <section className="py-16 sm:py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl">
            <Eyebrow>Onze werkwijze</Eyebrow>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
              Van eerste signaal tot zichtbare groei
            </h2>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map(({ n, title, text, icon: Icon, to, cta }) => (
              <div key={title} className="group relative flex flex-col rounded-2xl border border-border bg-card p-6 transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg">
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="text-sm font-bold tabular-nums text-muted-foreground/50">{n}</span>
                </div>
                <h3 className="mt-5 text-base font-bold text-foreground">{title}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{text}</p>
                {to && (
                  <button type="button" onClick={() => navigate(to)} className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary after:absolute after:inset-0">
                    {cta} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Les- en oefenmateriaal */}
      <section className="border-y border-border bg-card py-16 sm:py-20">
        <div className="container mx-auto px-4">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <Eyebrow>Les- en oefenmateriaal</Eyebrow>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
                Kies een domein en ga aan de slag
              </h2>
            </div>
            <p className="text-sm text-muted-foreground">Uitleg en oefenvragen per onderwerp</p>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-[1fr_1.1fr]">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-2">
              {domains.map(({ id, title, icon: Icon }) => {
                const isActive = id === activeDomain;
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setActiveDomain(id)}
                    className={`flex items-center gap-3 rounded-xl border p-4 text-left text-sm font-semibold transition-all ${
                      isActive
                        ? "border-primary bg-primary text-primary-foreground shadow-md shadow-primary/30"
                        : "border-border bg-background text-foreground hover:border-primary/40"
                    }`}
                  >
                    <Icon className="h-5 w-5 shrink-0" />
                    {title}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col justify-between rounded-2xl bg-gradient-to-br from-primary to-primary/80 p-8 text-primary-foreground">
              <div>
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-foreground/15">
                  <CurrentIcon className="h-7 w-7" />
                </span>
                <h3 className="mt-6 text-2xl font-extrabold tracking-tight">{current.title}</h3>
                <p className="mt-2 max-w-md text-sm leading-relaxed text-primary-foreground/80">{current.description}</p>
              </div>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button variant="secondary" className="gap-2 rounded-full font-semibold" onClick={() => navigate(`/oefenen/${current.id}`)}>
                  <BookOpen className="h-4 w-4" /> Uitleg bekijken
                </Button>
                <Button variant="outline" className="gap-2 rounded-full border-primary-foreground/40 bg-transparent font-semibold text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground" onClick={() => navigate(`/oefenen/${current.id}/vragen`)}>
                  <Target className="h-4 w-4" /> Oefenvragen maken
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Voor scholen */}
      <section className="py-16 sm:py-20">
        <div className="container mx-auto px-4">
          <div className="grid overflow-hidden rounded-3xl border border-border bg-card shadow-sm lg:grid-cols-2">
            <div className="relative min-h-[260px]">
              <img src={scholenMug} alt="Mok met potloden en een liniaal op een bureau" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
              <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-primary/80 via-primary/10 to-transparent" />
              <p className="absolute bottom-6 left-6 right-6 text-sm font-semibold text-primary-foreground">
                Basis- en voortgezet onderwijs
              </p>
            </div>
            <div className="p-8 sm:p-12">
              <Eyebrow>Voor scholen</Eyebrow>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-foreground">
                Samen grip op rekenproblematiek
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                Ondersteuning bij rekenproblematiek en leerlingontwikkeling, van eerste
                signaal tot begeleiding in de klas.
              </p>
              <ul className="mt-8 grid gap-3 sm:grid-cols-2">
                {schoolBullets.map((item) => (
                  <li key={item} className="flex items-start gap-3 rounded-xl bg-secondary p-4">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                    <span className="text-sm font-semibold text-foreground">{item}</span>
                  </li>
                ))}
              </ul>
              <Button asChild className="mt-8 h-11 gap-2 rounded-full px-6 font-semibold">
                <a href="mailto:info@rekenslim.nl">
                  <Mail className="h-4 w-4" /> Neem contact op voor uw school
                </a>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-foreground text-background">
        <div className="container mx-auto grid gap-8 px-4 py-12 sm:grid-cols-3">
          <div>
            <p className="text-lg font-extrabold">Rekenslim.nl</p>
            <p className="mt-2 text-sm text-background/60">Slim leren omgaan met rekenen</p>
          </div>
          <div className="space-y-2 text-sm">
            <p className="font-semibold">Contact</p>
            <a href="mailto:info@rekenslim.nl" className="flex items-center gap-2 text-background/70 hover:text-background">
              <Mail className="h-4 w-4" /> info@rekenslim.nl
            </a>
            <p className="flex items-center gap-2 text-background/70">
              <MapPin className="h-4 w-4" /> Amsterdam
            </p>
          </div>
          <div className="space-y-2 text-sm">
            <p className="font-semibold">Snel naar</p>
            <button type="button" onClick={() => navigate("/quiz-selection")} className="block text-background/70 hover:text-background">Rekenonderzoek</button>
            <button type="button" onClick={() => navigate("/dyscalculie-test")} className="block text-background/70 hover:text-background">Dyscalculie-test</button>
            <button type="button" onClick={() => navigate("/oefenen")} className="block text-background/70 hover:text-background">Oefenen</button>
          </div>
        </div>
        <div className="border-t border-background/10">
          <p className="container mx-auto px-4 py-4 text-xs text-background/50">© {new Date().getFullYear()} Rekenslim.nl</p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
