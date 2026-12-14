import { useState, type MouseEvent } from "react";
import "./navbar.css";

interface NavLink {
  label: string;
  href: string;
}

interface NavbarProps {
  onNavigate?: (href: string) => void;
  showLogin?: boolean;
  showListSpace?: boolean;
}

const NAV_LINKS: NavLink[] = [
  { label: "Find Parking", href: "#find-parking" },
  { label: "How it works", href: "#how-it-works" },
  { label: "For Partners", href: "#for-partners" },
];

export default function Navbar({
  onNavigate,
  showLogin = true,
  showListSpace = true,
}: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState<boolean>(false);

  const closeMenu = (): void => setMenuOpen(false);

  const handleLinkClick = (
    event: MouseEvent<HTMLAnchorElement>,
    href: string,
  ): void => {
    closeMenu();
    if (onNavigate) {
      event.preventDefault();
      onNavigate(href);
    }
  };

  return (
    <header className="navbar">
      <div className="navbar__inner">
        <a
          href="/"
          className="navbar__brand"
          onClick={(e) => handleLinkClick(e, "/")}
        >
          <span className="navbar__logo" aria-hidden="true">
            P
          </span>
          <span className="navbar__wordmark">ParkMate</span>
        </a>

        <nav className="navbar__links" aria-label="Primary">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="navbar__link"
              onClick={(e) => handleLinkClick(e, link.href)}
            >
              {link.label}
            </a>
          ))}
        </nav>

        {(showLogin || showListSpace) && (
          <div className="navbar__actions">
            {showLogin && (
              <a
                href="#login"
                className="navbar__login"
                onClick={(e) => handleLinkClick(e, "#login")}
              >
                Login
              </a>
            )}
            {showListSpace && (
              <a
                href="#list-my-space"
                className="navbar__cta"
                onClick={(e) => handleLinkClick(e, "#list-my-space")}
              >
                List my space
              </a>
            )}
          </div>
        )}

        <button
          type="button"
          className="navbar__toggle"
          aria-expanded={menuOpen}
          aria-controls="mobile-nav"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          <span className={`navbar__bar ${menuOpen ? "is-open" : ""}`} />
          <span className={`navbar__bar ${menuOpen ? "is-open" : ""}`} />
          <span className={`navbar__bar ${menuOpen ? "is-open" : ""}`} />
        </button>
      </div>

      {menuOpen && (
        <nav id="mobile-nav" className="navbar__mobile" aria-label="Mobile">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="navbar__mobile-link"
              onClick={(e) => handleLinkClick(e, link.href)}
            >
              {link.label}
            </a>
          ))}

          {(showLogin || showListSpace) && (
            <div className="navbar__mobile-actions">
              {showLogin && (
                <a
                  href="#login"
                  className="navbar__login"
                  onClick={(e) => handleLinkClick(e, "#login")}
                >
                  Login
                </a>
              )}
              {showListSpace && (
                <a
                  href="#list-my-space"
                  className="navbar__cta"
                  onClick={(e) => handleLinkClick(e, "#list-my-space")}
                >
                  List my space
                </a>
              )}
            </div>
          )}
        </nav>
      )}
    </header>
  );
}
