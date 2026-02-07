import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Menu, X, LogIn, LayoutDashboard } from "lucide-react";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { onAuthChange, type User } from "@/lib/firebase";

export function Navigation() {
  const [isOpen, setIsOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const unsub = onAuthChange((u) => setUser(u));
    return unsub;
  }, []);

  return (
    <nav className="fixed w-full z-50 bg-background/80 backdrop-blur-md border-b border-white/5" data-testid="nav-main">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          <Link href="/" className="flex-shrink-0 cursor-pointer group">
            <span className="font-display text-2xl font-bold tracking-tighter group-hover:text-primary transition-colors">
              WALLETED <span className="text-primary">ATL</span>
            </span>
          </Link>

          <div className="hidden md:flex items-center space-x-8">
            <NavLink href="#about">About</NavLink>
            <NavLink href="#curriculum">Curriculum</NavLink>
            <NavLink href="#schedule">Schedule</NavLink>
            <NavLink href="#partners">Partners</NavLink>
            <Link href="/apply">
              <Button data-testid="button-nav-apply" className="bg-primary text-black hover:bg-white hover:text-black font-bold rounded-full px-6 shadow-[0_0_15px_rgba(255,215,0,0.3)] hover:shadow-[0_0_25px_rgba(255,255,255,0.4)] transition-all">
                Apply Now
              </Button>
            </Link>
            <Link href="/dashboard">
              <Button variant="ghost" size="sm" data-testid="button-nav-login">
                {user ? (
                  <>
                    <LayoutDashboard className="w-4 h-4 mr-1.5" />
                    Dashboard
                  </>
                ) : (
                  <>
                    <LogIn className="w-4 h-4 mr-1.5" />
                    Login
                  </>
                )}
              </Button>
            </Link>
          </div>

          <div className="md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="text-white hover:text-primary transition-colors p-2"
              data-testid="button-mobile-menu"
            >
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-background border-b border-white/10 overflow-hidden"
          >
            <div className="px-4 py-4 space-y-4">
              <MobileNavLink href="#about" onClick={() => setIsOpen(false)}>About</MobileNavLink>
              <MobileNavLink href="#curriculum" onClick={() => setIsOpen(false)}>Curriculum</MobileNavLink>
              <MobileNavLink href="#schedule" onClick={() => setIsOpen(false)}>Schedule</MobileNavLink>
              <MobileNavLink href="#partners" onClick={() => setIsOpen(false)}>Partners</MobileNavLink>
              <MobileNavLink href="#requirements" onClick={() => setIsOpen(false)}>Requirements</MobileNavLink>
              <Link href="/apply">
                <Button data-testid="button-mobile-apply" className="w-full bg-primary text-black font-bold mt-4">Apply Now</Button>
              </Link>
              <Link href="/dashboard">
                <Button variant="ghost" className="w-full mt-2" data-testid="button-mobile-login">
                  {user ? (
                    <>
                      <LayoutDashboard className="w-4 h-4 mr-1.5" />
                      Dashboard
                    </>
                  ) : (
                    <>
                      <LogIn className="w-4 h-4 mr-1.5" />
                      Login
                    </>
                  )}
                </Button>
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}

function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (href.startsWith("#")) {
      e.preventDefault();
      const element = document.querySelector(href);
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
      }
    }
  };

  if (href.startsWith("#")) {
    return (
      <a 
        href={href} 
        onClick={handleClick}
        className="text-sm font-medium text-white/80 hover:text-primary transition-colors"
      >
        {children}
      </a>
    );
  }

  return (
    <Link href={href} className="text-sm font-medium text-white/80 hover:text-primary transition-colors">
      {children}
    </Link>
  );
}

function MobileNavLink({ href, onClick, children }: { href: string; onClick: () => void; children: React.ReactNode }) {
  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    onClick();
    if (href.startsWith("#")) {
      e.preventDefault();
      const element = document.querySelector(href);
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
      }
    }
  };

  if (href.startsWith("#")) {
    return (
      <a 
        href={href} 
        onClick={handleClick}
        className="block text-base font-medium text-white/80 hover:text-primary"
      >
        {children}
      </a>
    );
  }

  return (
    <Link href={href} onClick={onClick} className="block text-base font-medium text-white/80 hover:text-primary">
      {children}
    </Link>
  );
}
