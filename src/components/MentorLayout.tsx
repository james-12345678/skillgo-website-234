import { Link, useLocation, useNavigate } from "react-router-dom";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { Toaster } from "@/components/ui/toaster";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

interface MentorLayoutProps {
  children: React.ReactNode;
}

const MentorLayout = ({ children }: MentorLayoutProps) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { toast } = useToast();

  const handleLogout = () => {
    logout();
    toast({ title: "Logged out successfully" });
    navigate("/signin", { replace: true });
  };

  const navLinks = [
    { name: "Dashboard", path: "/mentor-app" },
  ];

  return (
    <div className="min-h-screen bg-background font-poppins text-slate-900 overflow-x-hidden">
      {/* Minimal Header */}
      <header className="border-b-2 border-slate-100 sticky top-0 z-50 bg-white/95 backdrop-blur-md shadow-sm">
        <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-transparent via-logo-gold/20 to-transparent" />
        <div className="max-w-6xl mx-auto px-2 sm:px-4 h-16 sm:h-24 flex items-center justify-between relative">
          <Link to="/marketing" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <img
              src="/skillgo-logo.svg"
              alt="SkillGo"
              className="h-20 sm:h-28 object-contain"
            />
          </Link>

          <nav className="hidden sm:flex items-center gap-4 md:gap-12 lg:gap-20">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`text-xs sm:text-sm md:text-base font-semibold transition-colors whitespace-nowrap ${
                  location.pathname === link.path
                    ? "text-logo-gold"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {link.name}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2 sm:gap-4 md:gap-6">
            <div className="flex items-center gap-3 sm:gap-4">
              <div className="text-right hidden sm:block">
                <p className="text-xs sm:text-sm text-slate-600 truncate max-w-xs">{user?.email || ""}</p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={handleLogout}
                className="h-8 rounded-full border-logo-gold/30 px-3 sm:px-4 text-xs font-semibold !bg-logo-gold !text-white shadow-md hover:!bg-logo-blue hover:shadow-logo-gold/20 whitespace-nowrap"
              >
                Logout
              </Button>
            </div>

            {/* Mobile Menu Toggle */}
            <button
              className="md:hidden p-2 text-slate-600 hover:text-slate-900 transition-colors"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Menu */}
        {isMobileMenuOpen && (
          <div className="sm:hidden bg-white border-b-2 border-slate-100 animate-in slide-in-from-top duration-200">
            <nav className="max-w-6xl mx-auto flex flex-col p-3 space-y-2 px-2">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`block text-xs sm:text-sm font-semibold transition-colors py-2.5 px-3 rounded-lg ${
                    location.pathname === link.path
                      ? "text-logo-gold bg-logo-gold/10"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                  }`}
                >
                  {link.name}
                </Link>
              ))}

              {/* Divider */}
              <div className="h-px bg-slate-100 my-2"></div>

              {/* User Profile Section */}
              <div className="flex items-center px-3 py-2 bg-slate-50 rounded-lg w-full">
                <div className="w-8 h-8 rounded-full bg-logo-gold flex items-center justify-center font-bold text-xs text-white flex-shrink-0">
                  {user?.name?.charAt(0)?.toUpperCase() || "M"}
                </div>
                <span className="text-xs font-semibold text-slate-900 ml-2 flex-1 truncate">{user?.name || "Mentor"}</span>
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={handleLogout}
                className="w-full rounded-lg border-logo-gold/30 !bg-logo-gold !text-white hover:!bg-logo-blue hover:shadow-logo-gold/20 text-xs sm:text-sm font-semibold"
              >
                Logout
              </Button>
            </nav>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-2 sm:px-4 py-6 sm:py-8 md:py-12">
        {children}
      </main>

      <Toaster />
    </div>
  );
};

export default MentorLayout;
