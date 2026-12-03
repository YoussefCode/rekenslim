import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import logoBadge from "@/assets/logo-badge.png";
const Header = () => {
  const {
    user,
    profile,
    signOut
  } = useAuth();
  return <header className="bg-primary text-primary-foreground">
      <div className="container mx-auto px-4 py-2.5">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center space-x-3">
            <img
              src={logoBadge}
              alt="Rekenslim.nl logo"
              width={40}
              height={40}
              loading="lazy"
              className="h-9 w-9 shrink-0 rounded-lg"
            />
            <div>
              <h1 className="text-xl font-bold">Rekenslim.nl</h1>
              <p className="text-xs opacity-90">Slim leren omgaan met rekenen</p>
            </div>
          </Link>
          
          <nav className="hidden md:flex items-center space-x-6">
            <Link to="/" className="hover:opacity-80 transition-opacity">
              Home
            </Link>
            
            {profile?.role === 'admin' && (
              <Link to="/admin" className="hover:opacity-80 transition-opacity">
                Admin
              </Link>
            )}
            {user ? (
              <Button variant="secondary" size="sm" onClick={signOut}>
                Uitloggen
              </Button>
            ) : (
              <Link to="/auth">
                <Button variant="secondary" size="sm">
                  Inloggen
                </Button>
              </Link>
            )}
          </nav>

          <div className="md:hidden">
            {user ? (
              <Button variant="secondary" size="sm" onClick={signOut}>
                Uitloggen
              </Button>
            ) : (
              <Link to="/auth">
                <Button variant="secondary" size="sm">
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