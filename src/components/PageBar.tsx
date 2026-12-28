import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useContent } from "@/hooks/useContent";

/** Blue top bar with a back button, matching the bar above the HTML tests. */
export default function PageBar({ title, back = "/" }: { title: ReactNode; back?: string }) {
  const navigate = useNavigate();
  const { renderContent } = useContent();
  return (
    <header className="shrink-0 border-b border-border bg-primary text-primary-foreground px-3 py-2 flex items-center justify-between gap-3">
      <Button variant="ghost" size="sm" onClick={() => navigate(back)} className="text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground">
        <ArrowLeft className="h-4 w-4 mr-1" />{renderContent("site.htmltest.6", "Terug")}
      </Button>
      <p className="text-sm font-semibold truncate">{title}</p>
    </header>
  );
}
