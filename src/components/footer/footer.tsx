import "./footer.css";

interface FooterProps {
  onOpenTerms?: () => void;
}

export default function Footer({ onOpenTerms }: FooterProps) {
  return (
    <footer className="pm-footer" aria-label="Footer">
      <div className="pm-footer__inner">
        <span className="pm-footer__copy">© 2026 ParkMate</span>
        <a
          href="#terms"
          className="pm-footer__link"
          onClick={(e) => {
            if (!onOpenTerms) return;
            e.preventDefault();
            onOpenTerms();
          }}
        >
          Terms of Service
        </a>
      </div>
    </footer>
  );
}
