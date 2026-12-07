import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import logoBrain from "@/assets/logo-brain.png";
type HeaderProps = { compact?: boolean };

const Header = ({ compact = false }: HeaderProps) => {
  const {
    user,
    profile,
    signOut
  } = useAuth();
  return <header className="border-b border-border bg-card text-foreground">
      <div className={`container mx-auto px-4 ${compact ? "py-1.5" : "py-2.5"}`}>
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center space-x-3">
            <img
              src={logoBrain}
              alt="Rekenslim.nl logo"
              width={40}
              height={40}
              loading="lazy"
              className={compact ? "h-7 w-7 shrink-0 rounded-lg" : "h-9 w-9 shrink-0 rounded-lg"}
            />
            {compact ? (
              <div className="flex items-baseline gap-2">
                <h1 className="text-base font-bold text-primary">Rekenslim.nl</h1>
                <p className="hidden text-[11px] text-muted-foreground sm:block">
                  Slim leren omgaan met rekenen
                </p>
              </div>
            ) : (
              <div>
                <h1 className="text-xl font-bold text-primary">Rekenslim.nl</h1>
                <p className="text-xs text-muted-foreground">Slim leren omgaan met rekenen</p>
              </div>
            )}
          </Link>
          
          <nav className="hidden md:flex items-center space-x-6">
            <Link to="/" className="transition-colors hover:text-primary">
              Home
            </Link>
            
            {profile?.role === 'admin' && (
              <Link to="/admin" className="transition-colors hover:text-primary">
                Admin
              </Link>
            )}
            {user ? (
              <Button variant="default" size="sm" onClick={signOut}>
                Uitloggen
              </Button>
            ) : (
              <Link to="/auth">
                <Button variant="default" size="sm">
                  Inloggen
                </Button>
              </Link>
            )}
          </nav>

          <div className="md:hidden">
            {user ? (
              <Button variant="default" size="sm" onClick={signOut}>
                Uitloggen
              </Button>
            ) : (
              <Link to="/auth">
                <Button variant="default" size="sm">
                  Inloggen
                </Button>
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>;
};
export default Header;