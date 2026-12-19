import Link from "next/link";
import type { ReactNode } from "react";
import type { PublicHomeData } from "@/server/services/public-content";
import { safeExternalUrl } from "./shared";
import { NewsletterForm } from "@/components/public/newsletter-form";
import "./site-footer.css";

const QUICK_LINKS = [
  { label: "About TEDxAwka", href: "/about" },
  { label: "About TEDx", href: "https://www.ted.com/tedx", external: true },
  { label: "Speakers", href: "/#speakers" },
  { label: "Programme", href: "/#programme" },
  { label: "Tickets", href: "/tickets" },
  { label: "News & Updates", href: "/news" },
  { label: "Contact", href: "/contact" },
];

const ICONS: Record<string, ReactNode> = {
  linkedin: (
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
  ),
  facebook: (
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
  ),
  x: (
    <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" />
  ),
  instagram: (
    <g fill="none" stroke="currentColor" strokeWidth="2.2">
      <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
      <circle cx="12" cy="12" r="4.4" />
      <circle cx="17.6" cy="6.4" r="0.6" fill="currentColor" />
    </g>
  ),
};

function iconFor(name: string): ReactNode | null {
  const key = name.toLowerCase();
  if (key.includes("linkedin")) return ICONS.linkedin;
  if (key.includes("facebook")) return ICONS.facebook;
  if (key.includes("instagram")) return ICONS.instagram;
  if (key === "x" || key.includes("twitter")) return ICONS.x;
  return null;
}

function FooterArt() {
  return (
    <svg
      className="footer-art"
      viewBox="0 0 760 640"
      preserveAspectRatio="xMidYMax meet"
      aria-hidden="true"
    >
      <g fill="currentColor">
        <path d="M330 640 L352 210 L420 150 L438 640 Z" />
        <path d="M438 640 L430 260 L500 330 L580 640 Z" opacity="0.8" />
        <path d="M120 640 L150 420 L196 380 L196 640 Z" opacity="0.75" />
        <path d="M196 640 L200 440 L236 452 L290 640 Z" opacity="0.6" />
        <path d="M372 10 L382 70 L424 58 L388 96 L408 140 L370 112 L336 140 L352 96 L322 64 L362 68 Z" />
        <path d="M518 250 L524 282 L548 274 L530 296 L540 320 L518 306 L498 322 L506 294 L490 274 L512 278 Z" opacity="0.8" />
        <path d="M160 340 L166 370 L190 362 L172 384 L182 406 L160 394 L140 408 L148 382 L132 364 L154 366 Z" opacity="0.7" />
      </g>
      <g stroke="currentColor" strokeWidth="1.4" fill="none" opacity="0.5">
        <path d="M352 230 L40 640 M356 290 L110 640 M360 360 L190 640" />
        <path d="M430 300 L610 640 M440 380 L700 640" />
      </g>
    </svg>
  );
}

export function SiteFooter({ content }: { content: PublicHomeData }) {
  const { event } = content;
  const socialLinks = Object.entries({
    ...content.footerSocialLinks,
    ...(event?.socialLinks ?? {}),
  })
    .map(([name, value]) => ({ name, href: safeExternalUrl(value) }))
    .filter(
      (item): item is { name: string; href: string } => item.href !== null,
    );
  const copy =
    content.footerCopy || `@${new Date().getFullYear()} TEDxAwka`;

  return (
    <footer className="site-footer" id="site-footer">
      <FooterArt />

      <Link className="footer-wordmark" href="/" aria-label="TEDxAwka home">
        <span className="footer-wordmark-ted">TED</span>
        <sup className="footer-wordmark-x">x</sup>
        <span className="footer-wordmark-place">Awka</span>
      </Link>

      <div className="footer-body">
        <div className="footer-left">
          <p className="footer-tagline">
            The next conversation begins with you.
          </p>
          <div className="footer-newsletter">
            <h2>Stay in the loop</h2>
            <p>Get TEDxAwka event updates by email.</p>
            <NewsletterForm />
          </div>
          {event && (event.email || event.phone) ? (
            <address className="footer-contact">
              <span>Contact Us</span>
              {event.email ? (
                <a href={`mailto:${event.email}`}>{event.email}</a>
              ) : null}
              {event.phone ? (
                <a href={`tel:${event.phone}`}>{event.phone}</a>
              ) : null}
            </address>
          ) : null}
        </div>

        <div className="footer-right">
          <nav className="footer-links" aria-label="Quick links">
            <h2>Quick Links</h2>
            {QUICK_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.href}
                {...(link.external
                  ? { target: "_blank", rel: "noreferrer" }
                  : {})}
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="footer-end">
            {socialLinks.length ? (
              <nav className="footer-socials" aria-label="Social links">
                {socialLinks.map((social) => {
                  const icon = iconFor(social.name);
                  return (
                    <a
                      href={social.href}
                      key={social.name}
                      rel="noreferrer"
                      target="_blank"
                      aria-label={social.name}
                    >
                      {icon ? (
                        <svg
                          viewBox="0 0 24 24"
                          width="30"
                          height="30"
                          fill="currentColor"
                          aria-hidden="true"
                        >
                          {icon}
                        </svg>
                      ) : (
                        <span aria-hidden="true">
                          {social.name.charAt(0).toUpperCase()}
                        </span>
                      )}
                    </a>
                  );
                })}
              </nav>
            ) : null}
            <p className="footer-copy">{copy}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
