import Link from "next/link";
import type { PublicTicket } from "./shared";
import { formatNaira } from "./shared";
import type { PublicHomeData } from "@/server/services/public-content";
import "./tickets-section.css";

/* Decorative bridge, shown on the wide third ticket (VIP). */
function TicketArt() {
  return (
    <svg
      className="ticket-art"
      viewBox="0 0 420 460"
      preserveAspectRatio="xMaxYMax meet"
      aria-hidden="true"
    >
      <g fill="#e9e9ea">
        <path d="M250 460 L280 120 L318 92 L326 460 Z" />
        <path d="M326 460 L322 150 L356 184 L420 460 Z" opacity="0.85" />
        <path d="M140 460 L160 250 L190 228 L190 460 Z" opacity="0.85" />
        <path d="M190 460 L192 272 L214 282 L250 460 Z" opacity="0.7" />
        <path d="M304 4 L311 40 L338 32 L316 54 L330 82 L304 66 L284 84 L292 56 L274 36 L300 38 Z" />
        <path d="M376 84 L380 106 L398 100 L384 116 L392 134 L376 124 L362 134 L368 116 L356 102 L372 104 Z" />
      </g>
      <g stroke="#e9e9ea" strokeWidth="1.2" fill="none" opacity="0.7">
        <path d="M280 130 L10 460 M284 170 L60 460 M290 230 L120 460" />
        <path d="M322 170 L420 400 M326 230 L420 450 M320 270 L380 460" />
        <path d="M160 260 L20 460 M166 300 L70 460" />
      </g>
    </svg>
  );
}

export function TicketsSection({
  tickets,
  event,
  standalone = false,
}: {
  tickets: PublicTicket[];
  event?: PublicHomeData["event"];
  standalone?: boolean;
}) {
  return (
    <section
      className={`tickets-section section-wrap${standalone ? " tickets-page" : ""}`}
      id="tickets"
      aria-labelledby="tickets-title"
    >
      <div className="tickets-head">
        <p className="tickets-kicker">{standalone ? "Registration" : "Tickets"}</p>
        <h2 id="tickets-title">{standalone ? "Choose your TEDxAwka experience." : "Choose how you want to attend."}</h2>
        {standalone && event ? (
          <p className="tickets-event-meta">
            {event.name} · {new Date(event.date).toLocaleDateString("en-NG", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Lagos" })} · {event.venue}{event.address ? `, ${event.address}` : ""}
          </p>
        ) : null}
      </div>

      {tickets.length ? (
        <div className="ticket-grid">
          {tickets.map((ticket, index) => {
            const available = ticket.isOpen && ticket.hasCheckoutUrl;
            const variant = index % 3;
            return (
              <article
                className={`ticket-card ticket-card-${variant}`}
                key={ticket.id}
              >
                <span className="ticket-mark" aria-hidden="true">
                  {ticket.name}
                </span>
                {variant === 2 ? <TicketArt /> : null}

                <div className="ticket-body">
                  <h3 className="ticket-name">{ticket.name} ticket</h3>
                  <p className="ticket-price">
                    {formatNaira(ticket.priceKobo)}
                  </p>
                  {ticket.description ? (
                    <p className="ticket-description">{ticket.description}</p>
                  ) : null}
                  {ticket.benefits.length ? (
                    <ul>
                      {ticket.benefits.map((benefit) => (
                        <li key={benefit}>{benefit}</li>
                      ))}
                    </ul>
                  ) : null}
                  {available ? (
                    <Link
                      className="ticket-button"
                      href={`/go/ticket/${ticket.id}`}
                    >
                      Book your Spot
                    </Link>
                  ) : (
                    <button className="ticket-button" type="button" disabled>
                      {ticket.isOpen ? "Booking unavailable" : "Sales closed"}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <p className="empty-note">Ticket details will appear here.</p>
      )}
      <p className="payment-note">Secure ticket checkout powered by Moniepoint.</p>
    </section>
  );
}
