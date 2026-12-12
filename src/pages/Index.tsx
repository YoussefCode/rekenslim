import { useContent } from "@/hooks/useContent";
import { useContext } from "react";
import { WebsiteEditingContext } from "@/components/EditableSiteText";
import {
  BookOpen,
  Brain,
  Calculator,
  ChevronDown,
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
  const { getContent, renderContent } = useContent();
  const { editing } = useContext(WebsiteEditingContext);
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const isStudent = !!user && profile?.role === "student";
  const isAdmin = !!user && profile?.role === "admin";

  const pillars = [
    {
      icon: Brain,
      title: renderContent("site.index.16", "Vooronderzoek"),
      summary: renderContent("site.index.summary.research", "We onderzoeken hoe de leerling rekent en waar problemen ontstaan. Dat geeft richting aan passende ondersteuning."),
      text: renderContent("site.index.17", "Bij aanhoudende rekenproblemen kijken we naar de denkstappen en rekenstrategieën van de leerling, niet alleen naar het antwoord.\n\n## Wat levert het op?\n- Inzicht in sterke kanten en rekenproblemen.\n- Advies over passende uitleg en oefeningen.\n- Een basis voor begeleiding of verder onderzoek.\n\nEen vooronderzoek is geen officiële diagnose van dyscalculie. Om dyscalculie vast te stellen is diagnostisch onderzoek nodig.\n\nVragen over het vooronderzoek? Mail naar info@rekenslim.nl.")
    },
    {
      icon: ClipboardList,
      title: renderContent("site.index.18", "Handelingsplan"),
      summary: renderContent("site.index.summary.plan", "We vertalen de bevindingen naar haalbare leerdoelen en een duidelijke aanpak. Zo weet iedereen waaraan wordt gewerkt."),
      text: renderContent("site.index.19", "Op basis van het vooronderzoek beschrijven we wat de leerling gaat oefenen, welke uitleg daarbij past en hoe we de voortgang volgen.\n\n## Wat staat er in het plan?\n- Doelen: haalbare leerdoelen voor de onderdelen die aandacht nodig hebben.\n- Aanpak: passende uitleg, rekenstrategieën en oefeningen.\n- Evaluatie: momenten om de voortgang te bespreken en het plan bij te stellen.\n\nHet plan geeft de leerling, de begeleider, ouders en school een gezamenlijke richting.\n\nVragen over een handelingsplan? Mail naar info@rekenslim.nl.")
    },
    {
      icon: HeartHandshake,
      title: renderContent("site.index.20", "Begeleiding"),
      summary: renderContent("site.index.summary.guidance", "De leerling oefent met klaargezet lesmateriaal in de eigen leeromgeving. De begeleiding sluit aan op de leerdoelen."),
      text: renderContent("site.index.21", "In Mijn leeromgeving vinden leerlingen de modules en materialen die voor hen zijn klaargezet. Zo kunnen ze gericht oefenen, tijdens de begeleiding of thuis.\n\n## Hoe werkt de leeromgeving?\n- Inloggen: open de persoonlijke leeromgeving met een leerlingaccount.\n- Oefenen: kies een toegewezen module en volg de uitleg en opdrachten.\n- Voortgang: ingezonden resultaten zijn terug te zien in het beheerportaal.\n\nResultaatregistratie werkt bij modules die hun resultaten doorsturen. Het aanbod en de uitleg kunnen per module verschillen.\n\nVragen over begeleiding? Mail naar info@rekenslim.nl.")
    }
  ];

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
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <svg viewBox="0 0 220 180" fill="none" className="absolute left-0 top-1/2 h-40 w-36 -translate-y-1/2 text-figure-yellow opacity-75 sm:left-4 sm:w-48 sm:opacity-90 lg:left-[8%]" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <g transform="translate(38 28) rotate(-12)">
              <path d="M0 12h24M12 0v24" strokeWidth="3" />
            </g>
            <path d="M112 22l36 58H76z" />
            <path d="M103 67h11v11" />
            <g transform="translate(22 100) rotate(-10)">
              <rect width="75" height="25" rx="3" />
              <path d="M12 0v10m12-10v6m12-6v10m12-10v6m12-6v10" />
            </g>
            <circle cx="149" cy="132" r="24" />
            <path d="M149 132l17-17" strokeDasharray="3 4" />
          </svg>
          <svg viewBox="0 0 220 180" fill="none" className="absolute right-0 top-1/2 h-40 w-36 -translate-y-1/2 text-accent opacity-75 sm:right-4 sm:w-48 sm:opacity-90 lg:right-[8%]" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <g transform="translate(143 24) rotate(12)">
              <path d="M0 24L24 0" strokeWidth="3" />
              <circle cx="3" cy="3" r="4" />
              <circle cx="21" cy="21" r="4" />
            </g>
            <path d="M37 52l25-15 25 15v29L62 96 37 81zM37 52l25 15 25-15M62 67v29" />
            <g transform="translate(128 108) rotate(-8)">
              <path d="M0 15h32" strokeWidth="3" />
              <circle cx="16" cy="2" r="2" fill="currentColor" />
              <circle cx="16" cy="28" r="2" fill="currentColor" />
            </g>
            <path d="M36 139h30m-30 10h30" strokeWidth="3" />
          </svg>
        </div>

        <div className="container relative z-10 mx-auto px-4 py-5 text-center sm:py-6">
          <span className="inline-flex items-center rounded-full bg-primary-foreground px-3 py-1 text-xs font-semibold text-primary">{renderContent("site.index.1", "Rekenonderzoek & begeleiding")}</span>

          <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">{renderContent("site.index.2", "Rekenslim.nl")}</h1>
          <p className="mx-auto mt-1 max-w-md text-sm text-primary-foreground/85">{renderContent("site.index.3", "Doe een rekentest of kies een oefenset.")}</p>

          <div className="mt-3 flex flex-wrap justify-center gap-2">
            <Button
              size="default"
              variant="secondary"
              onClick={() => navigate("/quiz-selection")}
              className="gap-2 shadow-sm transition-transform hover:-translate-y-0.5"
            >
              <Calculator className="h-4 w-4" />{renderContent("site.index.4", "Start rekentest")}</Button>
            <Button
              size="default"
              variant="outline"
              onClick={() => navigate("/dyscalculie-test")}
              className="gap-2 border-primary-foreground/40 bg-transparent text-primary-foreground transition-transform hover:-translate-y-0.5 hover:bg-primary-foreground/10 hover:text-primary-foreground"
            >
              <Brain className="h-4 w-4" />{renderContent("site.index.5", "Maak dyscalculietest")}</Button>
            <Button
              size="default"
              variant="outline"
              onClick={() => navigate("/oefenen")}
              className="gap-2 border-primary-foreground/40 bg-transparent text-primary-foreground transition-transform hover:-translate-y-0.5 hover:bg-primary-foreground/10 hover:text-primary-foreground"
            >
              <BookOpen className="h-4 w-4" />{renderContent("site.index.6", "Oefenen")}</Button>
            {isStudent && (
              <Button
                size="default"
                variant="outline"
                onClick={() => navigate("/mijn-omgeving")}
                className="gap-2 border-primary-foreground/40 bg-transparent text-primary-foreground transition-transform hover:-translate-y-0.5 hover:bg-primary-foreground/10 hover:text-primary-foreground"
              >
                <GraduationCap className="h-4 w-4" />{renderContent("site.index.7", "Mijn leeromgeving")}</Button>
            )}
            {isAdmin && (
              <Button
                size="default"
                variant="outline"
                onClick={() => navigate("/admin")}
                className="gap-2 border-primary-foreground/40 bg-transparent text-primary-foreground transition-transform hover:-translate-y-0.5 hover:bg-primary-foreground/10 hover:text-primary-foreground"
              >
                <Target className="h-4 w-4" />{renderContent("site.index.8", "Beheer")}</Button>
            )}
          </div>
        </div>
      </section>

      {/* Pillars */}
      <section className="py-7 sm:py-8">
        <div className="container mx-auto px-4">
          <div className="mx-auto grid max-w-6xl items-start gap-7 sm:grid-cols-3 sm:gap-5 lg:gap-8">
            {pillars.map(({ icon: Icon, title, summary, text }, index) => (
              <article
                key={index}
                className="home-pillar min-w-0 text-left"
              >
                <div className="home-pillar-heading mb-5 flex items-center gap-3">
                  <div className="home-pillar-icon inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10">
                    <Icon className="h-5 w-5 text-primary" strokeWidth={1.8} />
                  </div>
                  <h2 className="text-lg font-bold tracking-tight text-foreground">
                    {title}
                  </h2>
                </div>
                <div className="home-pillar-summary site-rich-copy text-left text-sm leading-relaxed text-foreground/80">
                  {summary}
                </div>
                <details className="home-pillar-details mt-3" open={editing ? true : undefined}>
                  <summary className="flex items-center justify-between gap-3 rounded-lg px-1 py-2 text-xs font-semibold text-primary">
                    {renderContent("site.index.readmore", "Lees meer")}
                    <ChevronDown aria-hidden="true" className="h-4 w-4 shrink-0" />
                  </summary>
                  <div className="site-rich-copy mt-3 text-left text-sm text-foreground/80">{text}</div>
                </details>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive lesson & practice material */}
      <section className="pb-10">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-4xl">
            <h2 className="text-center text-lg font-semibold text-foreground">{renderContent("site.index.9", "Les- en oefenmateriaal")}</h2>
            <p className="mx-auto mt-1 max-w-md text-center text-sm text-muted-foreground">{renderContent("site.index.10", "Bekijk de beschikbare oefensets en start direct met oefenen.")}</p>
            <div className="mt-3 text-center">
              <Button onClick={() => navigate("/oefenen")} className="gap-2">
                <BookOpen className="h-4 w-4" />{renderContent("site.index.11", "Bekijk oefenmateriaal")}</Button>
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
            >{renderContent("site.index.12", "www.rekenslim.nl")}</a>
            <a
              href="mailto:info@rekenslim.nl"
              className="inline-flex items-center gap-2 transition-opacity hover:opacity-80"
            >
              <Mail className="h-4 w-4" />{renderContent("site.index.13", "info@rekenslim.nl")}</a>
            <span className="inline-flex items-center gap-2">
              <MapPin className="h-4 w-4" />{renderContent("site.index.14", "Amsterdam")}</span>
          </div>
          <p className="text-xs text-primary-foreground/75">{renderContent("site.index.15", "Samen bouwen we aan rekenvaardigheid")}</p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
