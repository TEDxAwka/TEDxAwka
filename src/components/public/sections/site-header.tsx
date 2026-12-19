import Link from "next/link";
import "./site-header.css";

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="site-header-bar">
        <Link className="wordmark" href="/" aria-label="TEDxAwka home">
          <span className="wordmark-ted">TED</span>
          <sup className="wordmark-x">x</sup>
          <span className="wordmark-place">Awka</span>
        </Link>
        <nav className="site-nav" aria-label="Main navigation">
          <Link href="/about">About</Link>
          <Link href="/#speakers">Speakers</Link>
          <Link href="/programme">Programme</Link>
          <Link href="/news">News</Link>
          <Link href="/tickets">Tickets</Link>
          <Link className="nav-contact-mobile" href="/contact">
            Contact
          </Link>
        </nav>
        <div className="header-actions">
          <Link className="header-contact" href="/contact">
            Contact
          </Link>
          <Link className="header-cta" href="/tickets">
            Register
          </Link>
        </div>
      </div>
    </header>
  );
}
