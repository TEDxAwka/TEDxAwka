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
          <a href="#about">About</a>
          <a href="#speakers">Speakers</a>
          <a href="#programme">Programme</a>
          <a href="#tickets">Tickets</a>
          <a className="nav-contact-mobile" href="#contact">
            Contact
          </a>
        </nav>
        <div className="header-actions">
          <a className="header-contact" href="#contact">
            Contact
          </a>
          <a className="header-cta" href="#tickets">
            Register
          </a>
        </div>
      </div>
    </header>
  );
}