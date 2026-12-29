import { useContent } from "@/hooks/useContent";
import { Button } from "@/components/ui/button";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import logoBrain from "@/assets/logo-brain.png";
type HeaderProps = { compact?: boolean };

const Header = ({ compact = false }: HeaderProps) => {
  const { pathname } = useLocation();
  const { getContent, renderContent } = useContent();
  const {
    user,
    profile,
    signOut
  } = useAuth();
  return <header className="bg-primary text-primary-foreground">
      <div className={`container mx-auto px-4 ${compact ? "py-1.5" : "py-2.5"}`}>
        <div className="flex items-center justify-between">
          <Link to="/" className="site-no-hover flex items-center space-x-3">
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
                <h1 className="text-base font-bold">{renderContent("site.header.1", "Rekenslim.nl")}</h1>
                <p className="hidden text-[11px] opacity-80 sm:block">{renderContent("site.header.2", "Slim leren omgaan met rekenen")}</p>
              </div>
            ) : (
              <div>
                <h1 className="text-xl font-bold">{renderContent("site.header.1", "Rekenslim.nl")}</h1>
                <p className="text-xs opacity-90">{renderContent("site.header.2", "Slim leren omgaan met rekenen")}</p>
              </div>
            )}
          </Link>
          
          <nav className="hidden md:flex items-center space-x-6">
            {pathname !== "/" && (
              <Link to="/" className="hover:opacity-80 transition-opacity">{renderContent("site.header.3", "Home")}</Link>
            )}
            
            {profile?.role === 'admin' && (
              <Link to="/admin" className="hover:opacity-80 transition-opacity">{renderContent("site.header.4", "Admin")}</Link>
            )}
            {user ? (
              <Button variant="secondary" size="sm" onClick={signOut}>{renderContent("site.header.5", "Uitloggen")}</Button>
            ) : (
              <Link to="/auth">
                <Button variant="secondary" size="sm">{renderContent("site.header.6", "Inloggen")}</Button>
              </Link>
            )}
          </nav>

          <div className="md:hidden">
            {user ? (
              <Button variant="secondary" size="sm" onClick={signOut}>{renderContent("site.header.5", "Uitloggen")}</Button>
            ) : (
              <Link to="/auth">
                <Button variant="secondary" size="sm">{renderContent("site.header.6", "Inloggen")}</Button>
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>;
};
export default Header;