import type { CSSProperties, ReactNode } from "react";
import { safeExternalUrl } from "./shared";
import "./sponsors-section.css";

/*
 * I didn't have your sponsor type, so this is a loose shape. If you have a
 * PublicSponsor type, swap it in and rename the fields below to match.
 */
type Sponsor = {
  id: string;
  name: string;
  websiteUrl?: string | null;
  logoUrl?: string | null;
  tier?: string | null;
};

function SponsorPill({ sponsor, hidden }: { sponsor: Sponsor; hidden: boolean }) {
  const href = safeExternalUrl(sponsor.websiteUrl);
  const content: ReactNode = sponsor.logoUrl ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={sponsor.logoUrl} alt={hidden ? "" : sponsor.name} loading="lazy" />
  ) : (
    <>
      <span className="sponsor-name">{sponsor.name}</span>
      {sponsor.tier ? <small>{sponsor.tier}</small> : null}
    </>
  );

  return href ? (
    <a
      className="sponsor-pill"
      href={href}
      rel="noreferrer"
      target="_blank"
      aria-label={hidden ? undefined : sponsor.name}
      tabIndex={hidden ? -1 : undefined}
    >
      {content}
    </a>
  ) : (
    <div className="sponsor-pill">{content}</div>
  );
}

function BridgeArt() {
  return (
    <svg
      className="sponsors-art"
      viewBox="0 0 420 460"
      preserveAspectRatio="xMinYMax meet"
      aria-hidden="true"
    >
      <g fill="currentColor">
        <path d="M120 460 L140 160 L178 128 L186 460 Z" />
        <path d="M186 460 L184 190 L214 218 L270 460 Z" opacity="0.8" />
        <path d="M24 460 L44 300 L70 280 L70 460 Z" opacity="0.8" />
        <path d="M70 460 L72 316 L92 324 L124 460 Z" opacity="0.65" />
        <path d="M162 40 L168 78 L196 70 L174 94 L184 122 L162 106 L142 122 L150 94 L132 74 L156 76 Z" />
        <path d="M244 160 L248 180 L266 174 L252 190 L260 206 L244 196 L230 206 L236 188 L224 176 L240 178 Z" opacity="0.8" />
      </g>
      <g stroke="currentColor" strokeWidth="1.2" fill="none" opacity="0.6">
        <path d="M140 170 L0 460 M144 220 L30 460 M148 290 L70 460" />
        <path d="M184 220 L290 460 M190 300 L340 460" />
      </g>
    </svg>
  );
}

export function SponsorsSection({ sponsors }: { sponsors: Sponsor[] }) {
  // Repeat the list so one set is always wider than the screen,
  // then render two identical sets so the loop has no visible seam.
  const repeats = sponsors.length ? Math.max(1, Math.ceil(6 / sponsors.length)) : 0;
  const set = Array.from({ length: repeats }).flatMap((_, copy) =>
    sponsors.map((sponsor) => ({ sponsor, key: `${sponsor.id}-${copy}` })),
  );

  return (
    <section
      className="sponsors-section"
      id="sponsors"
      aria-labelledby="sponsors-title"
    >
      <BridgeArt />
      <h2 id="sponsors-title">Made possible by leading brands</h2>

      {sponsors.length ? (
        <div className="sponsors-marquee">
          <div
            className="sponsors-track"
            style={{ "--dur": `${set.length * 5}s` } as CSSProperties}
          >
            {[false, true].map((hidden) => (
              <div
                className="sponsor-set"
                key={String(hidden)}
                aria-hidden={hidden || undefined}
              >
                {set.map(({ sponsor, key }) => (
                  <SponsorPill key={key} sponsor={sponsor} hidden={hidden} />
                ))}
              </div>
            ))}
          </div>
        </div>
      ) : (
        <p className="sponsors-empty">Sponsors will be announced soon.</p>
      )}
    </section>
  );
}