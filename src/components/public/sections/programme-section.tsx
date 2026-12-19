import Link from "next/link";
import type { PublicEvent, PublicSession } from "./shared";
import { formatDate, formatTime } from "./shared";
import "./programme-section.css";

export function ProgrammeSection({
  event,
  sessions,
  description,
  standalone = false,
}: {
  event: PublicEvent;
  sessions: PublicSession[];
  description?: string;
  standalone?: boolean;
}) {
  return (
    <section
      className="programme-section"
      id="programme"
      aria-labelledby="programme-title"
    >
      <div className="programme-intro">
        <div className="programme-photo" aria-hidden="true" />
        <div className="programme-copy">
          <p className="programme-kicker">{event?.heroTitle || event?.name || "TEDxAwka"}</p>
          <p className="programme-lede">{description || "Explore the published sessions for this event edition."}</p>
          {!standalone ? <Link className="programme-button" href="/tickets">Explore tickets</Link> : null}
        </div>
      </div>

      <div className="programme-schedule section-wrap">
        <div className="programme-schedule-head">
          <h2 id="programme-title">The programme</h2>
          {event ? (
            <p>
              {formatDate(event.date)}
              <br />
              {event.venue}
            </p>
          ) : null}
        </div>
        {sessions.length ? (
          <ol className="schedule-list">
            {sessions.map((session) => (
              <li className="schedule-row" key={session.id}>
                <time className="schedule-time" dateTime={session.startsAt}>
                  {formatTime(session.startsAt)}
                </time>
                <div className="schedule-session">
                  <h3>{session.title}</h3>
                  {session.description ? <p>{session.description}</p> : null}
                  {session.location ? <p>{session.location}</p> : null}
                </div>
                <div className="schedule-speaker">
                  {session.speakerName ?? session.type ?? "Speaker to be announced"}
                </div>
                {session.endsAt ? <time className="schedule-end-time" dateTime={session.endsAt}>Until {formatTime(session.endsAt)}</time> : <span className="schedule-arrow" aria-hidden="true">↗</span>}
              </li>
            ))}
          </ol>
        ) : (
          <p className="programme-empty">
            The programme will be announced soon.
          </p>
        )}
      </div>
    </section>
  );
}
